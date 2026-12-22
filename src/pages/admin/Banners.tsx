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
import { Plus, Edit, Trash2, Image } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { resolveBannerImage } from "@/utils/bannerImages";

interface Banner {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  link_url: string | null;
  position: string;
  display_order: number;
  is_active: boolean;
  start_date: string;
  end_date: string | null;
  target_audience: string;
}

const defaultForm = {
  title: "",
  description: "",
  image_url: "",
  link_url: "",
  position: "hero",
  display_order: 0,
  is_active: true,
  start_date: new Date().toISOString().split("T")[0],
  end_date: "",
  target_audience: "all",
};

const Banners = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [positionFilter, setPositionFilter] = useState<string>("all");
  const [formData, setFormData] = useState({ ...defaultForm });

  useEffect(() => {
    loadBanners();
  }, [positionFilter]);

  const loadBanners = async () => {
    try {
      setLoading(true);
      let query = supabase.from("banners").select("*");
      query = query.eq("position", positionFilter === "all" ? "hero" : positionFilter);
      const { data, error } = await query.order("display_order");
      if (error) throw error;
      setBanners(data || []);
    } catch (error) {
      console.error("Error loading banners:", error);
      toast.error("Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image_url) {
      toast.error("Please upload a banner image");
      return;
    }

    try {
      const dataToSubmit = {
        title: formData.title,
        description: formData.description || null,
        image_url: formData.image_url,
        link_url: formData.link_url || null,
        position: formData.position,
        display_order: formData.display_order,
        is_active: formData.is_active,
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        target_audience: formData.target_audience,
      };

      if (editingBanner) {
        const { error } = await supabase
          .from("banners")
          .update(dataToSubmit)
          .eq("id", editingBanner.id);
        if (error) throw error;
        toast.success("Banner updated successfully");
      } else {
        const { error } = await supabase
          .from("banners")
          .insert([dataToSubmit]);
        if (error) throw error;
        toast.success("Banner created successfully");
      }

      setDialogOpen(false);
      setEditingBanner(null);
      setFormData({ ...defaultForm });
      loadBanners();
    } catch (error: any) {
      console.error("Error saving banner:", error);
      toast.error(error.message || "Failed to save banner");
    }
  };

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      description: banner.description || "",
      image_url: banner.image_url,
      link_url: banner.link_url || "",
      position: banner.position,
      display_order: banner.display_order,
      is_active: banner.is_active,
      start_date: banner.start_date?.split("T")[0] || "",
      end_date: banner.end_date ? banner.end_date.split("T")[0] : "",
      target_audience: banner.target_audience || "all",
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this banner?")) return;
    try {
      const { error } = await supabase.from("banners").delete().eq("id", id);
      if (error) throw error;
      toast.success("Banner deleted successfully");
      loadBanners();
    } catch (error: any) {
      console.error("Error deleting banner:", error);
      toast.error(error.message || "Failed to delete banner");
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    try {
      const { error } = await supabase
        .from("banners")
        .update({ is_active: !banner.is_active })
        .eq("id", banner.id);
      if (error) throw error;
      toast.success(`Banner ${!banner.is_active ? "activated" : "deactivated"}`);
      loadBanners();
    } catch (error: any) {
      toast.error("Failed to update banner status");
    }
  };

  const openNewDialog = () => {
    setEditingBanner(null);
    setFormData({ ...defaultForm });
    setDialogOpen(true);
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
          <h2 className="text-2xl font-bold">Banner Management</h2>
          <p className="text-muted-foreground">Manage promotional banners with targeting</p>
        </div>
        <div className="flex gap-3 items-center">
          <Select value={positionFilter} onValueChange={setPositionFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by Position" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Homepage Hero</SelectItem>
              <SelectItem value="hero">Hero</SelectItem>
              <SelectItem value="sidebar">Sidebar</SelectItem>
              <SelectItem value="footer">Footer</SelectItem>
              <SelectItem value="popup">Popup</SelectItem>
              <SelectItem value="category">Category</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={openNewDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Add Banner
          </Button>
        </div>
      </div>

      {/* Banner List */}
      <div className="grid gap-4">
        {banners.map((banner: any) => (
          <Card key={banner.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Image className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-lg">{banner.title}</CardTitle>
                    <p className="text-sm text-muted-foreground capitalize">
                      {(banner.position || "hero")} • {((banner.target_audience || "all") as string).replace("_", " ")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                    <Switch
                      checked={banner.is_active}
                      onCheckedChange={() => handleToggleActive(banner)}
                    />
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
                {(banner.image_url || banner.image) && (
                  <img
                    src={resolveBannerImage(banner.image_url || banner.image)}
                    alt={banner.title}
                    className="w-32 h-20 object-cover rounded border"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/placeholder.svg";
                    }}
                  />
                )}
                <div className="flex-1">
                  {(banner.description || banner.subtitle) && (
                    <p className="text-sm text-muted-foreground mb-2">{banner.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {banner.start_date
                      ? new Date(banner.start_date).toLocaleDateString()
                      : "No start date"}{" "}
                    -{" "}
                    {banner.end_date
                      ? new Date(banner.end_date).toLocaleDateString()
                      : "No end date"}
                  </p>
                  {banner.link_url && (
                    <p className="text-xs text-primary mt-1">Link: {banner.link_url}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {banners.length === 0 && (
          <Card>
            <CardContent className="py-8 text-center">
              <Image className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No banners found</p>
              <p className="text-sm text-muted-foreground mt-1">
                Click "Add Banner" to create your first banner
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingBanner ? "Edit Banner" : "Add New Banner"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="e.g., ORTHOPEDIC COMFORT - NEW COLLECTION"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  placeholder="Banner description text"
                />
              </div>
              <div className="md:col-span-2">
                <Label>Banner Image *</Label>
                <ImageUpload
                  images={formData.image_url ? [formData.image_url] : []}
                  onChange={(images) =>
                    setFormData({ ...formData, image_url: images[0] || "" })
                  }
                  maxImages={1}
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="link_url">Link URL (optional)</Label>
                <Input
                  id="link_url"
                  value={formData.link_url}
                  onChange={(e) => setFormData({ ...formData, link_url: e.target.value })}
                  placeholder="/products or /about"
                />
              </div>
              <div>
                <Label>Position *</Label>
                <Select
                  value={formData.position}
                  onValueChange={(value) => setFormData({ ...formData, position: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hero">Hero</SelectItem>
                    <SelectItem value="sidebar">Sidebar</SelectItem>
                    <SelectItem value="footer">Footer</SelectItem>
                    <SelectItem value="popup">Popup</SelectItem>
                    <SelectItem value="category">Category</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Target Audience</Label>
                <Select
                  value={formData.target_audience}
                  onValueChange={(value) => setFormData({ ...formData, target_audience: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="new_users">New Users</SelectItem>
                    <SelectItem value="existing_customers">Existing Customers</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="start_date">Start Date *</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="end_date">End Date (optional)</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="display_order">Display Order</Label>
                <Input
                  id="display_order"
                  type="number"
                  value={formData.display_order}
                  onChange={(e) =>
                    setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
              <div className="flex items-center gap-2 pt-6">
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
  );
};

export default Banners;
