import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "./ImageUpload";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, Info, DollarSign, ListChecks, Image, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { resolveProductGallery } from "@/utils/productImages";

interface ProductWizardProps {
  onComplete: (productData: any) => void;
  onCancel: () => void;
  categories: any[];
  attributes: any[];
  initialData?: any;
  isSubmitting?: boolean;
}

const ProductWizard = ({ onComplete, onCancel, categories, attributes, initialData, isSubmitting = false }: ProductWizardProps) => {
  const [activeTab, setActiveTab] = useState("basic");
  const [mainUploading, setMainUploading] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const isUploading = mainUploading || galleryUploading;

  // Split existing images: first = main, rest = gallery
  const existingImages = initialData?.images || [];
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    category_id: initialData?.category_id || "",
    type: initialData?.type || "",
    description: initialData?.description || "",
    warranty: initialData?.warranty || "",
    price: initialData?.price?.toString() || "",
    original_price: initialData?.original_price?.toString() || "",
    features: initialData?.features?.join("\n") || "",
    benefits: initialData?.benefits?.join("\n") || "",
    main_image: existingImages.length > 0 ? [existingImages[0]] : [] as string[],
    gallery_images: existingImages.length > 1 ? existingImages.slice(1) : [] as string[],
    youtube_url: initialData?.youtube_url || "",
    meta_title: initialData?.meta_title || "",
    meta_description: initialData?.meta_description || "",
  });
  const resolvedPreviewGallery = resolveProductGallery({
    slug: initialData?.slug,
    images: [...formData.main_image, ...formData.gallery_images],
    category: initialData?.categories?.name || initialData?.category,
    name: formData.name || initialData?.name,
  });
  const mainPreviewImages = formData.main_image.length > 0 ? formData.main_image : resolvedPreviewGallery.slice(0, 1);
  const galleryPreviewImages = formData.gallery_images.length > 0 ? formData.gallery_images : resolvedPreviewGallery.slice(1);

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleComplete = () => {
    const selectedCategory = categories.find(c => c.id === formData.category_id);
    const { main_image, gallery_images } = formData as any;

    // Merge main_image + gallery_images into a single images array for DB
    const allImages = [...(main_image || []), ...(gallery_images || [])];

    const productData = {
      name: formData.name,
      category_id: formData.category_id || null,
      type: formData.type || null,
      description: formData.description || null,
      warranty: formData.warranty || null,
      price: parseFloat(formData.price) || 0,
      original_price: formData.original_price ? parseFloat(formData.original_price) : null,
      features: formData.features.split("\n").filter((f: string) => f.trim()),
      benefits: formData.benefits.split("\n").filter((b: string) => b.trim()),
      images: allImages,
      youtube_url: formData.youtube_url || null,
      meta_title: formData.meta_title || null,
      meta_description: formData.meta_description || null,
      slug: initialData?.slug || formData.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ''),
      in_stock: initialData?.in_stock ?? true,
      rating: initialData?.rating ?? 0,
      reviews_count: initialData?.reviews_count ?? 0,
      category: selectedCategory?.name || initialData?.category || null,
    };

    console.log("[ProductWizard] Final update payload:", productData);
    onComplete(productData);
  };

  const isFormValid = () => {
    // Only name and a positive price are required. Category and description
    // are recommended but optional so editing legacy products is not blocked.
    return !!formData.name.trim() &&
           !!formData.price && parseFloat(formData.price) > 0;
  };

  const disabledReason = !isFormValid()
    ? "form invalid (name and price > 0 required)"
    : isSubmitting
    ? "submitting"
    : isUploading
    ? "image upload in progress"
    : null;
  const buttonDisabled = !!disabledReason;
  if (buttonDisabled) {
    console.log("[ProductWizard] Submit button disabled reason:", disabledReason);
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="basic" className="flex items-center gap-2">
          <Info className="h-4 w-4" />
          <span className="hidden sm:inline">Basic Info</span>
        </TabsTrigger>
        <TabsTrigger value="pricing" className="flex items-center gap-2">
          <DollarSign className="h-4 w-4" />
          <span className="hidden sm:inline">Pricing</span>
        </TabsTrigger>
        <TabsTrigger value="features" className="flex items-center gap-2">
          <ListChecks className="h-4 w-4" />
          <span className="hidden sm:inline">Features</span>
        </TabsTrigger>
        <TabsTrigger value="media" className="flex items-center gap-2">
          <Image className="h-4 w-4" />
          <span className="hidden sm:inline">Media & SEO</span>
        </TabsTrigger>
      </TabsList>

      {/* Tab 1: Basic Information */}
      <TabsContent value="basic" className="space-y-4 mt-6">
        <h3 className="text-lg font-semibold">Basic Information</h3>

        <div className="space-y-2">
          <Label htmlFor="name">Product Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="Enter product name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <Select value={formData.category_id} onValueChange={(value) => updateField("category_id", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="type">Product Type</Label>
          <Input
            id="type"
            value={formData.type}
            onChange={(e) => updateField("type", e.target.value)}
            placeholder="e.g., Orthopedic, Memory Foam"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description *</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => updateField("description", e.target.value)}
            rows={4}
            placeholder="Detailed product description"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="warranty">Warranty Period</Label>
          <Input
            id="warranty"
            value={formData.warranty}
            onChange={(e) => updateField("warranty", e.target.value)}
            placeholder="e.g., 10 Years"
          />
        </div>
      </TabsContent>

      {/* Tab 2: Pricing */}
      <TabsContent value="pricing" className="space-y-4 mt-6">
        <h3 className="text-lg font-semibold">Pricing Information</h3>

        <Card className="p-4 bg-muted/50">
          <p className="text-sm text-muted-foreground">
            Set the base price for this product. You can add size-specific pricing later.
          </p>
        </Card>

        <div className="space-y-2">
          <Label htmlFor="price">Base Price (₹) *</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e) => updateField("price", e.target.value)}
            placeholder="0.00"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="original_price">Original Price (₹)</Label>
          <Input
            id="original_price"
            type="number"
            step="0.01"
            value={formData.original_price}
            onChange={(e) => updateField("original_price", e.target.value)}
            placeholder="Leave empty if no discount"
          />
        </div>

        {formData.original_price && formData.price && parseFloat(formData.original_price) > 0 && (
          <Card className={`p-4 ${parseFloat(formData.price) > parseFloat(formData.original_price) ? 'bg-red-50 dark:bg-red-950' : 'bg-green-50 dark:bg-green-950'}`}>
            {parseFloat(formData.price) > parseFloat(formData.original_price) ? (
              <p className="text-sm font-medium text-destructive">
                ⚠️ Base price is higher than original price. Discount will be negative.
              </p>
            ) : (
              <p className="text-sm font-medium">
                Discount: {Math.round((1 - parseFloat(formData.price) / parseFloat(formData.original_price)) * 100)}%
              </p>
            )}
          </Card>
        )}
      </TabsContent>

      {/* Tab 3: Features & Benefits */}
      <TabsContent value="features" className="space-y-4 mt-6">
        <h3 className="text-lg font-semibold">Features & Benefits</h3>

        <Card className="p-4 bg-muted/50">
          <p className="text-sm text-muted-foreground">
            💡 Enter each feature or benefit on a new line. The formatting will be preserved.
          </p>
        </Card>

        <div className="space-y-2">
          <Label htmlFor="features">Product Features (one per line)</Label>
          <Textarea
            id="features"
            value={formData.features}
            onChange={(e) => updateField("features", e.target.value)}
            rows={6}
            placeholder="High-density foam&#10;Breathable fabric&#10;Anti-microbial treatment"
            className="font-mono"
          />
          <p className="text-xs text-muted-foreground">
            {formData.features.split('\n').filter((f: string) => f.trim()).length} features
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="benefits">Customer Benefits (one per line)</Label>
          <Textarea
            id="benefits"
            value={formData.benefits}
            onChange={(e) => updateField("benefits", e.target.value)}
            rows={6}
            placeholder="Better spinal alignment&#10;Improved sleep quality&#10;Reduced back pain"
            className="font-mono"
          />
          <p className="text-xs text-muted-foreground">
            {formData.benefits.split('\n').filter((b: string) => b.trim()).length} benefits
          </p>
        </div>
      </TabsContent>

      {/* Tab 4: Media & SEO */}
      <TabsContent value="media" className="space-y-6 mt-6">
        <h3 className="text-lg font-semibold">Media & SEO</h3>

        {/* Main Image Section */}
        <Card className="p-5 border-2 border-primary/20 bg-primary/5">
          <div className="flex items-center gap-2 mb-3">
            <Star className="h-5 w-5 text-primary fill-primary" />
            <Label className="text-base font-semibold">Main Product Image</Label>
            <Badge variant="default" className="text-xs">Primary</Badge>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            This is the hero image shown on product cards and as the first image on the detail page.
          </p>
          <ImageUpload
            images={formData.main_image}
            onChange={(images) => updateField("main_image", images)}
            maxImages={1}
            previewImages={mainPreviewImages}
            onUploadingChange={setMainUploading}
          />
        </Card>

        {/* Gallery Images Section */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Image className="h-5 w-5 text-muted-foreground" />
            <Label className="text-base font-semibold">Gallery Images</Label>
            <Badge variant="secondary" className="text-xs">Optional</Badge>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Add additional angles, close-ups, lifestyle shots, and detail views. These appear in the product gallery carousel.
          </p>
          <ImageUpload
            images={formData.gallery_images}
            onChange={(images) => updateField("gallery_images", images)}
            maxImages={8}
            previewImages={galleryPreviewImages}
            onUploadingChange={setGalleryUploading}
          />
        </Card>

        <div className="space-y-2">
          <Label htmlFor="youtube_url">YouTube Video URL</Label>
          <Input
            id="youtube_url"
            type="url"
            value={formData.youtube_url}
            onChange={(e) => updateField("youtube_url", e.target.value)}
            placeholder="https://www.youtube.com/watch?v=xxxxx"
          />
          <p className="text-xs text-muted-foreground">
            Add a product demo, review, or installation video (optional)
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="meta_title">SEO Title</Label>
          <Input
            id="meta_title"
            value={formData.meta_title}
            onChange={(e) => updateField("meta_title", e.target.value)}
            placeholder="Leave empty to use product name"
            maxLength={60}
          />
          <p className="text-xs text-muted-foreground">{formData.meta_title.length}/60 characters</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="meta_description">SEO Description</Label>
          <Textarea
            id="meta_description"
            value={formData.meta_description}
            onChange={(e) => updateField("meta_description", e.target.value)}
            rows={3}
            placeholder="Leave empty to use product description"
            maxLength={160}
          />
          <p className="text-xs text-muted-foreground">{formData.meta_description.length}/160 characters</p>
        </div>
      </TabsContent>

      {/* Action Buttons */}
      <div className="flex justify-between pt-6 border-t mt-6">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" onClick={handleComplete} disabled={buttonDisabled}>
          <Check className="mr-2 h-4 w-4" />
          {isSubmitting
            ? "Saving..."
            : isUploading
            ? "Uploading image..."
            : initialData
            ? "Update Product"
            : "Create Product"}
        </Button>
      </div>
    </Tabs>
  );
};

export default ProductWizard;
