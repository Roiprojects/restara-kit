import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

const colorPalette = [
  { bg: "bg-primary/10", btn: "bg-primary hover:bg-primary/90 text-primary-foreground" },
  { bg: "bg-secondary/20", btn: "bg-secondary hover:bg-secondary/80 text-secondary-foreground" },
  { bg: "bg-gradient-to-br from-accent/40 via-accent/20 to-primary/20", btn: "bg-accent hover:bg-accent/90 text-accent-foreground hover-scale shadow-md" },
  { bg: "bg-primary/15", btn: "bg-primary hover:bg-primary/90 text-primary-foreground" },
  { bg: "bg-secondary/30", btn: "bg-secondary hover:bg-secondary/80 text-secondary-foreground" },
];

const CategoryGrid = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .eq("is_active", true)
          .order("display_order");

        if (error) throw error;
        setCategories(data || []);
      } catch (err) {
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <section className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Large featured card */}
        <Card className="lg:col-span-2 lg:row-span-2 relative overflow-hidden border-0 min-h-[400px] group bg-gradient-to-br from-primary/20 via-primary/10 to-accent/20">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/20 rounded-full blur-3xl animate-pulse delay-1000" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <div className="text-left max-w-md relative z-10">
              <div className="animate-fade-in">
                <h3 className="text-2xl md:text-4xl font-bold mb-4 text-foreground">
                  RESTARA MATTRESSES
                </h3>
                <div className="relative inline-block mb-6">
                  <p className="text-5xl md:text-7xl font-bold text-destructive animate-scale-in">
                    20% OFF
                  </p>
                  <div className="absolute -inset-2 bg-destructive/10 blur-xl animate-pulse rounded-lg" />
                </div>
                <Link to="/products">
                  <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 hover-scale shadow-lg hover:shadow-primary/50 transition-all duration-300">
                    SHOP NOW
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Card>

        {/* Dynamic category cards */}
        {loading
          ? [...Array(3)].map((_, i) => (
              <Skeleton key={i} className="min-h-[192px] rounded-lg" />
            ))
          : categories.slice(0, 3).map((cat, i) => {
              const colors = colorPalette[i % colorPalette.length];
              return (
                <Card
                  key={cat.id}
                  className={`${colors.bg} border-0 p-8 flex flex-col justify-between min-h-[192px] relative group overflow-hidden transition-all duration-300 hover:shadow-xl`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative z-10">
                    <h3 className="text-xl font-bold mb-4 transition-transform group-hover:scale-105 uppercase">
                      {cat.name}
                    </h3>
                  </div>
                  <Link to={`/products?category=${encodeURIComponent(cat.name)}`} className="relative z-10">
                    <Button className={colors.btn}>SHOP NOW</Button>
                  </Link>
                </Card>
              );
            })}
      </div>

      {/* Feature badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
        <div className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary p-6 text-center rounded-lg hover-scale transition-all duration-300 hover:shadow-lg group">
          <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">🚚</div>
          <p className="font-medium">Free Shipping in Bengaluru</p>
        </div>
        <div className="bg-gradient-to-br from-secondary/30 to-secondary/10 text-secondary-foreground p-6 text-center rounded-lg hover-scale transition-all duration-300 hover:shadow-lg group">
          <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">🛏️</div>
          <p className="font-medium">100 Night Sleep Trial</p>
        </div>
        <div className="bg-gradient-to-br from-accent/40 to-accent/20 text-accent-foreground p-6 text-center rounded-lg hover-scale transition-all duration-300 hover:shadow-lg group">
          <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">✓</div>
          <p className="font-medium">Made in India 🇮🇳</p>
        </div>
        <div className="bg-gradient-to-br from-primary/30 to-primary/15 text-primary p-6 text-center rounded-lg hover-scale transition-all duration-300 hover:shadow-lg group">
          <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">⭐</div>
          <p className="font-medium">1500+ 5-Star Reviews</p>
        </div>
      </div>
    </section>
  );
};

export default CategoryGrid;
