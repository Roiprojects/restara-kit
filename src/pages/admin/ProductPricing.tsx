import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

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
  thickness_price_modifier: number;
  in_stock: boolean;
}

interface CustomPricing {
  id: string;
  price_per_square_inch: number;
  thickness_base_price: number;
  thickness_multiplier: number;
  min_width_inches: number;
  max_width_inches: number;
  min_length_inches: number;
  max_length_inches: number;
  min_thickness_inches: number;
  max_thickness_inches: number;
}

export default function ProductPricing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [productName, setProductName] = useState("");
  const [sizes, setSizes] = useState<ProductSize[]>([]);
  const [customPricing, setCustomPricing] = useState<CustomPricing | null>(null);
  const [hasCustomPricing, setHasCustomPricing] = useState(false);

  useEffect(() => {
    loadProductData();
  }, [id]);

  const loadProductData = async () => {
    try {
      setLoading(true);

      // Load product name
      const { data: product } = await supabase
        .from("products")
        .select("name")
        .eq("id", id)
        .single();

      if (product) {
        setProductName(product.name);
      }

      // Load sizes
      const { data: sizesData } = await supabase
        .from("product_sizes")
        .select("*")
        .eq("product_id", id)
        .order("size_name");

      if (sizesData) {
        setSizes(sizesData);
      }

      // Load custom pricing
      const { data: customData } = await supabase
        .from("custom_size_pricing")
        .select("*")
        .eq("product_id", id)
        .single();

      if (customData) {
        setCustomPricing(customData);
        setHasCustomPricing(true);
      }
    } catch (error) {
      console.error("Error loading product data:", error);
      toast({
        title: "Error",
        description: "Failed to load product pricing data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addNewSize = () => {
    setSizes([
      ...sizes,
      {
        id: `new-${Date.now()}`,
        size_name: "",
        size_category: null,
        length_inches: null,
        width_inches: null,
        length_ft: null,
        width_ft: null,
        price: 0,
        original_price: null,
        thickness_inches: null,
        thickness_price_modifier: 0,
        in_stock: true,
      },
    ]);
  };

  const updateSize = (index: number, field: keyof ProductSize, value: any) => {
    const newSizes = [...sizes];
    newSizes[index] = { ...newSizes[index], [field]: value };
    setSizes(newSizes);
  };

  const deleteSize = async (index: number) => {
    const size = sizes[index];
    if (!size.id.startsWith("new-")) {
      await supabase.from("product_sizes").delete().eq("id", size.id);
    }
    setSizes(sizes.filter((_, i) => i !== index));
  };

  const saveSizes = async () => {
    try {
      for (const size of sizes) {
        if (size.id.startsWith("new-")) {
          // Insert new size
          const { id: _tempId, ...sizeData } = size;
          await supabase.from("product_sizes").insert({
            ...sizeData,
            product_id: id,
          });
        } else {
          // Update existing size
          const { id: sizeId, ...sizeData } = size;
          await supabase
            .from("product_sizes")
            .update(sizeData)
            .eq("id", sizeId);
        }
      }

      toast({
        title: "Success",
        description: "Sizes saved successfully",
      });

      loadProductData();
    } catch (error) {
      console.error("Error saving sizes:", error);
      toast({
        title: "Error",
        description: "Failed to save sizes",
        variant: "destructive",
      });
    }
  };

  const saveCustomPricing = async () => {
    try {
      if (!customPricing) return;

      if (hasCustomPricing && customPricing.id) {
        // Update existing
        await supabase
          .from("custom_size_pricing")
          .update(customPricing)
          .eq("id", customPricing.id);
      } else {
        // Insert new
        const { id: _, ...pricingData } = customPricing;
        await supabase.from("custom_size_pricing").insert({
          ...pricingData,
          product_id: id,
        });
      }

      toast({
        title: "Success",
        description: "Custom pricing saved successfully",
      });

      loadProductData();
    } catch (error) {
      console.error("Error saving custom pricing:", error);
      toast({
        title: "Error",
        description: "Failed to save custom pricing",
        variant: "destructive",
      });
    }
  };

  const toggleCustomPricing = (checked: boolean) => {
    setHasCustomPricing(checked);
    if (checked && !customPricing) {
      setCustomPricing({
        id: `new-${Date.now()}`,
        price_per_square_inch: 2,
        thickness_base_price: 500,
        thickness_multiplier: 100,
        min_width_inches: 30,
        max_width_inches: 80,
        min_length_inches: 60,
        max_length_inches: 96,
        min_thickness_inches: 4,
        max_thickness_inches: 10,
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate("/admin/products")}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Products
        </Button>
        <h1 className="text-3xl font-bold">Pricing Management</h1>
        <p className="text-muted-foreground">{productName}</p>
      </div>

      {/* Standard Sizes */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Standard Sizes</CardTitle>
            <div className="flex gap-2">
              <Button onClick={addNewSize} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Size
              </Button>
              <Button onClick={saveSizes} size="sm">
                <Save className="w-4 h-4 mr-2" />
                Save All
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sizes.map((size, index) => (
              <div
                key={size.id}
                className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-3 p-4 border rounded-lg"
              >
                <div>
                  <Label className="text-xs">Category</Label>
                  <Input
                    value={size.size_category || ""}
                    onChange={(e) =>
                      updateSize(index, "size_category", e.target.value || null)
                    }
                    placeholder="e.g., Single"
                  />
                </div>
                <div>
                  <Label className="text-xs">Length (in)</Label>
                  <Input
                    type="number"
                    value={size.length_inches ?? ""}
                    onChange={(e) =>
                      updateSize(index, "length_inches", e.target.value ? parseFloat(e.target.value) : null)
                    }
                    placeholder="72"
                  />
                </div>
                <div>
                  <Label className="text-xs">Width (in)</Label>
                  <Input
                    type="number"
                    value={size.width_inches ?? ""}
                    onChange={(e) =>
                      updateSize(index, "width_inches", e.target.value ? parseFloat(e.target.value) : null)
                    }
                    placeholder="30"
                  />
                </div>
                <div>
                  <Label className="text-xs">Length (ft)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={size.length_ft ?? ""}
                    onChange={(e) =>
                      updateSize(index, "length_ft", e.target.value ? parseFloat(e.target.value) : null)
                    }
                    placeholder="6"
                  />
                </div>
                <div>
                  <Label className="text-xs">Width (ft)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={size.width_ft ?? ""}
                    onChange={(e) =>
                      updateSize(index, "width_ft", e.target.value ? parseFloat(e.target.value) : null)
                    }
                    placeholder="2.5"
                  />
                </div>
                <div>
                  <Label className="text-xs">Thickness (in)</Label>
                  <Input
                    type="number"
                    value={size.thickness_inches ?? ""}
                    onChange={(e) =>
                      updateSize(
                        index,
                        "thickness_inches",
                        e.target.value ? parseInt(e.target.value) : null
                      )
                    }
                    placeholder="6"
                  />
                </div>
                <div>
                  <Label className="text-xs">Price (₹)</Label>
                  <Input
                    type="number"
                    value={size.price}
                    onChange={(e) =>
                      updateSize(index, "price", parseFloat(e.target.value))
                    }
                  />
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`in-stock-${index}`}
                      checked={size.in_stock}
                      onCheckedChange={(checked) =>
                        updateSize(index, "in_stock", checked)
                      }
                    />
                    <Label htmlFor={`in-stock-${index}`} className="text-xs">In Stock</Label>
                  </div>
                </div>
                <div className="flex items-end">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteSize(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            {sizes.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No sizes added yet. Click "Add Size" to get started.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Custom Size Pricing */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <CardTitle>Custom Size Pricing</CardTitle>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enable-custom"
                  checked={hasCustomPricing}
                  onCheckedChange={toggleCustomPricing}
                />
                <Label htmlFor="enable-custom">Enable custom sizing</Label>
              </div>
            </div>
            {hasCustomPricing && (
              <Button onClick={saveCustomPricing} size="sm">
                <Save className="w-4 h-4 mr-2" />
                Save Custom Pricing
              </Button>
            )}
          </div>
        </CardHeader>
        {hasCustomPricing && customPricing && (
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <Label>Price per Square Inch (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={customPricing.price_per_square_inch}
                  onChange={(e) =>
                    setCustomPricing({
                      ...customPricing,
                      price_per_square_inch: parseFloat(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <Label>Thickness Base Price (₹)</Label>
                <Input
                  type="number"
                  value={customPricing.thickness_base_price}
                  onChange={(e) =>
                    setCustomPricing({
                      ...customPricing,
                      thickness_base_price: parseFloat(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <Label>Thickness Multiplier (₹/inch)</Label>
                <Input
                  type="number"
                  value={customPricing.thickness_multiplier}
                  onChange={(e) =>
                    setCustomPricing({
                      ...customPricing,
                      thickness_multiplier: parseFloat(e.target.value),
                    })
                  }
                />
              </div>

              <div>
                <Label>Min Width (inches)</Label>
                <Input
                  type="number"
                  value={customPricing.min_width_inches}
                  onChange={(e) =>
                    setCustomPricing({
                      ...customPricing,
                      min_width_inches: parseInt(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <Label>Max Width (inches)</Label>
                <Input
                  type="number"
                  value={customPricing.max_width_inches}
                  onChange={(e) =>
                    setCustomPricing({
                      ...customPricing,
                      max_width_inches: parseInt(e.target.value),
                    })
                  }
                />
              </div>

              <div>
                <Label>Min Length (inches)</Label>
                <Input
                  type="number"
                  value={customPricing.min_length_inches}
                  onChange={(e) =>
                    setCustomPricing({
                      ...customPricing,
                      min_length_inches: parseInt(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <Label>Max Length (inches)</Label>
                <Input
                  type="number"
                  value={customPricing.max_length_inches}
                  onChange={(e) =>
                    setCustomPricing({
                      ...customPricing,
                      max_length_inches: parseInt(e.target.value),
                    })
                  }
                />
              </div>

              <div>
                <Label>Min Thickness (inches)</Label>
                <Input
                  type="number"
                  value={customPricing.min_thickness_inches}
                  onChange={(e) =>
                    setCustomPricing({
                      ...customPricing,
                      min_thickness_inches: parseInt(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <Label>Max Thickness (inches)</Label>
                <Input
                  type="number"
                  value={customPricing.max_thickness_inches}
                  onChange={(e) =>
                    setCustomPricing({
                      ...customPricing,
                      max_thickness_inches: parseInt(e.target.value),
                    })
                  }
                />
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
