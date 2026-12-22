import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";

import orthopedicImg from "@/assets/promo-orthopedic.jpg";
import memoryFoamImg from "@/assets/promo-memory-foam.jpg";
import pillowImg from "@/assets/promo-pillow.jpg";
import protectorImg from "@/assets/promo-protector.jpg";

const promotions = [
  { title: "Easy Comfort Orthopedic Foam Mattress", price: "₹15,999", image: orthopedicImg, link: "/product/easy-comfort-orthopedic" },
  { title: "Memory Foam Pillow", price: "₹1,999", image: pillowImg, link: "/product/memory-foam-pillow" },
  { title: "Mattress Protector", price: "₹1,499", image: protectorImg, link: "/product/waterproof-mattress-protector" },
  { title: "Memory Foam Mattress", price: "₹19,999", image: memoryFoamImg, link: "/product/memory-foam-mattress" }
];

const PromotionsSection = () => {
  return (
    <section className="container mx-auto px-4 py-16 bg-background">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-2">Best Promotions</h2>
        <p className="text-muted-foreground">
          The <span className="text-destructive">discount products</span> this week
        </p>
      </div>

      <div className="relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
          {promotions.map((promo, index) => (
            <Link key={index} to={promo.link} className="block">
              <Card className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 rounded-2xl border border-border/60 h-full flex flex-col">
                <div className="relative w-full aspect-square overflow-hidden bg-muted">
                  <img
                    src={promo.image}
                    alt={promo.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 text-center flex-1 flex flex-col items-center justify-between gap-3">
                  <h3 className="font-bold text-sm md:text-base line-clamp-2 min-h-[2.5rem]">{promo.title}</h3>
                  <div className="bg-destructive text-destructive-foreground inline-block px-4 py-1.5 rounded-full text-sm font-medium">
                    Prices from {promo.price}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Navigation arrows */}
        <div className="flex justify-center gap-4 mt-8">
          <Button variant="outline" size="icon">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default PromotionsSection;
