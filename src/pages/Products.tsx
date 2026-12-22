import { useState, useEffect } from "react";
import { Link, useSearchParams, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import InnerPageBanner from "@/components/InnerPageBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Star, SlidersHorizontal, Search, Loader2 } from "lucide-react";
import BackButton from "@/components/BackButton";
import { supabase } from "@/integrations/supabase/client";
import { products as localProducts } from "@/data/products";
import { applyProductOverridesList } from "@/utils/productOverrides";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import productImg from "@/assets/hero-mattress-2.jpg";
import orthopedicFoamImg from "@/assets/product-orthopedic-foam.jpg";
import orthopedicLatexImg from "@/assets/product-orthopedic-latex.jpg";
import orthopedicMemoryFoamImg from "@/assets/product-orthopedic-memory-foam.jpg";
import pillowImg from "@/assets/product-pillow.jpg";
import protectorImg from "@/assets/6f4c2732-c154-410b-b7e9-2c01f28bd0ec.jpg";

const productImageMap: Record<string, string> = {
  "easy-comfort-orthopedic": orthopedicFoamImg,
  "grand-supreme-luxury": orthopedicLatexImg,
  "memory-foam-mattress": orthopedicMemoryFoamImg,
  "memory-foam-pillow": pillowImg,
  "waterproof-mattress-protector": protectorImg,
};

const typeFilterMap: Record<string, string> = {
  foam: "Orthopedic",
  memory: "Memory Foam",
  latex: "Latex",
};

const Products = () => {
  const [searchParams] = useSearchParams();
  const { category } = useParams();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [bannerData, setBannerData] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");

  useEffect(() => {
    setSearchTerm(searchParams.get("q") || "");
  }, [searchParams]);
  const initialCategory = category || searchParams.get("category");
  const typeParam = searchParams.get("type");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    typeParam && typeParam !== "all" && typeFilterMap[typeParam]
      ? [typeFilterMap[typeParam]]
      : []
  );
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number[]>([0, 50000]);
  const [sortBy, setSortBy] = useState<string>("featured");

  // Derive available categories, types, sizes from actual product data
  const availableCategories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const availableTypes = [...new Set(products.map(p => p.type).filter(Boolean))];
  const availableSizes = [...new Set(products.flatMap(p => p.sizes || []).filter(Boolean))];

  useEffect(() => {
    loadProducts();
    loadBanner();
  }, []);

  useEffect(() => {
    if (typeParam && typeParam !== "all" && typeFilterMap[typeParam]) {
      setSelectedTypes([typeFilterMap[typeParam]]);
    } else if (typeParam === "all") {
      setSelectedTypes([]);
    }
    setTimeout(() => {
      const el = document.getElementById("products");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 300);
  }, [typeParam]);

  const loadBanner = async () => {
    try {
      const { data } = await supabase
        .from("inner_page_banners")
        .select("*")
        .eq("page_route", "/products")
        .eq("is_active", true)
        .maybeSingle();
      if (data) setBannerData(data);
    } catch (e) {
      console.error("Error loading banner:", e);
    }
  };

  useEffect(() => {
    if (category) {
      setSelectedCategories([category]);
    }
  }, [category]);

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        // Show admin-added products directly as-is from the database
        setProducts(applyProductOverridesList(data));
      } else {
        // Only fall back to local seed data when the database has zero products
        const mapped = localProducts.map(p => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          category: p.category,
          type: p.type || null,
          price: p.price,
          original_price: p.originalPrice || null,
          description: p.description,
          warranty: p.warranty,
          sizes: p.sizes,
          features: p.features,
          benefits: p.benefits,
          in_stock: p.inStock,
          rating: p.rating,
          reviews_count: p.reviews,
          images: p.images || [p.image],
        }));
        setProducts(mapped);
      }
    } catch (error) {
      console.error("Error loading products:", error);
      // Fallback to local data on error
      const mapped = localProducts.map(p => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        category: p.category,
        type: p.type || null,
        price: p.price,
        original_price: p.originalPrice || null,
        description: p.description,
        warranty: p.warranty,
        sizes: p.sizes,
        features: p.features,
        benefits: p.benefits,
        in_stock: p.inStock,
        rating: p.rating,
        reviews_count: p.reviews,
        images: p.images || [p.image],
      }));
      setProducts(mapped);
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const toggleType = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const toggleSize = (size: string) => {
    setSelectedSizes(prev =>
      prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
    );
  };

  const filteredProducts = products
    .filter(product => {
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        if (
          !product.name?.toLowerCase().includes(search) &&
          !product.description?.toLowerCase().includes(search) &&
          !product.category?.toLowerCase().includes(search)
        ) {
          return false;
        }
      }
      if (selectedCategories.length > 0 && !selectedCategories.includes(product.category)) {
        return false;
      }
      if (selectedTypes.length > 0 && !selectedTypes.includes(product.type)) {
        return false;
      }
      if (selectedSizes.length > 0) {
        const hasMatchingSize = product.sizes?.some((size: string) => selectedSizes.includes(size));
        if (!hasMatchingSize) return false;
      }
      if (product.price < priceRange[0] || product.price > priceRange[1]) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
      return 0;
    });

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedTypes([]);
    setSelectedSizes([]);
    setPriceRange([0, 50000]);
    setSearchTerm("");
  };

  const activeFilterCount =
    selectedCategories.length + selectedTypes.length + selectedSizes.length +
    (priceRange[0] !== 0 || priceRange[1] !== 50000 ? 1 : 0);

  const FilterContent = () => (
    <div className="space-y-6">
      {activeFilterCount > 0 && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="text-destructive w-full">
          Clear All Filters ({activeFilterCount})
        </Button>
      )}

      {/* Category Filter */}
      <div>
        <h3 className="font-semibold mb-3">Category</h3>
        <div className="space-y-2">
          {availableCategories.map(cat => {
            const count = products.filter(p => p.category === cat).length;
            return (
              <div key={cat} className="flex items-center space-x-2">
                <Checkbox
                  id={`category-${cat}`}
                  checked={selectedCategories.includes(cat)}
                  onCheckedChange={() => toggleCategory(cat)}
                />
                <label htmlFor={`category-${cat}`} className="text-sm cursor-pointer flex-1">
                  {cat}
                </label>
                <span className="text-xs text-muted-foreground">({count})</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Type Filter */}
      {availableTypes.length > 0 && (
        <div>
          <h3 className="font-semibold mb-3">Type</h3>
          <div className="space-y-2">
            {availableTypes.map(type => {
              const count = products.filter(p => p.type === type).length;
              return (
                <div key={type} className="flex items-center space-x-2">
                  <Checkbox
                    id={`type-${type}`}
                    checked={selectedTypes.includes(type)}
                    onCheckedChange={() => toggleType(type)}
                  />
                  <label htmlFor={`type-${type}`} className="text-sm cursor-pointer flex-1">
                    {type}
                  </label>
                  <span className="text-xs text-muted-foreground">({count})</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Size Filter */}
      <div>
        <h3 className="font-semibold mb-3">Size</h3>
        <div className="space-y-2">
          {availableSizes.map(size => {
            const count = products.filter(p => p.sizes?.includes(size)).length;
            return (
              <div key={size} className="flex items-center space-x-2">
                <Checkbox
                  id={`size-${size}`}
                  checked={selectedSizes.includes(size)}
                  onCheckedChange={() => toggleSize(size)}
                />
                <label htmlFor={`size-${size}`} className="text-sm cursor-pointer flex-1">
                  {size}
                </label>
                <span className="text-xs text-muted-foreground">({count})</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div>
        <h3 className="font-semibold mb-3">Price Range</h3>
        <div className="space-y-4">
          <Slider
            value={priceRange}
            onValueChange={setPriceRange}
            max={50000}
            step={1000}
            className="w-full"
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>₹{priceRange[0].toLocaleString()}</span>
            <span>₹{priceRange[1].toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const getImageUrl = (imageName: string | null) => {
    if (!imageName) return productImg;
    if (imageName.includes('http')) return imageName;
    if (imageName === 'product-orthopedic.jpg') return productImg;
    return imageName;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <InnerPageBanner
          title={bannerData?.title || "Discover Your Perfect Sleep"}
          subtitle={bannerData?.subtitle || "Handcrafted mattresses designed for ultimate comfort and support — Proudly Made in India 🇮🇳"}
          backgroundImage={getImageUrl(bannerData?.background_image)}
          gradientOverlay={bannerData?.gradient_overlay as any || "primary"}
          height={bannerData?.height as any || "medium"}
          ctaText={bannerData?.cta_text}
          ctaLink={bannerData?.cta_link}
          breadcrumbs={bannerData?.breadcrumbs || [
            { label: "Home", href: "/" },
            { label: "Products" },
          ]}
        />

        <div className="container mx-auto px-4 sm:px-6 pt-4">
          <BackButton />
        </div>

        {/* Search Bar */}
        <div className="bg-secondary/20 py-5 sm:py-6 border-y border-border/50">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row items-center gap-3 max-w-3xl mx-auto">
              <div className="relative w-full sm:flex-1 min-w-0">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4 sm:h-5 sm:w-5 pointer-events-none" />
                <Input
                  placeholder="Search for mattresses, pillows, or accessories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 bg-background rounded-full border-border/70 shadow-sm focus-visible:ring-primary/40"
                />
              </div>
              {/* Mobile filter trigger inline with search */}
              <div className="md:hidden flex justify-center w-full">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="h-11 rounded-full px-6 mx-auto">
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left">
                    <SheetHeader>
                      <SheetTitle>Filters</SheetTitle>
                      <SheetDescription>Refine your product search</SheetDescription>
                    </SheetHeader>
                    <div className="mt-6">
                      <FilterContent />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </div>
        </div>

        {/* Always-visible Category chips (mobile) */}
        <div className="md:hidden container mx-auto px-4 sm:px-6 pt-4">
          <div className="flex flex-wrap justify-center gap-2">
            {availableCategories.map(cat => {
              const count = products.filter(p => p.category === cat).length;
              const active = selectedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-foreground border-border/70 hover:bg-secondary/40"
                  }`}
                >
                  {cat} <span className="opacity-70">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="container mx-auto px-4 py-16 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div id="products" className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
            <div className="flex flex-col md:flex-row gap-6 lg:gap-8">
              {/* Desktop Filters */}
              <aside className="hidden md:block w-60 lg:w-64 flex-shrink-0">
                <div className="sticky top-24">
                  <h2 className="text-lg lg:text-xl font-bold mb-5">Filters</h2>
                  <FilterContent />
                </div>
              </aside>

              {/* Products Grid */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-5 sm:mb-6">
                  <p className="text-sm text-muted-foreground">
                    Showing {filteredProducts.length} of {products.length} products
                  </p>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border rounded-md px-3 py-2 text-sm bg-background"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                  {filteredProducts.map((prod) => (
                    <Link key={prod.id} to={`/product/${prod.slug}`} className="block active:scale-[0.98] transition-transform">
                      <Card className="group h-full overflow-hidden rounded-2xl md:rounded-xl border-border/60 shadow-[0_4px_18px_-10px_hsl(var(--foreground)/0.18)] hover:shadow-lg transition-shadow">
                        <div className="relative overflow-hidden aspect-square bg-secondary/40">
                          <img
                            src={productImageMap[prod.slug] || prod.images?.[0] || "/placeholder.svg"}
                            alt={prod.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 group-active:scale-105 transition-transform duration-500"
                          />
                          {prod.original_price && (
                            <Badge className="absolute top-2 left-2 md:top-4 md:left-4 bg-destructive text-[10px] md:text-xs px-1.5 md:px-2.5 py-0.5">
                              -{Math.round(((prod.original_price - prod.price) / prod.original_price) * 100)}%
                            </Badge>
                          )}
                          <button
                            type="button"
                            onClick={(e) => { e.preventDefault(); }}
                            aria-label="Add to wishlist"
                            className="absolute top-2 right-2 md:top-3 md:right-3 h-8 w-8 rounded-full bg-background/90 backdrop-blur flex items-center justify-center shadow active:scale-90 transition-transform"
                          >
                            <Star className="h-4 w-4 text-foreground/70" />
                          </button>
                        </div>
                        <CardContent className="p-2.5 md:p-4">
                          <div className="flex items-center gap-1 mb-1.5 md:mb-2">
                            <Star className="h-3.5 w-3.5 md:h-4 md:w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-xs md:text-sm font-medium">{prod.rating || 4.5}</span>
                            <span className="text-[11px] md:text-sm text-muted-foreground">({prod.reviews_count || 0})</span>
                          </div>
                          <h3 className="font-semibold mb-1.5 md:mb-2 line-clamp-2 text-sm md:text-base leading-snug">{prod.name}</h3>
                          <div className="flex items-baseline gap-1.5 md:gap-2 mb-2">
                            <span className="text-base md:text-2xl font-bold text-primary">₹{prod.price.toLocaleString()}</span>
                            {prod.original_price && (
                              <span className="text-[11px] md:text-sm text-muted-foreground line-through">
                                ₹{prod.original_price.toLocaleString()}
                              </span>
                            )}
                          </div>
                          <div className="hidden md:flex gap-2 flex-wrap">
                            <Badge variant="secondary">{prod.category}</Badge>
                            {prod.type && <Badge variant="outline">{prod.type}</Badge>}
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>

                {filteredProducts.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-xl text-muted-foreground">No products found matching your filters.</p>
                    <Button onClick={clearFilters} className="mt-4">
                      Clear All Filters
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Products;
