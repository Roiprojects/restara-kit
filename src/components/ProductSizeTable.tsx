import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";

interface SizeRow {
  id: string;
  size_name: string;
  size_category: string | null;
  length_inches: number | null;
  width_inches: number | null;
  length_ft: number | null;
  width_ft: number | null;
  thickness_inches: number | null;
  in_stock: boolean;
  price?: number | null;
  original_price?: number | null;
}

interface ProductSizeTableProps {
  sizes: SizeRow[];
  onSelect: (sizeRow: SizeRow, thickness: number) => void;
  selectedId: string | null;
  selectedThickness: number | null;
}

const CATEGORY_ORDER = ["Single", "Double", "Queen", "King", "Super King"];

export default function ProductSizeTable({ sizes, onSelect, selectedId, selectedThickness }: ProductSizeTableProps) {
  // Group sizes by category, then by unique dimension combos
  const grouped = useMemo(() => {
    const cats: Record<string, SizeRow[]> = {};
    for (const s of sizes) {
      const cat = s.size_category || s.size_name || "Other";
      if (!cats[cat]) cats[cat] = [];
      cats[cat].push(s);
    }
    return cats;
  }, [sizes]);

  // Get unique dimension rows per category (unique by L+W)
  const getDimensionRows = (rows: SizeRow[]) => {
    const seen = new Map<string, SizeRow>();
    for (const r of rows) {
      const key = `${r.length_inches}-${r.width_inches}`;
      if (!seen.has(key)) seen.set(key, r);
    }
    return Array.from(seen.values());
  };

  // Get available thicknesses for a category
  const getThicknesses = (rows: SizeRow[]): number[] => {
    const set = new Set<number>();
    for (const r of rows) {
      if (r.thickness_inches) set.add(r.thickness_inches);
    }
    return Array.from(set).sort((a, b) => a - b);
  };

  const orderedCategories = CATEGORY_ORDER.filter(c => grouped[c]);
  // Add any categories not in the standard order
  Object.keys(grouped).forEach(c => {
    if (!orderedCategories.includes(c)) orderedCategories.push(c);
  });

  // Track which category is expanded (all expanded by default on desktop)
  const [expandedCat, setExpandedCat] = useState<string | null>(orderedCategories[0] || null);

  if (sizes.length === 0) return null;

  return (
    <div className="space-y-4">
      <h3 className="text-base font-semibold">Select Size & Thickness</h3>
      
      {orderedCategories.map(cat => {
        const rows = grouped[cat];
        const dimRows = getDimensionRows(rows);
        const thicknesses = getThicknesses(rows);
        const isExpanded = expandedCat === cat;

        return (
          <div key={cat} className="border border-gray-200 rounded-lg overflow-hidden">
            {/* Category Header */}
            <button
              onClick={() => setExpandedCat(isExpanded ? null : cat)}
              className={cn(
                "w-full flex items-center justify-between px-4 py-3 text-left font-semibold text-sm transition-colors",
                "bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/80"
              )}
            >
              <span className="uppercase tracking-wide">{cat}</span>
              <svg
                className={cn("w-4 h-4 transition-transform", isExpanded && "rotate-180")}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isExpanded && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/40">
                      <th className="px-3 py-2 text-left font-medium text-muted-foreground w-8"></th>
                      <th className="px-3 py-2 text-center font-medium text-muted-foreground">Length</th>
                      <th className="px-3 py-2 text-center font-medium text-muted-foreground">Width</th>
                      <th className="px-3 py-2 text-center font-medium text-muted-foreground">L (ft)</th>
                      <th className="px-3 py-2 text-center font-medium text-muted-foreground">W (ft)</th>
                      {thicknesses.length > 0 && (
                        <th className="px-3 py-2 text-center font-medium text-muted-foreground">Thickness</th>
                      )}
                      <th className="px-3 py-2 text-center font-medium text-muted-foreground">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dimRows.map((row) => {
                      const isRowSelected = selectedId === row.id || 
                        (selectedId && sizes.find(s => s.id === selectedId)?.length_inches === row.length_inches && 
                         sizes.find(s => s.id === selectedId)?.width_inches === row.width_inches &&
                         sizes.find(s => s.id === selectedId)?.size_category === row.size_category);

                      // Resolve the variant matching this row + currently-selected thickness for price display
                      const activeThickness = selectedThickness && thicknesses.includes(selectedThickness)
                        ? selectedThickness
                        : thicknesses[0] || row.thickness_inches || 0;
                      const priceRow = rows.find(
                        r => r.length_inches === row.length_inches &&
                             r.width_inches === row.width_inches &&
                             r.thickness_inches === activeThickness
                      ) || row;
                      const displayPrice = priceRow.price != null ? Number(priceRow.price) : null;
                      const displayOriginal = priceRow.original_price != null ? Number(priceRow.original_price) : null;

                      return (
                        <tr
                          key={row.id}
                          className={cn(
                            "border-b last:border-b-0 cursor-pointer transition-colors",
                            isRowSelected
                              ? "bg-orange-50"
                              : "hover:bg-muted/20"
                          )}
                          onClick={() => {
                            // If thicknesses available, select with first thickness or current
                            const t = selectedThickness && thicknesses.includes(selectedThickness) 
                              ? selectedThickness 
                              : thicknesses[0] || 0;
                            // Find the exact size row matching dims + thickness
                            const exactRow = rows.find(
                              r => r.length_inches === row.length_inches && 
                                   r.width_inches === row.width_inches && 
                                   r.thickness_inches === t
                            ) || row;
                            onSelect(exactRow, t);
                          }}
                        >
                          <td className="px-3 py-3 text-center">
                            <div className={cn(
                              "w-4 h-4 rounded-full border-2 mx-auto flex items-center justify-center",
                              isRowSelected ? "border-orange-500" : "border-gray-300"
                            )}>
                              {isRowSelected && <div className="w-2 h-2 rounded-full bg-orange-500" />}
                            </div>
                          </td>
                          <td className="px-3 py-3 text-center font-medium">{row.length_inches ?? "–"}"</td>
                          <td className="px-3 py-3 text-center font-medium">{row.width_inches ?? "–"}"</td>
                          <td className="px-3 py-3 text-center text-muted-foreground">{row.length_ft ?? "–"}</td>
                          <td className="px-3 py-3 text-center text-muted-foreground">{row.width_ft ?? "–"}</td>
                          {thicknesses.length > 0 && (
                            <td className="px-3 py-3">
                              <div className="flex gap-1.5 justify-center flex-wrap">
                                {thicknesses.map(t => {
                                  const isThisSelected = isRowSelected && selectedThickness === t;
                                  return (
                                    <button
                                      key={t}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const exactRow = rows.find(
                                          r => r.length_inches === row.length_inches && 
                                               r.width_inches === row.width_inches && 
                                               r.thickness_inches === t
                                        ) || row;
                                        onSelect(exactRow, t);
                                      }}
                                      className={cn(
                                        "px-2.5 py-1 rounded text-xs font-medium border transition-all",
                                        isThisSelected
                                          ? "bg-orange-500 text-white border-orange-500"
                                          : "bg-white text-gray-700 border-gray-300 hover:border-orange-300"
                                      )}
                                    >
                                      {t}"
                                    </button>
                                  );
                                })}
                              </div>
                            </td>
                          )}
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            {displayPrice != null ? (
                              <div className="flex flex-col items-center leading-tight">
                                <span className="font-semibold text-foreground">₹{displayPrice.toLocaleString("en-IN")}</span>
                                {displayOriginal != null && displayOriginal > displayPrice && (
                                  <span className="text-xs text-muted-foreground line-through">
                                    ₹{displayOriginal.toLocaleString("en-IN")}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">–</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
