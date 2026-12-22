import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { homeHeroSlides as fallbackSlides } from "@/data/homeHeroSlides";
import { supabase } from "@/integrations/supabase/client";
import { resolveBannerImage } from "@/utils/bannerImages";

// Preload first image immediately for instant LCP
const preloadLink = document.createElement("link");
preloadLink.rel = "preload";
preloadLink.as = "image";
preloadLink.href = fallbackSlides[0].image;
document.head.appendChild(preloadLink);

const VideoSection = () => {
  const [slides, setSlides] = useState(fallbackSlides as any[]);
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("banners")
        .select("*")
        .eq("position", "hero")
        .eq("is_active", true)
        .order("display_order");
      if (!error && data && data.length > 0) {
        setSlides(
          data.map((b: any) => ({
            id: b.id,
            image: resolveBannerImage(b.image_url),
            title: b.title,
            subtitle: "",
            description: b.description || "",
            cta: "Shop Now",
            link: b.link_url || "/products",
          }))
        );
      }
    })();
  }, []);

  const transition = useCallback((next: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrent(next);
    setTimeout(() => setIsTransitioning(false), 700);
  }, [isTransitioning]);

  // Auto-slide with pause on hover
  useEffect(() => {
    if (isPaused) return;
    timerRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused]);

  // Preload next image
  useEffect(() => {
    const nextIndex = (current + 1) % slides.length;
    const img = new Image();
    img.src = slides[nextIndex].image;
  }, [current]);

  const goPrev = () => transition((current - 1 + slides.length) % slides.length);
  const goNext = () => transition((current + 1) % slides.length);

  return (
    <section
      className="relative w-full h-[400px] sm:h-[500px] md:h-[600px] lg:h-[700px] xl:h-[800px] overflow-hidden bg-background"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {slides.map((slide, index) => (
        <div
          key={index}
          className="absolute inset-0"
          style={{
            opacity: index === current ? 1 : 0,
            transition: "opacity 0.7s cubic-bezier(0.4, 0, 0.2, 1)",
            transform: "translateZ(0)",
            willChange: index === current || index === (current + 1) % slides.length ? "opacity" : "auto",
            pointerEvents: index === current ? "auto" : "none",
          }}
        >
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover"
            width={1920}
            height={800}
            loading={index === 0 ? "eager" : "lazy"}
            decoding={index === 0 ? "sync" : "async"}
            fetchPriority={index === 0 ? "high" : "low"}
            style={{
              transform: index === current ? "scale(1.03) translateZ(0)" : "scale(1) translateZ(0)",
              transition: "transform 8s ease-out",
            }}
          />
          {/* Dark overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to right, hsl(var(--background) / 0.8) 0%, hsl(var(--background) / 0.55) 40%, hsl(var(--background) / 0.15) 70%, transparent 100%), linear-gradient(to top, hsl(var(--background) / 0.65) 0%, transparent 50%)",
              transform: "translateZ(0)",
            }}
          />
          <div className="absolute inset-0 flex items-center">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div
                className="max-w-xl"
                style={{
                  opacity: index === current ? 1 : 0,
                  transform: index === current ? "translateY(0) translateZ(0)" : "translateY(20px) translateZ(0)",
                  transition: "opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.2s, transform 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.2s",
                }}
              >
                <p className="text-xs sm:text-sm md:text-base font-semibold text-primary uppercase tracking-widest mb-2 md:mb-3">
                  {slide.subtitle}
                </p>
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground mb-3 md:mb-5 leading-tight">
                  {slide.title}
                </h2>
                <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-5 md:mb-8 max-w-md">
                  {slide.description}
                </p>
                <Link to={slide.link}>
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 sm:px-8 md:px-10 text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-300">
                    {slide.cta}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Manual Navigation Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-10 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-background/40 hover:bg-background/70 backdrop-blur-md border border-foreground/10 text-foreground flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-lg"
          >
            <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
          <button
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-10 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-background/40 hover:bg-background/70 backdrop-blur-md border border-foreground/10 text-foreground flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-lg"
          >
            <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </>
      )}

      {/* Progress Dots */}
      <div className="absolute bottom-5 sm:bottom-8 left-1/2 -translate-x-1/2 flex gap-2.5">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setCurrent(index);
              setIsTransitioning(false);
            }}
            className="relative h-2.5 rounded-full transition-all duration-500 overflow-hidden"
            style={{
              width: index === current ? "2.5rem" : "0.625rem",
              backgroundColor: index === current ? "transparent" : "hsl(var(--foreground) / 0.3)",
            }}
            aria-label={`Go to slide ${index + 1}`}
          >
            {index === current && (
              <>
                <span
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: "hsl(var(--primary) / 0.3)" }}
                />
                <span
                  className="absolute inset-0 rounded-full origin-left"
                  style={{
                    backgroundColor: "hsl(var(--primary))",
                    animation: isPaused ? "none" : "progress 4s linear forwards",
                  }}
                />
              </>
            )}
          </button>
        ))}
      </div>

      <style>{`
        @keyframes progress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </section>
  );
};

export default VideoSection;
