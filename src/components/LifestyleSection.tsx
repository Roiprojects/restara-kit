import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import lifestyleRelax from "@/assets/lifestyle-relax.jpg";
import lifestyleDeepSleep from "@/assets/lifestyle-deep-sleep.jpg";
import lifestyleSupport from "@/assets/lifestyle-support.jpg";

const lifestyleItems = [
  {
    image: lifestyleRelax,
    title: "Relax Anytime with Restara Comfort",
    description: "Experience unmatched comfort whether relaxing or sleeping.",
    alt: "Man relaxing on Restara mattress",
  },
  {
    image: lifestyleDeepSleep,
    title: "Deep Sleep Technology",
    description: "Advanced memory foam adapts to your body for deeper sleep.",
    alt: "Woman in deep sleep on Restara mattress",
  },
  {
    image: lifestyleSupport,
    title: "Perfect Body Support",
    description: "Balanced support designed for every sleeping position.",
    alt: "Person sleeping with perfect body support on Restara mattress",
  },
];

const sleepQuotes = [
  { text: "A good laugh and a long sleep are the two best cures for anything.", author: "Irish Proverb" },
  { text: "Sleep is the best meditation.", author: "Dalai Lama" },
  { text: "The best bridge between despair and hope is a good night's sleep.", author: "Rahul Sharma, Bengaluru" },
  { text: "Comfortable sleep changes your entire day.", author: "Priya Reddy, Whitefield" },
  { text: "Deep sleep is the secret of productivity.", author: "Arjun Mehta, Koramangala" },
  { text: "Sleep is that golden chain that ties health and our bodies together.", author: "Thomas Dekker" },
  { text: "A well-rested mind is the foundation of a beautiful life.", author: "Sneha Iyer, Indiranagar" },
  { text: "There is a time for many words, and there is also a time for sleep.", author: "Homer" },
  { text: "Quality sleep is not a luxury — it's the essence of well-being.", author: "Vikram Singh, HSR Layout" },
  { text: "Each night, when I go to sleep, I die. And the next morning, when I wake up, I am reborn.", author: "Mahatma Gandhi" },
];

const LifestyleSection = () => {
  const [visibleItems, setVisibleItems] = useState<boolean[]>(Array(3).fill(false));
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observers = itemRefs.current.map((ref, index) => {
      if (!ref) return null;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisibleItems((prev) => {
              const next = [...prev];
              next[index] = true;
              return next;
            });
            observer.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(ref);
      return observer;
    });

    return () => {
      observers.forEach((o) => o?.disconnect());
    };
  }, []);

  return (
    <section className="py-20 bg-gradient-to-b from-background via-muted/30 to-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Experience Restara Lifestyle
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Discover the perfect blend of luxury, comfort, and restful sleep
          </p>
        </div>

        {/* 3 Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {lifestyleItems.map((item, index) => (
            <div
              key={index}
              ref={(el) => { itemRefs.current[index] = el; }}
              className={`group transition-all duration-700 ${
                visibleItems[index]
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
              style={{ transitionDelay: `${index * 150}ms` }}
            >
              {/* Image Container */}
              <div className="relative overflow-hidden rounded-2xl mb-6 shadow-lg group-hover:shadow-2xl transition-shadow duration-500">
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none" />
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-accent/20 to-primary-light/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-500 -z-10" />
                
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {/* Soft Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />
                </div>

                {/* Mattress Glow Highlight (bottom edge) */}
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-amber-400/20 via-amber-300/10 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              {/* Text Content */}
              <div className="px-2">
                <h3 className="text-xl md:text-2xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors duration-300">
                  {item.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  {item.description}
                </p>
                <Link to="/products">
                  <Button
                    variant="ghost"
                    className="text-primary hover:text-primary-foreground hover:bg-primary px-0 group/btn"
                  >
                    Know More
                    <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Quote Carousel */}
        <QuoteCarousel />
      </div>
    </section>
  );
};

export default LifestyleSection;

const QuoteCarousel = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center", containScroll: "trimSnaps" },
    [Autoplay({ delay: 4000, stopOnInteraction: false, stopOnMouseEnter: true })]
  );
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => { emblaApi.off("select", onSelect); };
  }, [emblaApi]);

  return (
    <div className="mt-16">
      <div className="overflow-hidden rounded-2xl" ref={emblaRef}>
        <div className="flex">
          {sleepQuotes.map((q, i) => (
            <div key={i} className="flex-[0_0_100%] min-w-0 px-1">
              <div className="p-6 sm:p-8 md:p-10 rounded-2xl bg-gradient-to-r from-primary/10 via-accent/5 to-primary-light/10 border border-primary/20 transition-all duration-300 min-h-[160px] flex flex-col justify-center">
                <p className="text-base sm:text-xl md:text-2xl text-center text-foreground font-medium leading-relaxed italic break-words">
                  &ldquo;{q.text}&rdquo;
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-center gap-1.5 mt-4">
        {sleepQuotes.map((_, i) => (
          <button
            key={i}
            onClick={() => emblaApi?.scrollTo(i)}
            aria-label={`Go to quote ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              selected === i ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
};
