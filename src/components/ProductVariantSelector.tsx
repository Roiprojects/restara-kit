import { useMemo, useEffect } from "react";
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
}

interface Props {
  sizes: SizeRow[];
  selectedId: string | null;
  selectedThickness: number | null;
  onSelect: (sizeRow: SizeRow, thickness: number) => void;
  customEnabled?: boolean;
  isCustom?: boolean;
  onCustomSelect?: () => void;
}

const CATEGORY_ORDER = ["Single", "Double", "Queen", "King", "Super King"];

export default function ProductVariantSelector({
  sizes,
  selectedId,
  selectedThickness,
  onSelect,
  customEnabled = false,
  isCustom = false,
  onCustomSelect,
}: Props) {
  // Group by category
  const categories = useMemo(() => {
    const set = new Set<string>();
    sizes.forEach((s) => set.add(s.size_category || s.size_name || "Other"));
    const ordered = CATEGORY_ORDER.filter((c) => set.has(c));
    Array.from(set).forEach((c) => {
      if (!ordered.includes(c)) ordered.push(c);
    });
    return ordered;
  }, [sizes]);

  const selectedRow = sizes.find((s) => s.id === selectedId) || null;
  const activeCategory = selectedRow?.size_category || selectedRow?.size_name || categories[0];

  const rowsInCategory = useMemo(
    () => sizes.filter((s) => (s.size_category || s.size_name) === activeCategory),
    [sizes, activeCategory]
  );

  const thicknesses = useMemo(() => {
    const set = new Set<number>();
    rowsInCategory.forEach((r) => r.thickness_inches && set.add(r.thickness_inches));
    return Array.from(set).sort((a, b) => a - b);
  }, [rowsInCategory]);

  const activeThickness = selectedThickness && thicknesses.includes(selectedThickness)
    ? selectedThickness
    : thicknesses[0] || null;

  const dimensionRows = useMemo(() => {
    const seen = new Map<string, SizeRow>();
    rowsInCategory.forEach((r) => {
      if (activeThickness && r.thickness_inches !== activeThickness) return;
      const key = `${r.length_inches}-${r.width_inches}`;
      if (!seen.has(key)) seen.set(key, r);
    });
    return Array.from(seen.values());
  }, [rowsInCategory, activeThickness]);

  // Auto-select first variant if nothing selected
  useEffect(() => {
    if (!isCustom && !selectedRow && dimensionRows[0] && activeThickness) {
      onSelect(dimensionRows[0], activeThickness);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickCategory = (cat: string) => {
    const rows = sizes.filter((s) => (s.size_category || s.size_name) === cat);
    const ts = Array.from(new Set(rows.map((r) => r.thickness_inches).filter(Boolean) as number[])).sort((a, b) => a - b);
    const t = (selectedThickness && ts.includes(selectedThickness)) ? selectedThickness : ts[0] || 0;
    const row = rows.find((r) => r.thickness_inches === t) || rows[0];
    if (row) onSelect(row, t);
  };

  const pickThickness = (t: number) => {
    const row =
      rowsInCategory.find(
        (r) =>
          r.thickness_inches === t &&
          r.length_inches === selectedRow?.length_inches &&
          r.width_inches === selectedRow?.width_inches
      ) || rowsInCategory.find((r) => r.thickness_inches === t);
    if (row) onSelect(row, t);
  };

  const pickDimension = (row: SizeRow) => {
    const t = activeThickness || row.thickness_inches || 0;
    const exact =
      rowsInCategory.find(
        (r) => r.length_inches === row.length_inches && r.width_inches === row.width_inches && r.thickness_inches === t
      ) || row;
    onSelect(exact, t);
  };

  if (sizes.length === 0) return null;

  return (
    <div className="space-y-5">
      <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
        Select Size & Thickness
      </h3>

      {/* Size pills */}
      <div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = !isCustom && cat === activeCategory;
            return (
              <button
                key={cat}
                onClick={() => pickCategory(cat)}
                className={cn(
                  "px-5 py-2 rounded-full text-sm font-medium border transition-all duration-200 whitespace-nowrap",
                  active
                    ? "bg-neutral-900 text-white border-neutral-900 shadow-md"
                    : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
                )}
              >
                {cat}
              </button>
            );
          })}
          {customEnabled && (
            <button
              key="__custom__"
              onClick={() => onCustomSelect?.()}
              className={cn(
                "px-5 py-2 rounded-full text-sm font-medium border transition-all duration-200 whitespace-nowrap",
                isCustom
                  ? "bg-neutral-900 text-white border-neutral-900 shadow-md"
                  : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
              )}
            >
              Custom Size
            </button>
          )}
        </div>
      </div>

      {/* Thickness pills */}
      {!isCustom && thicknesses.length > 0 && (
        <div>
          <p className="text-xs font-medium text-neutral-500 mb-2 uppercase tracking-wider">Thickness</p>
          <div className="flex gap-2 flex-wrap">
            {thicknesses.map((t) => {
              const active = t === activeThickness;
              return (
                <button
                  key={t}
                  onClick={() => pickThickness(t)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200",
                    active
                      ? "bg-neutral-900 text-white border-neutral-900 shadow-md"
                      : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
                  )}
                >
                  {t} inch
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Dimension grid */}
      {!isCustom && (
      <div>
        <p className="text-xs font-medium text-neutral-500 mb-2 uppercase tracking-wider">Dimension</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {dimensionRows.map((row) => {
            const active =
              selectedRow?.length_inches === row.length_inches &&
              selectedRow?.width_inches === row.width_inches;
            return (
              <button
                key={`${row.id}-${row.length_inches}-${row.width_inches}`}
                onClick={() => pickDimension(row)}
                className={cn(
                  "group relative bg-white border rounded-2xl px-4 py-5 text-center transition-all duration-200",
                  "hover:shadow-lg hover:-translate-y-0.5",
                  active
                    ? "border-neutral-900 border-2 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] scale-[1.02]"
                    : "border-neutral-200"
                )}
              >
                {active && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-neutral-900" />
                )}
                <div className="text-base font-semibold text-neutral-900 leading-tight">
                  {row.length_inches}" × {row.width_inches}"
                </div>
                {(row.length_ft || row.width_ft) && (
                  <div className="text-[11px] text-neutral-500 mt-1">
                    {row.length_ft}ft × {row.width_ft}ft
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
      )}
    </div>
  );
}
