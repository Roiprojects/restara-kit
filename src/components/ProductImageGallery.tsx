import { useState, useRef, useEffect } from "react";
import { LazyImage } from "@/components/LazyImage";
import { Play, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductImageGalleryProps {
  images: string[];
  youtubeUrl?: string | null;
  productName: string;
}

// Extract YouTube video ID from URL
const getYouTubeVideoId = (url: string): string | null => {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
};

export const ProductImageGallery = ({ images, youtubeUrl, productName }: ProductImageGalleryProps) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Reset to first image whenever the underlying images list changes
  // (e.g. after a realtime admin update).
  useEffect(() => {
    setSelectedIndex(0);
    setIsVideoPlaying(false);
  }, [images.join("|"), youtubeUrl]);

  // Total media items (images + video if exists)
  const totalItems = images.length + (youtubeUrl ? 1 : 0);
  const isVideoSelected = !!youtubeUrl && selectedIndex === images.length;

  const videoId = youtubeUrl ? getYouTubeVideoId(youtubeUrl) : null;
  const videoThumbnail = videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null;

  const handleThumbnailClick = (index: number) => {
    setSelectedIndex(index);
    setIsVideoPlaying(index === images.length && !!youtubeUrl);
  };

  const goTo = (next: number) => {
    if (totalItems === 0) return;
    const wrapped = (next + totalItems) % totalItems;
    handleThumbnailClick(wrapped);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (isVideoSelected && isVideoPlaying) return;
    goTo(selectedIndex + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="space-y-4">
      {/* Main Display Area */}
      <div
        className="aspect-square overflow-hidden rounded-lg bg-accent relative group"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {isVideoSelected && isVideoPlaying && videoId ? (
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
            title={`${productName} Video`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        ) : isVideoSelected && videoThumbnail ? (
          <div 
            className="relative w-full h-full cursor-pointer group"
            onClick={() => setIsVideoPlaying(true)}
          >
            <LazyImage
              src={videoThumbnail}
              alt={`${productName} Video Thumbnail`}
              aspectRatio="1/1"
              className="rounded-lg w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors flex items-center justify-center">
              <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Play className="h-10 w-10 text-white ml-1" fill="white" />
              </div>
            </div>
          </div>
        ) : (
          <LazyImage
            key={`main-${selectedIndex}`}
            src={images[selectedIndex] || "/placeholder.svg"}
            alt={`${productName} - Image ${selectedIndex + 1}`}
            aspectRatio="1/1"
            className="rounded-lg w-full h-full object-cover transition-opacity duration-300"
            priority
          />
        )}

        {/* Prev / Next arrows */}
        {totalItems > 1 && !(isVideoSelected && isVideoPlaying) && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => goTo(selectedIndex - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/80 backdrop-blur shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => goTo(selectedIndex + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/80 backdrop-blur shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-background/80 backdrop-blur text-xs font-medium shadow">
              {selectedIndex + 1} / {totalItems}
            </div>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {totalItems > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-primary scrollbar-track-accent">
          {/* Image Thumbnails */}
          {images.map((image, index) => (
            <button
              key={`image-${index}`}
              onClick={() => handleThumbnailClick(index)}
              className={cn(
                "relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all hover:scale-105",
                selectedIndex === index
                  ? "border-primary ring-2 ring-primary ring-offset-2"
                  : "border-border hover:border-primary/50"
              )}
            >
              <img
                src={image || "/placeholder.svg"}
                alt={`${productName} Thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}

          {/* YouTube Video Thumbnail */}
          {youtubeUrl && videoThumbnail && (
            <button
              onClick={() => handleThumbnailClick(images.length)}
              className={cn(
                "relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all hover:scale-105 group",
                isVideoSelected
                  ? "border-primary ring-2 ring-primary ring-offset-2"
                  : "border-border hover:border-primary/50"
              )}
            >
              <img
                src={videoThumbnail}
                alt={`${productName} Video`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <Play className="h-6 w-6 text-white" fill="white" />
              </div>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
