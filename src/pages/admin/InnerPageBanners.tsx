import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Image as ImageIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface InnerPageBanner {
  id: string;
  page_route: string;
  title: string;
  subtitle: string | null;
  background_image: string | null;
  gradient_overlay: string;
  cta_text: string | null;
  cta_link: string | null;
  height: string;
  breadcrumbs: any;
  is_active: boolean;
}

const InnerPageBanners = () => {
  const [banners, setBanners] = useState<InnerPageBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<InnerPageBanner | null>(null);
  const [formData, setFormData] = useState({
    page_route: "",
    title: "",
    subtitle: "",
    background_image: "",
    gradient_overlay: "primary",
    cta_text: "",
    cta_link: "",
    height: "medium",
    breadcrumbs: "[]",
    is_active: true,
  });

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBanners = async () => {
    try {
      const { data, error } = await supabase
        .from("inner_page_banners")
        .select("*")
        .order("page_route");

      if (error) throw error;
      setBanners(data || []);
    } catch (error) {
      console.error("Error loading inner page banners:", error);
      toast.error("Failed to load inner page banners");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      let breadcrumbsJson;
      try {
        breadcrumbsJson = JSON.parse(formData.breadcrumbs);
      } catch {
        toast.error("Invalid breadcrumbs JSON format");
        return;
      }

      const dataToSubmit = {
        page_route: formData.page_route,
        title: formData.title,
        subtitle: formData.subtitle || null,
        background_image: formData.background_image || null,
        gradient_overlay: formData.gradient_overlay,
        cta_text: formData.cta_text || null,
        cta_link: formData.cta_link || null,
        height: formData.height,
        breadcrumbs: breadcrumbsJson,
        is_active: formData.is_active,
      };

      if (editingBanner) {
        const { error } = await supabase
          .from("inner_page_banners")
          .update(dataToSubmit)
          .eq("id", editingBanner.id);

        if (error) throw error;
        toast.success("Banner updated successfully");
      } else {
        const { error } = await supabase
          .from("inner_page_banners")
          .insert([dataToSubmit]);

        if (error) throw error;
        toast.success("Banner created successfully");
      }

      setDialogOpen(false);
      setEditingBanner(null);
      resetForm();
      loadBanners();
    } catch (error: any) {
      console.error("Error saving banner:", error);
      toast.error(error.message || "Failed to save banner");
    }
  };

  const resetForm = () => {
    setFormData({
      page_route: "",
      title: "",
      subtitle: "",
      background_image: "",
      gradient_overlay: "primary",
      cta_text: "",
      cta_link: "",
      height: "medium",
      breadcrumbs: "[]",
      is_active: true,
    });
  };

  const handleEdit = (banner: InnerPageBanner) => {
    setEditingBanner(banner);
    setFormData({
      page_route: banner.page_route,
      title: banner.title,
      subtitle: banner.subtitle || "",
      background_image: banner.background_image || "",
      gradient_overlay: banner.gradient_overlay,
      cta_text: banner.cta_text || "",
      cta_link: banner.cta_link || "",
      height: banner.height,
      breadcrumbs: JSON.stringify(banner.breadcrumbs, null, 2),
      is_active: banner.is_active,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this banner?")) return;

    try {
      const { error } = await supabase
        .from("inner_page_banners")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Banner deleted successfully");
      loadBanners();
    } catch (error: any) {
      console.error("Error deleting banner:", error);
      toast.error(error.message || "Failed to delete banner");
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Inner Page Banners</h2>
          <p className="text-muted-foreground">Manage banners for About, Contact, and Products pages</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingBanner(null); resetForm(); }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBanner ? "Edit Banner" : "Add New Banner"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="page_route">Page Route *</Label>
                  <Input
                    id="page_route"
                    value={formData.page_route}
                    onChange={(e) => setFormData({ ...formData, page_route: e.target.value })}
                    required
                    placeholder="/about, /contact, /products"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    💡 Use: /about, /contact, /products
                  </p>
                </div>
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="subtitle">Subtitle</Label>
                  <Textarea
                    id="subtitle"
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="background_image">Background Image</Label>
                  <Input
                    id="background_image"
                    value={formData.background_image}
                    onChange={(e) => setFormData({ ...formData, background_image: e.target.value })}
                    placeholder="e.g., factory-bengaluru.jpg or full URL"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    💡 Built-in images: factory-bengaluru.jpg, lifestyle-comfort.jpg, product-orthopedic.jpg
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="gradient_overlay">Gradient Overlay</Label>
                    <Select value={formData.gradient_overlay} onValueChange={(value) => setFormData({ ...formData, gradient_overlay: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="primary">Primary</SelectItem>
                        <SelectItem value="secondary">Secondary</SelectItem>
                        <SelectItem value="accent">Accent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="height">Height</Label>
                    <Select value={formData.height} onValueChange={(value) => setFormData({ ...formData, height: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">Small (250px)</SelectItem>
                        <SelectItem value="medium">Medium (350px)</SelectItem>
                        <SelectItem value="large">Large (500px)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cta_text">CTA Button Text</Label>
                    <Input
                      id="cta_text"
                      value={formData.cta_text}
                      onChange={(e) => setFormData({ ...formData, cta_text: e.target.value })}
                      placeholder="e.g., Schedule Factory Visit"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cta_link">CTA Button Link</Label>
                    <Input
                      id="cta_link"
                      value={formData.cta_link}
                      onChange={(e) => setFormData({ ...formData, cta_link: e.target.value })}
                      placeholder="e.g., /contact"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="breadcrumbs">Breadcrumbs (JSON)</Label>
                  <Textarea
                    id="breadcrumbs"
                    value={formData.breadcrumbs}
                    onChange={(e) => setFormData({ ...formData, breadcrumbs: e.target.value })}
                    rows={3}
                    placeholder='[{"label":"Home","href":"/"},{"label":"About Us"}]'
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    💡 Format: [&#123;"label":"Home","href":"/"&#125;,&#123;"label":"Page Name"&#125;]
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                  <Label htmlFor="is_active">Active</Label>
                </div>
              </div>
              <Button type="submit" className="w-full">
                {editingBanner ? "Update Banner" : "Create Banner"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {banners.map((banner) => (
          <Card key={banner.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ImageIcon className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-lg">{banner.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">{banner.page_route}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={banner.is_active ? "default" : "secondary"}>
                    {banner.is_active ? "Active" : "Inactive"}
                  </Badge>
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(banner)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(banner.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                {banner.background_image && (
                  <img src={banner.background_image} alt={banner.title} className="w-32 h-20 object-cover rounded" />
                )}
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground mb-2">{banner.subtitle}</p>
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant="outline">{banner.height}</Badge>
                    <Badge variant="outline">{banner.gradient_overlay}</Badge>
                    {banner.cta_text && <Badge variant="outline">CTA: {banner.cta_text}</Badge>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {banners.length === 0 && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">No inner page banners found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default InnerPageBanners;
