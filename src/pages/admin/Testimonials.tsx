import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Star, Trash2 } from "lucide-react";

export default function Testimonials() {
  const [loading, setLoading] = useState(true);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [testimonialsRes, productsRes] = await Promise.all([
      supabase.from("testimonials").select("*, products(name)").order("created_at", { ascending: false }),
      supabase.from("products").select("id, name").eq("in_stock", true),
    ]);

    if (testimonialsRes.data) setTestimonials(testimonialsRes.data);
    if (productsRes.data) setProducts(productsRes.data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const reviewText = formData.get("review_text") as string;
    const testimonial = {
      customer_name: formData.get("customer_name") as string,
      customer_location: formData.get("customer_location") as string,
      rating: parseFloat(formData.get("rating") as string),
      review: reviewText,
      review_text: reviewText,
      product_id: (() => {
        const pid = formData.get("product_id") as string;
        return pid && pid !== "none" ? pid : null;
      })(),
      is_featured: formData.get("is_featured") === "on",
    };

    const { error } = await supabase.from("testimonials").insert([testimonial]);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Success", description: "Testimonial added successfully" });
      setDialogOpen(false);
      loadData();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this testimonial?")) return;

    const { error } = await supabase.from("testimonials").delete().eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Success", description: "Testimonial deleted" });
      loadData();
    }
  };

  const toggleFeatured = async (id: string, currentValue: boolean) => {
    const { error } = await supabase
      .from("testimonials")
      .update({ is_featured: !currentValue })
      .eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      loadData();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Testimonials</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Testimonial
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Testimonial</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customer_name">Customer Name *</Label>
                <Input id="customer_name" name="customer_name" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customer_location">Location</Label>
                <Input id="customer_location" name="customer_location" placeholder="City, State" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rating">Rating *</Label>
                <Select name="rating" defaultValue="5" required>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 Stars</SelectItem>
                    <SelectItem value="4.5">4.5 Stars</SelectItem>
                    <SelectItem value="4">4 Stars</SelectItem>
                    <SelectItem value="3.5">3.5 Stars</SelectItem>
                    <SelectItem value="3">3 Stars</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="product_id">Product (Optional)</Label>
                <Select name="product_id">
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">General</SelectItem>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="review_text">Review *</Label>
                <Textarea
                  id="review_text"
                  name="review_text"
                  rows={4}
                  required
                  placeholder="Customer's review..."
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch id="is_featured" name="is_featured" />
                <Label htmlFor="is_featured">Featured on Homepage</Label>
              </div>

              <Button type="submit" className="w-full">
                Add Testimonial
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {testimonials.map((testimonial) => (
          <Card key={testimonial.id} className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold">{testimonial.customer_name}</h3>
                  {testimonial.customer_location && (
                    <span className="text-sm text-muted-foreground">
                      {testimonial.customer_location}
                    </span>
                  )}
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(testimonial.rating)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm">{testimonial.rating}</span>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-2">
                  {testimonial.review_text}
                </p>

                {testimonial.products && (
                  <p className="text-xs text-muted-foreground">
                    Product: {testimonial.products.name}
                  </p>
                )}

                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={testimonial.is_featured}
                      onCheckedChange={() => toggleFeatured(testimonial.id, testimonial.is_featured)}
                    />
                    <span className="text-xs text-muted-foreground">Featured</span>
                  </div>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDelete(testimonial.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </Card>
        ))}

        {testimonials.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No testimonials yet. Add your first testimonial!
          </div>
        )}
      </div>
    </div>
  );
}
