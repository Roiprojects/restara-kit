import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Upload, X, Loader2 } from "lucide-react";
import { LazyImage } from "@/components/LazyImage";
import { resolveProductGallery, resolveProductImageReference } from "@/utils/productImages";

interface ImageUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
  previewImages?: string[];
  resolveMode?: "default" | "product";
  onUploadingChange?: (uploading: boolean) => void;
}

export const ImageUpload = ({
  images,
  onChange,
  maxImages = 5,
  previewImages,
  resolveMode = "default",
  onUploadingChange,
}: ImageUploadProps) => {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);

  const uploadImage = async (file: File) => {
    try {
      setUploading(true);
      onUploadingChange?.(true);
      console.log("[ImageUpload] Selected image file:", file.name, file.size, file.type);

      // Validate file type
      if (!file.type.startsWith("image/")) {
        throw new Error("Please upload an image file");
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("Image size must be less than 5MB");
      }

      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(filePath);

      console.log("[ImageUpload] Uploaded image URL:", publicUrl);
      onChange([...images, publicUrl]);

      toast({
        title: "Success",
        description: "Image uploaded successfully",
      });
    } catch (error: any) {
      console.error("Error uploading image:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length + files.length > maxImages) {
      toast({
        title: "Error",
        description: `Maximum ${maxImages} images allowed`,
        variant: "destructive",
      });
      return;
    }

    for (let i = 0; i < files.length; i++) {
      await uploadImage(files[i]);
    }

    // Reset input
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onChange(newImages);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {(previewImages || images).map((image, index) => (
          <div key={index} className="relative group">
            <LazyImage
              src={
                resolveMode === "product"
                  ? resolveProductImageReference(image) || resolveProductGallery({ images: [image] })[0]
                  : image
              }
              alt={`Product image ${index + 1}`}
              className="rounded-lg border"
              aspectRatio="1/1"
            />
            {index < images.length && (
              <Button
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => removeImage(index)}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}

        {images.length < maxImages && (
          <label className="relative flex flex-col items-center justify-center border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors aspect-square">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading}
            />
            {uploading ? (
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            ) : (
              <>
                <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">
                  Upload Image
                </span>
              </>
            )}
          </label>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        {images.length} / {maxImages} images uploaded
      </p>
    </div>
  );
};
