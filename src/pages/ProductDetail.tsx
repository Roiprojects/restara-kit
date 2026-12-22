import { useState, useEffect } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { applyProductOverrides } from "@/utils/productOverrides";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, Check, ShoppingCart, Phone, Truck, Shield, Award, HelpCircle, Loader2 } from "lucide-react";
import BackButton from "@/components/BackButton";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import CallbackRequestDialog from "@/components/CallbackRequestDialog";
import CustomSizeQuoteDialog from "@/components/CustomSizeQuoteDialog";
import { SEO } from "@/components/SEO";
import { ProductImageGallery } from "@/components/ProductImageGallery";
import ProductVariantSelector from "@/components/ProductVariantSelector";
import { resolveProductImageReference } from "@/utils/productImages";
import { fbqTrack } from "@/lib/metaPixel";

// Local product gallery images
import orthopedicFoamImg from "@/assets/product-orthopedic-foam.jpg";
import orthopedicLatexImg from "@/assets/product-orthopedic-latex.jpg";
import orthopedicMemoryFoamImg from "@/assets/product-orthopedic-memory-foam.jpg";
import pillowImg1 from "@/assets/pillow-gallery-1.jpg";
import pillowImg2 from "@/assets/pillow-gallery-2.jpg";
import pillowImg3 from "@/assets/pillow-gallery-3.jpg";
import pillowImg4 from "@/assets/pillow-gallery-4.jpg";
import pillowImg5 from "@/assets/pillow-video-thumbnail.jpg";
import protectorImg from "@/assets/mattress-protector-new.jpg";
import latexBedroomImg from "@/assets/latex-mattress-bedroom.jpg";
import latexBedroomImg2 from "@/assets/latex-mattress-bedroom-2.jpg";

const localGalleryImages: Record<string, string[]> = {
  "easy-comfort-orthopedic": [orthopedicFoamImg],
  "grand-supreme-luxury": [orthopedicLatexImg, latexBedroomImg, latexBedroomImg2],
  "memory-foam-mattress": [orthopedicMemoryFoamImg],
  "memory-foam-pillow": [pillowImg1, pillowImg2, pillowImg3, pillowImg4, pillowImg5],
  "waterproof-mattress-protector": [protectorImg],
};

interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  type: string | null;
  price: number;
  original_price: number | null;
  description: string;
  warranty: string | null;
  sizes: string[];
  features: string[];
  benefits: string[];
  in_stock: boolean;
  rating: number | null;
  reviews_count: number | null;
  images: string[];
  youtube_url: string | null;
}

interface ProductSize {
  id: string;
  size_name: string;
  size_category: string | null;
  length_inches: number | null;
  width_inches: number | null;
  length_ft: number | null;
  width_ft: number | null;
  price: number;
  original_price: number | null;
  thickness_inches: number | null;
  thickness_price_modifier: number | null;
  in_stock: boolean;
}

interface CustomPricing {
  price_per_square_inch: number;
  thickness_base_price: number;
  thickness_multiplier: number;
  min_width_inches: number;
  max_width_inches: number;
  min_length_inches: number;
  max_length_inches: number;
}

const ProductDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [productSizes, setProductSizes] = useState<ProductSize[]>([]);
  const [customPricing, setCustomPricing] = useState<CustomPricing | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [selectedSizeRow, setSelectedSizeRow] = useState<ProductSize | null>(null);
  const [selectedThickness, setSelectedThickness] = useState<number | null>(null);
  const [isCustomSize, setIsCustomSize] = useState(false);
  const [customDimensions, setCustomDimensions] = useState<{ width: number; length: number; thickness: number } | null>(null);
  const [calculatedPrice, setCalculatedPrice] = useState<number>(0);
  const [calculatedOriginalPrice, setCalculatedOriginalPrice] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSimpleSize, setSelectedSimpleSize] = useState<string | null>(null);
  const [callbackDialogOpen, setCallbackDialogOpen] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [customQuoteOpen, setCustomQuoteOpen] = useState(false);
  
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (slug) {
      loadProduct();
    }
  }, [slug]);

  // Realtime: refresh gallery the moment admin updates this product
  useEffect(() => {
    if (!product?.id) return;
    const channel = supabase
      .channel(`product-${product.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "products", filter: `id=eq.${product.id}` },
        (payload) => {
          const next = payload.new as any;
          setProduct((prev) => (prev ? applyProductOverrides({ ...prev, ...next }) : prev));
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [product?.id]);


  const loadProduct = async () => {
    try {
      // Load product
      const { data: productData, error: productError } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .single();

      if (productError) throw productError;
      if (!productData) {
        setProduct(null);
        setLoading(false);
        return;
      }

      setProduct(applyProductOverrides(productData));

      // Meta Pixel: ViewContent
      fbqTrack("ViewContent", {
        content_ids: [productData.id],
        content_name: productData.name,
        content_category: productData.category,
        content_type: "product",
        value: Number(productData.price) || 0,
        currency: "INR",
      });

      // Load product sizes with thickness
      const { data: sizesData } = await supabase
        .from("product_sizes")
        .select("*")
        .eq("product_id", productData.id)
        .order("size_name");

      if (sizesData && sizesData.length > 0) {
        setProductSizes(sizesData);
      }
      // Always use main product price
      setCalculatedPrice(productData.price);
      setCalculatedOriginalPrice(productData.original_price);

      // Load custom size pricing
      const { data: customData } = await supabase
        .from("custom_size_pricing")
        .select("*")
        .eq("product_id", productData.id)
        .maybeSingle();

      if (customData) {
        setCustomPricing(customData);
      } else if (sizesData && sizesData.length > 0) {
        // Fallback: derive sensible custom pricing from existing variants so the
        // "Custom Size" option is always available for mattresses, even when no
        // admin-configured custom_size_pricing row exists.
        const derived = sizesData
          .filter((s: any) => s.length_inches && s.width_inches && s.price)
          .map((s: any) => Number(s.price) / (Number(s.length_inches) * Number(s.width_inches)));
        const avgPerSqIn = derived.length
          ? derived.reduce((a, b) => a + b, 0) / derived.length
          : Number(productData.price) / (72 * 36);
        const lengths = sizesData.map((s: any) => Number(s.length_inches) || 0).filter(Boolean);
        const widths = sizesData.map((s: any) => Number(s.width_inches) || 0).filter(Boolean);
        setCustomPricing({
          price_per_square_inch: Number(avgPerSqIn.toFixed(2)),
          thickness_base_price: 6,
          thickness_multiplier: 1.15,
          min_width_inches: widths.length ? Math.min(...widths) : 30,
          max_width_inches: widths.length ? Math.max(...widths, 84) : 84,
          min_length_inches: lengths.length ? Math.min(...lengths) : 60,
          max_length_inches: lengths.length ? Math.max(...lengths, 96) : 96,
        });
      }
    } catch (error) {
      console.error("Error loading product:", error);
      toast.error("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const handleSizeTableSelect = (sizeRow: ProductSize, thickness: number) => {
    setIsCustomSize(false);
    // Resolve the authoritative variant from productSizes (source of truth for chart pricing)
    const exact =
      productSizes.find(
        (r) =>
          (r.size_category || r.size_name) === (sizeRow.size_category || sizeRow.size_name) &&
          r.length_inches === sizeRow.length_inches &&
          r.width_inches === sizeRow.width_inches &&
          r.thickness_inches === thickness
      ) ||
      productSizes.find((r) => r.id === sizeRow.id) ||
      sizeRow;

    setSelectedSizeRow(exact);
    setSelectedThickness(thickness);

    // Dynamically update price, old price, discount from chart pricing
    if (exact?.price != null) {
      setCalculatedPrice(Number(exact.price));
      setCalculatedOriginalPrice(
        exact.original_price != null ? Number(exact.original_price) : null
      );
    } else if (product) {
      setCalculatedPrice(product.price);
      setCalculatedOriginalPrice(product.original_price ?? null);
    }
  };

  const handleCustomPriceCalculated = (price: number, dimensions: { width: number; length: number; thickness: number }) => {
    setCalculatedPrice(price);
    setCustomDimensions(dimensions);
  };

  const handleAddToCart = async () => {
    if (!product) return;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      toast.error("Please login to add items to cart");
      navigate(`/auth?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }

    const isMattress = productSizes.length > 0;
    const hasSimpleSizes = !isMattress && product.sizes && product.sizes.length > 0;
    
    if (isMattress && !isCustomSize && !selectedSizeRow) {
      toast.error("Please select a size");
      return;
    }

    if (hasSimpleSizes && !selectedSimpleSize) {
      toast.error("Please select a size");
      return;
    }

    if (isCustomSize && !customDimensions) {
      toast.error("Please configure custom size");
      return;
    }

    const sizeInfo = isMattress
      ? (isCustomSize 
        ? `Custom ${customDimensions?.width}×${customDimensions?.length}×${customDimensions?.thickness}"`
        : `${selectedSizeRow?.size_category || selectedSizeRow?.size_name} - ${selectedSizeRow?.length_inches}"×${selectedSizeRow?.width_inches}" - ${selectedThickness}" thick`)
      : (hasSimpleSizes ? selectedSimpleSize! : "Standard");

    setAddingToCart(true);
    await addToCart(
      product.id,
      sizeInfo,
      quantity,
      Number(calculatedPrice) || Number(product.price) || 0,
      calculatedOriginalPrice != null
        ? Number(calculatedOriginalPrice)
        : product.original_price ?? null,
    );
    setAddingToCart(false);
    // Meta Pixel: AddToCart
    fbqTrack("AddToCart", {
      content_ids: [product.id],
      content_name: product.name,
      content_category: product.category,
      content_type: "product",
      value: Number(calculatedPrice) * quantity,
      currency: "INR",
      contents: [{ id: product.id, quantity, item_price: Number(calculatedPrice) }],
    });
    toast.success("Added to cart!");
    navigate("/cart");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  // Get unique size categories for specs
  const uniqueSizeCategories = [...new Set(productSizes.map(s => s.size_category || s.size_name))];

  return (
    <>
      <SEO
        title={`${product.name} - Restara Mattress | Buy Online`}
        description={product.description}
        image={product.images[0] || "/assets/restara-logo.png"}
        type="product"
        productSchema={{
          name: product.name,
          price: calculatedPrice || product.price,
          currency: "INR",
          availability: product.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          rating: product.rating || undefined,
          reviewCount: product.reviews_count || 0,
          brand: "Restara",
          sku: product.id,
        }}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Products", url: "/products" },
          { name: product.name, url: `/product/${product.slug}` },
        ]}
      />
      <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 pt-4">
          <BackButton />
        </div>
        {/* Breadcrumb */}
        <div className="bg-accent py-4">
          <div className="container mx-auto px-4">
            <nav className="text-sm text-muted-foreground">
              <Link to="/" className="hover:text-foreground">Home</Link>
              <span className="mx-2">/</span>
              <Link to="/products" className="hover:text-foreground">Products</Link>
              <span className="mx-2">/</span>
              <span className="text-foreground">{product.name}</span>
            </nav>
          </div>
        </div>

        {/* Product Details */}
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Product Image Gallery */}
            <div className="space-y-4">
              {(() => {
                const dbImages = (product.images || [])
                  .map((img) => resolveProductImageReference(img) || img)
                  .filter(Boolean) as string[];
                const localImages = localGalleryImages[product.slug] || [];
                // Admin-uploaded images are the source of truth. Only fall
                // back to curated local images when the admin has not
                // uploaded any. This preserves the exact order configured
                // in the admin panel (main image first, then gallery).
                const galleryImages =
                  dbImages.length > 0
                    ? dbImages
                    : localImages.length > 0
                    ? localImages
                    : ["/placeholder.svg"];
                return (
                  <ProductImageGallery
                    images={galleryImages}
                    youtubeUrl={product.youtube_url}
                    productName={product.name}
                  />
                );
              })()}
              <div className="flex gap-4">
                <Badge className="bg-primary">
                  <Award className="h-4 w-4 mr-1" />
                  {product.warranty || "10 Years"} Warranty
                </Badge>
                <Badge variant="secondary">
                  <Star className="h-4 w-4 mr-1 fill-yellow-400 text-yellow-400" />
                  {product.rating || 4.5} ({product.reviews_count || 0} reviews)
                </Badge>
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge>{product.category}</Badge>
                  {product.type && <Badge variant="outline">{product.type}</Badge>}
                  {product.in_stock ? (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">In Stock</Badge>
                  ) : (
                    <Badge variant="destructive">Out of Stock</Badge>
                  )}
                </div>
                <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
                <p className="text-muted-foreground mb-6">{product.description}</p>
              </div>

              {/* Simple Size Selector - for non-mattress products */}
              {productSizes.length === 0 && product.sizes && product.sizes.length > 0 && (
                <div>
                  <h3 className="text-base font-semibold mb-3">Select Size</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSimpleSize(size)}
                        className={`px-5 py-2.5 rounded-full border text-sm font-medium transition-all ${
                          selectedSimpleSize === size
                            ? "bg-orange-500 text-white border-orange-500"
                            : "bg-white text-gray-700 border-gray-300 hover:border-orange-300"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Table - Only for mattresses */}
              {productSizes.length > 0 && (
                <ProductVariantSelector
                  sizes={productSizes}
                  onSelect={(row, t) => {
                    setIsCustomSize(false);
                    handleSizeTableSelect(row as unknown as ProductSize, t);
                  }}
                  selectedId={selectedSizeRow?.id || null}
                  selectedThickness={selectedThickness}
                  customEnabled={!!customPricing}
                  isCustom={isCustomSize}
                  onCustomSelect={() => {
                    setCustomQuoteOpen(true);
                  }}
                />
              )}

              {/* Custom Size Quote Dialog */}
              {product && (
                <CustomSizeQuoteDialog
                  open={customQuoteOpen}
                  onOpenChange={setCustomQuoteOpen}
                  productName={product.name}
                />
              )}

              {/* Quantity */}
              <div>
                <h3 className="font-semibold mb-3">Quantity</h3>
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="rounded-full"
                  >
                    -
                  </Button>
                  <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                    className="rounded-full"
                  >
                    +
                  </Button>
                </div>
              </div>

              {/* Pricing */}
              <div className="border-t border-gray-200 pt-6">
                <div className="mb-2">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-xs text-muted-foreground uppercase tracking-wide">Price</span>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-4xl font-bold text-foreground">₹{calculatedPrice.toLocaleString()}</span>
                    {calculatedOriginalPrice && calculatedPrice < calculatedOriginalPrice && (
                      <>
                        <span className="text-xl text-muted-foreground line-through">
                          ₹{calculatedOriginalPrice.toLocaleString()}
                        </span>
                        <Badge variant="destructive" className="bg-red-500 text-white px-2 py-1">
                          {Math.round(((calculatedOriginalPrice - calculatedPrice) / calculatedOriginalPrice) * 100)}% OFF
                        </Badge>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Inclusive of all taxes</p>
                </div>

                {/* Add to Cart Button */}
                <Button
                  size="lg"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-full py-6 text-lg font-semibold shadow-lg shadow-orange-500/30 transition-all hover:shadow-xl hover:shadow-orange-500/40"
                  onClick={handleAddToCart}
                  disabled={!product.in_stock || addingToCart}
                >
                  {addingToCart ? (
                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> ADDING...</>
                  ) : (
                    <><ShoppingCart className="mr-2 h-5 w-5" /> ADD TO CART</>
                  )}
                </Button>
              </div>

              {/* Need Help */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <HelpCircle className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-blue-900 mb-1">Need Help?</h4>
                    <p className="text-sm text-blue-800 mb-3">Our experts are here to assist you!</p>
                    <Button asChild size="sm" variant="outline" className="border-blue-600 text-blue-900 hover:bg-blue-100">
                      <a href="tel:+919902892713">
                        <Phone className="mr-1 h-4 w-4" />
                        Call Now
                      </a>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Features Icons */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t">
                <div className="text-center">
                  <div className="bg-primary/10 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                    <Truck className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-xs font-medium">Free Delivery</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary/10 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-xs font-medium">{product.warranty || "10 Years"}</p>
                </div>
                <div className="text-center">
                  <div className="bg-primary/10 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                    <Award className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-xs font-medium">Made in India</p>
                </div>
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="mt-16">
            <Tabs defaultValue="features" className="w-full">
              <TabsList className="grid w-full grid-cols-3 lg:w-[600px]">
                <TabsTrigger value="features">Features</TabsTrigger>
                <TabsTrigger value="benefits">Benefits</TabsTrigger>
                <TabsTrigger value="specs">Specifications</TabsTrigger>
              </TabsList>
              <TabsContent value="features" className="mt-8">
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="text-2xl font-bold mb-6">Key Features</h3>
                    <div className="grid gap-4">
                      {product.features.map((feature, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <Check className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                          <p className="text-lg">{feature}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="benefits" className="mt-8">
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="text-2xl font-bold mb-6">Benefits</h3>
                    <div className="grid gap-4">
                      {product.benefits.map((benefit, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <Check className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                          <p className="text-lg">{benefit}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="specs" className="mt-8">
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="text-2xl font-bold mb-6">Specifications</h3>
                    <div className="grid gap-4">
                      <div className="flex py-3 border-b">
                        <span className="font-semibold w-48">Category:</span>
                        <span>{product.category}</span>
                      </div>
                      {product.type && (
                        <div className="flex py-3 border-b">
                          <span className="font-semibold w-48">Type:</span>
                          <span>{product.type}</span>
                        </div>
                      )}
                      <div className="flex py-3 border-b">
                        <span className="font-semibold w-48">Available Sizes:</span>
                        <span>{uniqueSizeCategories.join(", ")}</span>
                      </div>
                      <div className="flex py-3 border-b">
                        <span className="font-semibold w-48">Warranty:</span>
                        <span>{product.warranty || "10 Years"}</span>
                      </div>
                      <div className="flex py-3 border-b">
                        <span className="font-semibold w-48">Rating:</span>
                        <span>{product.rating || 4.5} / 5.0 ({product.reviews_count || 0} reviews)</span>
                      </div>
                      <div className="flex py-3">
                        <span className="font-semibold w-48">Manufacturing:</span>
                        <span>Restara Factory, Bengaluru, India 🇮🇳</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
      <Footer />

      <CallbackRequestDialog
        open={callbackDialogOpen}
        onOpenChange={setCallbackDialogOpen}
        productId={product.id}
        productName={product.name}
      />
    </div>
    </>
  );
};

export default ProductDetail;