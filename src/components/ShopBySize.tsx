import { useState } from "react";
import { cn } from "@/lib/utils";

const sizeData = {
  SINGLE: [
    { length: 72, width: 30, lengthFt: 6, widthFt: 2.5, price6: 6000, price8: 6692, price10: 7615 },
    { length: 72, width: 36, lengthFt: 6, widthFt: 3, price6: 7200, price8: 8031, price10: 9138 },
    { length: 75, width: 30, lengthFt: 6.25, widthFt: 2.5, price6: 6250, price8: 6971, price10: 7933 },
    { length: 75, width: 36, lengthFt: 6.25, widthFt: 3, price6: 7500, price8: 8365, price10: 9519 },
    { length: 78, width: 30, lengthFt: 6.5, widthFt: 2.5, price6: 6500, price8: 7250, price10: 8250 },
    { length: 78, width: 36, lengthFt: 6.5, widthFt: 3, price6: 7800, price8: 8700, price10: 9900 },
    { length: 84, width: 30, lengthFt: 7, widthFt: 2.5, price6: 7000, price8: 7808, price10: 8885 },
    { length: 84, width: 36, lengthFt: 7, widthFt: 3, price6: 8400, price8: 9369, price10: 10662 },
  ],
  DOUBLE: [
    { length: 72, width: 48, lengthFt: 6, widthFt: 4, price6: 9600, price8: 10708, price10: 12185 },
    { length: 75, width: 48, lengthFt: 6.25, widthFt: 4, price6: 10000, price8: 11154, price10: 12692 },
    { length: 78, width: 48, lengthFt: 6.5, widthFt: 4, price6: 10400, price8: 11600, price10: 13200 },
    { length: 84, width: 48, lengthFt: 7, widthFt: 4, price6: 11200, price8: 12492, price10: 14215 },
  ],
  QUEEN: [
    { length: 72, width: 60, lengthFt: 6, widthFt: 5, price6: 12000, price8: 13385, price10: 15231 },
    { length: 75, width: 60, lengthFt: 6.25, widthFt: 5, price6: 12500, price8: 13942, price10: 15865 },
    { length: 75, width: 66, lengthFt: 6.25, widthFt: 5.5, price6: 13750, price8: 15337, price10: 17452 },
    { length: 78, width: 60, lengthFt: 6.5, widthFt: 5, price6: 13000, price8: 14500, price10: 16500 },
    { length: 78, width: 66, lengthFt: 6.5, widthFt: 5.5, price6: 14300, price8: 15950, price10: 18150 },
    { length: 84, width: 60, lengthFt: 7, widthFt: 5, price6: 14000, price8: 15615, price10: 17769 },
  ],
  KING: [
    { length: 72, width: 72, lengthFt: 6, widthFt: 6, price6: 14400, price8: 16062, price10: 18277 },
    { length: 75, width: 72, lengthFt: 6.25, widthFt: 6, price6: 15000, price8: 16731, price10: 19038 },
    { length: 78, width: 72, lengthFt: 6.5, widthFt: 6, price6: 15600, price8: 17400, price10: 19800 },
    { length: 84, width: 72, lengthFt: 7, widthFt: 6, price6: 16800, price8: 18738, price10: 21323 },
  ],
};

type Category = keyof typeof sizeData;

const ShopBySize = () => {
  const [expandedCat, setExpandedCat] = useState<Category | null>(null);

  const categories: Category[] = ["SINGLE", "DOUBLE", "QUEEN", "KING"];

  return (
    <section className="container mx-auto px-4 py-16 bg-background">
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-bold mb-2 text-foreground">Size Chart</h2>
        <p className="text-muted-foreground">
          Select the perfect size for your mattress
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-3">
        {categories.map((cat) => {
          const rows = sizeData[cat];
          const isExpanded = expandedCat === cat;

          return (
            <div key={cat} className="border border-border rounded-lg overflow-hidden">
              {/* Category Header */}
              <button
                onClick={() => setExpandedCat(isExpanded ? null : cat)}
                className={cn(
                  "w-full flex items-center justify-between px-5 py-3 text-left font-semibold text-sm transition-colors",
                  "bg-[#c9a96e]/30 hover:bg-[#c9a96e]/50"
                )}
              >
                <span className="uppercase tracking-widest text-foreground">{cat}</span>
                <svg
                  className={cn("w-4 h-4 transition-transform text-foreground", isExpanded && "rotate-180")}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isExpanded && (
                <div className="w-full">
                  <table className="w-full table-fixed text-[11px] sm:text-sm">
                    <thead>
                      <tr className="border-b bg-muted/40">
                        <th className="w-1/4 px-1 sm:px-3 py-2 sm:py-3 text-center font-semibold text-muted-foreground tracking-tight whitespace-nowrap">Length</th>
                        <th className="w-1/4 px-1 sm:px-3 py-2 sm:py-3 text-center font-semibold text-muted-foreground tracking-tight whitespace-nowrap">Width</th>
                        <th className="w-1/4 px-1 sm:px-3 py-2 sm:py-3 text-center font-semibold text-muted-foreground tracking-tight whitespace-nowrap">L (FT)</th>
                        <th className="w-1/4 px-1 sm:px-3 py-2 sm:py-3 text-center font-semibold text-muted-foreground tracking-tight whitespace-nowrap">W (FT)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, idx) => (
                        <tr
                          key={idx}
                          className="border-b last:border-b-0 hover:bg-muted/20 transition-colors"
                        >
                          <td className="px-1 sm:px-3 py-2 sm:py-3 text-center font-medium text-foreground whitespace-nowrap">{row.length}"</td>
                          <td className="px-1 sm:px-3 py-2 sm:py-3 text-center font-medium text-foreground whitespace-nowrap">{row.width}"</td>
                          <td className="px-1 sm:px-3 py-2 sm:py-3 text-center text-muted-foreground whitespace-nowrap">{row.lengthFt}</td>
                          <td className="px-1 sm:px-3 py-2 sm:py-3 text-center text-muted-foreground whitespace-nowrap">{row.widthFt}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ShopBySize;
