import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { Star, BadgeCheck, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

interface Review {
  id: number;
  name: string;
  city: string;
  rating: number;
  product: string;
  date: string;
  text: string;
  initials: string;
  color: string;
}

const palette = [
  "from-blue-500 to-indigo-600",
  "from-pink-500 to-rose-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-violet-500 to-purple-600",
  "from-cyan-500 to-sky-600",
  "from-fuchsia-500 to-pink-600",
  "from-red-500 to-rose-600",
];

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "C";
};

const formatDate = (iso: string) => {
  const d = new Date(iso);
  const diff = Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return "today";
  if (diff === 1) return "1 day ago";
  if (diff < 7) return `${diff} days ago`;
  if (diff < 30) return `${Math.floor(diff / 7)} week${Math.floor(diff / 7) > 1 ? "s" : ""} ago`;
  if (diff < 365) return `${Math.floor(diff / 30)} month${Math.floor(diff / 30) > 1 ? "s" : ""} ago`;
  return `${Math.floor(diff / 365)} year${Math.floor(diff / 365) > 1 ? "s" : ""} ago`;
};

const staticReviews: Review[] = [
  { id: 1, name: "Rahul Sharma", city: "Bengaluru", rating: 5, product: "Orthopedic Foam Mattress",
    date: "2 weeks ago", initials: "RS", color: "from-blue-500 to-indigo-600",
    text: "Very comfortable mattress. My back pain reduced within a week. Worth every rupee. Highly recommended for anyone with spine issues." },
  { id: 2, name: "Priya Reddy", city: "Hyderabad", rating: 5, product: "Memory Foam Mattress",
    date: "1 month ago", initials: "PR", color: "from-pink-500 to-rose-600",
    text: "Premium quality and excellent sleep comfort. Feels like sleeping on a cloud. Packaging was top-notch and delivery on time." },
  { id: 3, name: "Arjun Mehta", city: "Mumbai", rating: 5, product: "Latex Mattress",
    date: "3 weeks ago", initials: "AM", color: "from-emerald-500 to-teal-600",
    text: "Delivery was fast and mattress quality exceeded expectations. The latex feel is bouncy yet supportive — exactly what I needed." },
  { id: 4, name: "Sneha Iyer", city: "Chennai", rating: 5, product: "Memory Foam Pillow",
    date: "5 days ago", initials: "SI", color: "from-amber-500 to-orange-600",
    text: "Best pillow I have ever used. Neck pain is gone. My husband ordered another one the next day. Truly premium product." },
  { id: 5, name: "Vikram Singh", city: "Delhi", rating: 4, product: "Orthopedic Foam Mattress",
    date: "1 week ago", initials: "VS", color: "from-violet-500 to-purple-600",
    text: "Great firmness, ideal for my parents. Easy delivery and the trial gave us confidence. Could be a touch softer but overall excellent." },
  { id: 6, name: "Ananya Bose", city: "Kolkata", rating: 5, product: "Mattress Protector",
    date: "2 months ago", initials: "AB", color: "from-cyan-500 to-sky-600",
    text: "Waterproof protector works perfectly with my toddler. Easy to wash, soft to touch. Restara has become my go-to brand." },
  { id: 7, name: "Karthik Nair", city: "Kochi", rating: 5, product: "Latex Mattress",
    date: "10 days ago", initials: "KN", color: "from-fuchsia-500 to-pink-600",
    text: "Switched from a leading brand and the difference is night and day. Better support, better build, half the price. Outstanding!" },
   { id: 8, name: "Meera Patel", city: "Bengaluru", rating: 5, product: "Custom Size Mattress",
    date: "3 days ago", initials: "MP", color: "from-red-500 to-rose-600",
    text: "Got a custom size for my diwan and the fit is perfect. Their team helped me through the entire process. Five stars all the way." },
  { id: 9, name: "Aditya Joshi", city: "Pune", rating: 5, product: "Memory Foam Mattress",
    date: "6 weeks ago", initials: "AJ", color: "from-lime-500 to-green-600",
    text: "Sleep quality has genuinely improved. I wake up fresh, no more tossing and turning. Excellent factory-direct value." },
  { id: 10, name: "Divya Krishnan", city: "Coimbatore", rating: 5, product: "Orthopedic Foam Mattress",
    date: "2 weeks ago", initials: "DK", color: "from-orange-500 to-amber-600",
    text: "Premium feel at an unbeatable price. The 100-night trial gave me peace of mind. Customer service was warm and responsive." },
];

