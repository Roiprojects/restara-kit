import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loadReels, thumbnailFor } from "@/data/homeReels";
import restaraLogo from "@/assets/restara-logo.png";

const ReelPlayer = ({ videoId }: { videoId: string }) => {
  const [ready, setReady] = useState(false);
  // Endless loop: autoplay, muted, no controls, no related, no branding, looped via playlist trick
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&showinfo=0&disablekb=1&fs=0&cc_load_policy=0`;

  return (
    <div className="relative w-full h-full overflow-hidden">
      {!ready && (
        <img
          src={thumbnailFor(videoId)}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
      )}
      {/* Scale the iframe up and offset so YouTube's top title bar AND bottom Shorts controls
          (prev / pause / next) are clipped outside the visible card area. */}
      <div className="absolute inset-0 z-[1] overflow-hidden">
        <iframe
          src={embedUrl}
          title=""
          loading="lazy"
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setReady(true)}
          className="absolute border-0 pointer-events-none"
          style={{
            top: "-15%",
            left: "-15%",
            width: "130%",
            height: "130%",
          }}
        />
      </div>
      {/* Transparent overlay fully blocks pointer events to YouTube */}
      <div className="absolute inset-0 z-[2]" aria-hidden />
      {/* Restara logo watermark */}
      <div className="absolute top-2 left-2 z-[3] pointer-events-none">
        <img
          src={restaraLogo}
          alt="Restara"
          className="h-7 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
        />
      </div>
    </div>
  );
};

const ReelsSection = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [reels, setReels] = useState<string[]>(() => loadReels());
  const [activeReel, setActiveReel] = useState(0);
  const touchState = useRef({ startX: 0, startScroll: 0, startTime: 0, isDragging: false });
  const autoScrollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isHovered = useRef(false);

  // Sync with admin updates
  useEffect(() => {
    const refresh = () => setReels(loadReels());
    window.addEventListener("home-reels-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("home-reels-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  // Auto-scroll every 3 seconds
  useEffect(() => {
    const startAutoScroll = () => {
      autoScrollRef.current = setInterval(() => {
        const el = scrollRef.current;
        if (!el || isHovered.current || touchState.current.isDragging) return;
        const card = el.querySelector<HTMLElement>("[data-reel]");
        const w = (card?.offsetWidth ?? 200) + 20;
        // If at the end, scroll back to start
        if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 4) {
          el.scrollTo({ left: 0, behavior: "smooth" });
          setActiveReel(0);
        } else {
          el.scrollBy({ left: w, behavior: "smooth" });
          setActiveReel((current) => (current + 1) % reels.length);
        }
      }, 3000);
    };
    startAutoScroll();
    return () => { if (autoScrollRef.current) clearInterval(autoScrollRef.current); };
  }, [reels.length]);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);

    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-reel]"));
    if (!cards.length) return;

    const viewportCenter = el.scrollLeft + el.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - viewportCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveReel(closestIndex);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    touchState.current = { startX: e.touches[0].clientX, startScroll: el.scrollLeft, startTime: Date.now(), isDragging: true };
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    const el = scrollRef.current;
    if (!el || !touchState.current.isDragging) return;
    el.scrollLeft = touchState.current.startScroll + (touchState.current.startX - e.touches[0].clientX);
  }, []);

  const handleTouchEnd = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !touchState.current.isDragging) return;
    touchState.current.isDragging = false;
    const dt = Date.now() - touchState.current.startTime;
    const dx = touchState.current.startScroll - el.scrollLeft;
    if (dt < 300 && Math.abs(dx) > 30) {
      el.scrollBy({ left: -dx / dt * 400, behavior: "smooth" });
    }
  }, []);

  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-reel]");
    const w = (card?.offsetWidth ?? 200) + 20;
    el.scrollBy({ left: dir === "left" ? -w : w, behavior: "smooth" });
  };

  return (
    <section className="bg-background py-16 md:py-20 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-primary mb-3">
            Watch & Explore
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Our Reels</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Discover our latest stories and product showcases
          </p>
        </div>

        {/* Carousel */}
        <div className="relative group">
          {/* Nav arrows – desktop only, appear on hover */}
          {canScrollLeft && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => scroll("left")}
              className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-background/80 backdrop-blur-sm border-border shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <ChevronLeft className="h-5 w-5 text-foreground" />
            </Button>
          )}
          {canScrollRight && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => scroll("right")}
              className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-background/80 backdrop-blur-sm border-border shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <ChevronRight className="h-5 w-5 text-foreground" />
            </Button>
          )}

          {/* Scrollable track */}
          <div
            ref={scrollRef}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseEnter={() => { isHovered.current = true; }}
            onMouseLeave={() => { isHovered.current = false; }}
            className="flex gap-4 md:gap-5 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide scroll-smooth md:justify-center touch-pan-x"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {/* Leading spacer on mobile for centering first card */}
            <div className="flex-shrink-0 w-4 md:hidden" aria-hidden />

            {reels.map((id, index) => (
              <div
                key={id}
                data-reel
                onMouseEnter={() => setActiveReel(index)}
                onFocus={() => setActiveReel(index)}
                onTouchStart={() => setActiveReel(index)}
                className="relative flex-shrink-0 w-[46vw] max-w-[210px] sm:w-[180px] md:w-[195px] lg:w-[210px] rounded-[18px] overflow-hidden bg-foreground/5 snap-center"
                style={{
                  aspectRatio: "9/16",
                  boxShadow: "0 8px 30px -8px hsl(var(--foreground) / 0.12)",
                }}
              >
                {/* Gradient overlay for premium polish */}
                <div className="pointer-events-none absolute inset-0 z-[1] rounded-[18px] ring-1 ring-inset ring-foreground/[0.06]" />
                <ReelPlayer videoId={id} />
              </div>
            ))}

            {/* Trailing spacer on mobile */}
            <div className="flex-shrink-0 w-4 md:hidden" aria-hidden />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReelsSection;
