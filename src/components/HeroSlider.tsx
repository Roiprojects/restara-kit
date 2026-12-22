import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import heroImage1 from "@/assets/hero-mattress-1.jpg";
import heroImage2 from "@/assets/hero-mattress-2.jpg";
import heroImage3 from "@/assets/hero-mattress-3.jpg";

// Image mapping for backward compatibility with database references
const imageMap: Record<string, string> = {
  "/src/assets/hero-mattress-1.jpg": heroImage1,
  "hero-mattress-1.jpg": heroImage1,
  "hero-mattress-1": heroImage1,
  "/src/assets/hero-mattress-2.jpg": heroImage2,
  "hero-mattress-2.jpg": heroImage2,
  "hero-mattress-2": heroImage2,
  "/src/assets/hero-mattress-3.jpg": heroImage3,
  "hero-mattress-3.jpg": heroImage3,
  "hero-mattress-3": heroImage3,
};

interface HeroBanner {
  id: string;
  title: string;
  description: string;
  image_url: string;
  link_url: string | null;
  display_order: number;
}

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slides, setSlides] = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHeroBanners();
  }, []);

  const loadHeroBanners = async () => {
    try {
      const { data, error } = await supabase
        .from("banners")
        .select("*")
        .eq("position", "hero")
        .eq("is_active", true)
        .lte("start_date", new Date().toISOString())
        .or("end_date.is.null,end_date.gte." + new Date().toISOString())
        .order("display_order");

      if (error) throw error;
      
      if (data && data.length > 0) {
        setSlides(data);
      }
    } catch (error) {
      console.error("Error loading hero banners:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slides.length === 0) return;
    
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    
    return () => clearInterval(timer);
  }, [slides.length]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const getImageSource = (imageUrl: string): string => {
    // Check if it's a mapped asset
    if (imageMap[imageUrl]) {
      return imageMap[imageUrl];
    }
    
    // If it starts with http/https, use as-is (external URL or Supabase storage)
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
      return imageUrl;
    }
    
    // Otherwise, try to use it as-is (might be a public path)
    return imageUrl;
  };

  const parseBannerText = (title: string) => {
    // Split title into main title and subtitle if it contains " - "
    const parts = title.split(" - ");
    if (parts.length === 2) {
      return {
        mainTitle: parts[0].trim(),
        subtitle: parts[1].trim(),
      };
    }
    return {
      mainTitle: title,
      subtitle: null,
    };
  };

  if (loading) {
    return (
      <div className="relative w-full h-[500px] md:h-[600px]">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="relative w-full h-[500px] md:h-[600px] bg-secondary flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-muted-foreground">No active hero banners</p>
          <p className="text-sm text-muted-foreground mt-2">Add banners in the admin panel</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[500px] md:h-[600px] overflow-hidden">
      {slides.map((slide, index) => {
        const { mainTitle, subtitle } = parseBannerText(slide.title);
        
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="absolute inset-0">
              <img 
                src={getImageSource(slide.image_url)} 
                alt={slide.title}
                className="w-full h-full object-cover"
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
            </div>
            <div className="relative container mx-auto px-4 h-full flex items-center">
              <div className="max-w-2xl animate-fade-in">
                <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-4">
                  {mainTitle}
                </h1>
                {subtitle && (
                  <p className="text-4xl md:text-6xl font-bold text-primary mb-6">
                    {subtitle}
                  </p>
                )}
                {slide.description && (
                  <p className="text-lg md:text-xl text-foreground mb-8">
                    {slide.description}
                  </p>
                )}
                <Link to={slide.link_url || "/products"}>
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground px-8">
                    SHOP NOW
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        );
      })}

      {/* Navigation Arrows */}
      {slides.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
            onClick={goToNext}
          >
            <ChevronRight className="h-6 w-6" />
          </Button>

          {/* Dots Indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentSlide ? "bg-primary w-8" : "bg-background/50"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default HeroSlider;