const CustomerReviewsSection = () => {
  const [reviews, setReviews] = useState<Review[]>(staticReviews);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("testimonials")
        .select("id, customer_name, customer_location, rating, review, review_text, product_name, products(name), created_at")
        .order("created_at", { ascending: false });
      if (!data || data.length === 0) return;
      const dbReviews: Review[] = data.map((t: any, idx: number) => ({
        id: 1000 + idx,
        name: t.customer_name || "Customer",
        city: t.customer_location || "India",
        rating: t.rating || 5,
        product: t.products?.name || t.product_name || "Restara Product",
        date: formatDate(t.created_at),
        initials: getInitials(t.customer_name || "C"),
        color: palette[idx % palette.length],
        text: t.review_text || t.review || "",
      }));
      setReviews([...dbReviews, ...staticReviews]);
    })();
  }, []);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center", containScroll: "trimSnaps", slidesToScroll: 1 },
    [Autoplay({ delay: 4500, stopOnInteraction: false, stopOnMouseEnter: true })]
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => { emblaApi.off("select", onSelect); };
  }, [emblaApi, reviews]);

  return (
    <section className="relative py-14 md:py-20 bg-gradient-to-b from-secondary/40 via-background to-background overflow-hidden">
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-72 w-[42rem] rounded-full bg-primary/10 blur-3xl" />

      <div className="container mx-auto px-4 sm:px-6 relative">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-14 animate-fade-in">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary uppercase tracking-wider mb-4 ring-1 ring-primary/20">
            <Star className="h-3.5 w-3.5 fill-primary text-primary" />
            Customer Reviews
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-3">
            Loved by <span className="text-primary">1500+</span> happy sleepers
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            See what our happy customers say about their sleep experience with Restara.
          </p>
        </div>

        {/* Carousel */}
        <div className="relative">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex items-stretch -mx-2 sm:-mx-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="flex-[0_0_100%] sm:flex-[0_0_60%] md:flex-[0_0_50%] lg:flex-[0_0_33.333%] xl:flex-[0_0_25%] min-w-0 px-2 sm:px-3"
                >
                  <article className="group h-full min-h-[340px] sm:min-h-[360px] bg-card border border-border/60 rounded-2xl sm:rounded-3xl p-5 sm:p-6 md:p-7 shadow-[0_2px_8px_-4px_hsl(var(--foreground)/0.08)] hover:shadow-[0_20px_40px_-20px_hsl(var(--primary)/0.25)] hover:-translate-y-1 hover:border-primary/30 transition-all duration-300 flex flex-col">
                    {/* Quote icon */}
                    <Quote className="h-6 w-6 sm:h-7 sm:w-7 text-primary/20 mb-2.5 sm:mb-3 shrink-0" strokeWidth={2.5} />

                    {/* Rating */}
                    <div className="flex items-center flex-wrap gap-y-1 gap-x-0.5 mb-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-4 w-4 shrink-0",
                            i < r.rating
                              ? "fill-amber-400 text-amber-400"
                              : "fill-muted text-muted"
                          )}
                        />
                      ))}
                      <span className="ml-2 text-[11px] sm:text-xs text-muted-foreground whitespace-nowrap">{r.date}</span>
                    </div>

                    {/* Review text */}
                    <p className="text-sm sm:text-[15px] leading-relaxed text-foreground/85 mb-4 sm:mb-5 flex-1 line-clamp-5 break-words">
                      “{r.text}”
                    </p>

                    {/* Product chip */}
                    <div className="inline-flex max-w-full w-fit items-center gap-1.5 rounded-full bg-secondary/60 px-2.5 py-1 text-[11px] font-medium text-foreground/70 mb-4 ring-1 ring-border/40">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary/70 shrink-0" />
                      <span className="truncate">{r.product}</span>
                    </div>

                    {/* Footer: avatar + name */}
                    <div className="flex items-center gap-3 pt-4 border-t border-border/60 mt-auto">
                      <div
                        className={cn(
                          "h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-full bg-gradient-to-br text-white text-sm font-semibold flex items-center justify-center shadow-md ring-2 ring-background",
                          r.color
                        )}
                        aria-hidden="true"
                      >
                        {r.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-sm text-foreground truncate">{r.name}</p>
                          <BadgeCheck className="h-4 w-4 text-primary shrink-0" />
                        </div>
                        <p className="text-[11px] sm:text-xs text-muted-foreground truncate">{r.city}, India</p>
                      </div>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>

          {/* Desktop nav arrows */}
          <button
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Previous review"
            className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-card border border-border shadow-lg items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all hover:scale-110 z-10"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Next review"
            className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-card border border-border shadow-lg items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all hover:scale-110 z-10"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-8">
          {scrollSnaps.map((_, i) => (
            <button
              key={i}
              onClick={() => emblaApi?.scrollTo(i)}
              aria-label={`Go to review ${i + 1}`}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                selectedIndex === i
                  ? "w-8 bg-primary"
                  : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default CustomerReviewsSection;
