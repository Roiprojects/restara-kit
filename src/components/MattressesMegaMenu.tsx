import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bed, Brain, Leaf, Layers, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NavigationMenuLink } from "@/components/ui/navigation-menu";
import productOrthopedic from "@/assets/product-orthopedic.jpg";
import productLatex from "@/assets/product-orthopedic-latex.jpg";

const categories = [
  {
    icon: Layers,
    label: "All Mattresses",
    description: "Browse our complete collection",
    dataCategory: "all",
  },
  {
    icon: Bed,
    label: "Easy Comfort Orthopedic Foam Mattress",
    description: "Back support & pain relief",
    dataCategory: "foam",
  },
  {
    icon: Brain,
    label: "Orthopedic Memory Foam Mattress",
    description: "Pressure relief & contouring",
    dataCategory: "memory",
  },
  {
    icon: Leaf,
    label: "Orthopedic Latex Mattress",
    description: "Breathable & eco-friendly",
    dataCategory: "latex",
    image: productLatex,
  },
];

const MattressesMegaMenu = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const hoveredImage = categories.find(c => c.dataCategory === activeCategory)?.image;

  const handleCategoryClick = (e: React.MouseEvent, dataCategory: string) => {
    e.preventDefault();
    setActiveCategory(dataCategory);
    
    const typeParam = dataCategory === "all" ? "" : `?type=${dataCategory}`;
    navigate(`/products${typeParam}`);
    
    setTimeout(() => {
      const productsSection = document.getElementById("products");
      if (productsSection) {
        productsSection.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  return (
    <div className="flex w-[720px] p-0 overflow-hidden">
      {/* Left: Category list */}
      <div className="w-[320px] p-6 border-r border-border/50">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
          Shop by Type
        </p>
        <ul className="space-y-1">
          {categories.map((cat, i) => (
            <li key={cat.label}>
              <NavigationMenuLink asChild>
                <a
                  href="#"
                  data-category={cat.dataCategory}
                  onClick={(e) => handleCategoryClick(e, cat.dataCategory)}
                  onMouseEnter={() => setActiveCategory(cat.dataCategory)}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-3 transition-all duration-300 ease-in-out hover:bg-accent/10 hover:translate-x-1 ${
                    activeCategory === cat.dataCategory ? "bg-accent/10" : ""
                  }`}
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                    <cat.icon className="h-5 w-5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
                      {cat.label}
                    </p>
                    <p className="text-xs text-muted-foreground leading-tight">
                      {cat.description}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground/0 group-hover:text-primary transition-all duration-300 group-hover:translate-x-0 -translate-x-2 opacity-0 group-hover:opacity-100" />
                </a>
              </NavigationMenuLink>
            </li>
          ))}
        </ul>
      </div>

      {/* Right: Featured product */}
      <div className="w-[400px] p-6 bg-secondary/20">
        <div className="relative overflow-hidden rounded-xl group">
          <img
            src={hoveredImage || productOrthopedic}
            alt="Premium Orthopedic Mattress"
            className="w-full h-[200px] object-cover rounded-xl transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 to-transparent rounded-xl" />
          <div className="absolute bottom-3 left-3 right-3">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground/90 bg-primary/80 backdrop-blur-sm px-2 py-0.5 rounded-full">
              <Sparkles className="h-3 w-3" />
              Featured
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <h4 className="text-base font-bold text-foreground leading-tight">
            Premium Orthopedic Collection
          </h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Engineered for perfect spinal alignment. Wake up refreshed with our award-winning support technology.
          </p>
          <p className="text-sm font-semibold text-foreground">
            Starting from <span className="text-primary text-lg font-bold">₹8,999</span>
          </p>
        </div>

        <NavigationMenuLink asChild>
          <Link to="/products">
            <Button
              className="w-full mt-4 group/btn transition-all duration-300"
              size="sm"
            >
              Explore Collection
              <ArrowRight className="h-4 w-4 ml-1 transition-transform duration-300 group-hover/btn:translate-x-1" />
            </Button>
          </Link>
        </NavigationMenuLink>
      </div>
    </div>
  );
};

export default MattressesMegaMenu;
