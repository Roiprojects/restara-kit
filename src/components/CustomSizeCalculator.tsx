import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Ruler, Calculator } from "lucide-react";

interface CustomSizeCalculatorProps {
  productId: string;
  pricePerSquareInch: number;
  thicknessBasePrice: number;
  thicknessMultiplier: number;
  minWidth: number;
  maxWidth: number;
  minLength: number;
  maxLength: number;
  onPriceCalculated: (price: number, dimensions: { width: number; length: number; thickness: number }) => void;
}

const CustomSizeCalculator = ({
  productId,
  pricePerSquareInch,
  thicknessBasePrice,
  thicknessMultiplier,
  minWidth,
  maxWidth,
  minLength,
  maxLength,
  onPriceCalculated,
}: CustomSizeCalculatorProps) => {
  const [width, setWidth] = useState<number>(minWidth);
  const [length, setLength] = useState<number>(minLength);
  const [thickness, setThickness] = useState<number>(6);
  const [calculatedPrice, setCalculatedPrice] = useState<number>(0);

  useEffect(() => {
    calculatePrice();
  }, [width, length, thickness]);

  const calculatePrice = () => {
    // Base price: width × length × price per sq inch
    const basePrice = width * length * pricePerSquareInch;
    
    // Thickness price: base + (thickness × multiplier)
    const thicknessPrice = thicknessBasePrice + (thickness * thicknessMultiplier);
    
    // Total price
    const totalPrice = basePrice + thicknessPrice;
    
    setCalculatedPrice(Math.round(totalPrice));
    onPriceCalculated(Math.round(totalPrice), { width, length, thickness });
  };

  const handleWidthChange = (value: string) => {
    const num = parseInt(value) || minWidth;
    setWidth(Math.min(Math.max(num, minWidth), maxWidth));
  };

  const handleLengthChange = (value: string) => {
    const num = parseInt(value) || minLength;
    setLength(Math.min(Math.max(num, minLength), maxLength));
  };

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Ruler className="h-5 w-5 text-primary" />
          Custom Size Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="width">Width (inches) *</Label>
            <Input
              id="width"
              type="number"
              min={minWidth}
              max={maxWidth}
              value={width}
              onChange={(e) => handleWidthChange(e.target.value)}
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Min: {minWidth}" | Max: {maxWidth}"
            </p>
          </div>
          <div>
            <Label htmlFor="length">Length (inches) *</Label>
            <Input
              id="length"
              type="number"
              min={minLength}
              max={maxLength}
              value={length}
              onChange={(e) => handleLengthChange(e.target.value)}
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Min: {minLength}" | Max: {maxLength}"
            </p>
          </div>
        </div>

        <div>
          <Label>Thickness *</Label>
          <RadioGroup value={thickness.toString()} onValueChange={(value) => setThickness(parseInt(value))} className="grid grid-cols-4 gap-2 mt-2">
            {[4, 6, 8, 10].map((t) => (
              <div key={t} className="flex items-center">
                <RadioGroupItem value={t.toString()} id={`thickness-${t}`} className="peer sr-only" />
                <Label
                  htmlFor={`thickness-${t}`}
                  className="flex items-center justify-center rounded-md border-2 border-muted bg-popover p-2 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground cursor-pointer w-full"
                >
                  {t}"
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="bg-muted p-4 rounded-lg space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Calculator className="h-4 w-4 text-primary" />
            <span>Price Breakdown</span>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Area ({width}" × {length}"):</span>
              <span>{(width * length).toLocaleString()} sq in</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Base Price (₹{pricePerSquareInch}/sq in):</span>
              <span>₹{Math.round(width * length * pricePerSquareInch).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Thickness ({thickness}"):</span>
              <span>₹{Math.round(thicknessBasePrice + thickness * thicknessMultiplier).toLocaleString()}</span>
            </div>
            <div className="border-t pt-2 mt-2 flex justify-between font-bold text-lg">
              <span>Total Price:</span>
              <span className="text-primary">₹{calculatedPrice.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          * Custom sizes are made to order. Delivery time: 7-10 business days.
        </p>
      </CardContent>
    </Card>
  );
};

export default CustomSizeCalculator;