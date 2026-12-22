import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X, ArrowRight, TrendingUp } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { products as localProducts } from "@/data/products";
import { applyProductOverridesList } from "@/utils/productOverrides";
import { supabase } from "@/integrations/supabase/client";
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

const TRENDING = [
  "Orthopedic Mattress",
  "Memory Foam",
  "King Size",
  "Latex Pillow",
  "Mattress Protector",
];

const RECENT_KEY = "restara_recent_searches";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

const MobileSearchSheet = ({ open, onOpenChange }: Props) => {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [allProducts, setAllProducts] = useState<any[]>(() =>
    applyProductOverridesList(localProducts as any[])
  );
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 80);
    try {
      const stored = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      if (Array.isArray(stored)) setRecent(stored.slice(0, 6));
    } catch {}
  }, [open]);

  // Live load DB products (best-effort, fallback already set)
  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("id, name, slug, price, original_price, category, images")
          .limit(200);
        if (!error && data && data.length > 0) {
          setAllProducts(applyProductOverridesList(data as any[]));
        }
      } catch {}
    })();
  }, []);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return allProducts
      .filter(
        (p) =>
          p.name?.toLowerCase().includes(term) ||
          p.category?.toLowerCase().includes(term) ||
          p.description?.toLowerCase().includes(term)
      )
      .slice(0, 8);
  }, [q, allProducts]);

  const saveRecent = (term: string) => {
    const t = term.trim();
    if (!t) return;
    const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, 6);
    setRecent(next);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {}
  };

  const submit = (term?: string) => {
    const t = (term ?? q).trim();
    if (!t) return;
    saveRecent(t);
    onOpenChange(false);
    navigate(`/products?q=${encodeURIComponent(t)}`);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="top"
        className="p-0 border-0 h-[100dvh] w-full max-w-full bg-background"
      >
        <div className="flex flex-col h-full">
          {/* Search bar */}
          <div
            className="flex items-center gap-2 px-3 py-3 border-b border-border bg-background"
            style={{ paddingTop: "calc(env(safe-area-inset-top) + 0.6rem)" }}
          >
            <button
              onClick={() => onOpenChange(false)}
              className="h-10 w-10 rounded-full flex items-center justify-center active:scale-95 transition-transform"
              aria-label="Close search"
            >
              <X className="h-5 w-5" />
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
              className="flex-1 flex items-center gap-2 h-11 rounded-2xl bg-secondary px-4"
            >
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search mattresses, pillows…"
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
                autoComplete="off"
                inputMode="search"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="h-6 w-6 rounded-full bg-muted-foreground/20 flex items-center justify-center"
                  aria-label="Clear"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </form>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto">
            {/* Empty / discovery state */}
            {!q && (
              <div className="p-4 space-y-6">
                {recent.length > 0 && (
                  <section>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-bold tracking-widest uppercase text-muted-foreground">
                        Recent
                      </h3>
                      <button
                        onClick={() => {
                          setRecent([]);
                          try { localStorage.removeItem(RECENT_KEY); } catch {}
                        }}
                        className="text-[11px] text-primary font-semibold"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {recent.map((r) => (
                        <button
                          key={r}
                          onClick={() => submit(r)}
                          className="px-3 py-1.5 rounded-full bg-secondary text-sm text-foreground active:scale-95 transition-transform"
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                <section>
                  <h3 className="text-xs font-bold tracking-widest uppercase text-muted-foreground mb-3">
                    Trending
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {TRENDING.map((t) => (
                      <button
                        key={t}
                        onClick={() => submit(t)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium active:scale-95 transition-transform"
                      >
                        <TrendingUp className="h-3.5 w-3.5" />
                        {t}
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-bold tracking-widest uppercase text-muted-foreground mb-3">
                    Popular Categories
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Mattresses", img: orthopedicFoamImg, to: "/products/Mattresses" },
                      { label: "Pillows", img: pillowImg, to: "/products/Pillows" },
                      { label: "Memory Foam", img: orthopedicMemoryFoamImg, to: "/products?type=memory" },
                      { label: "Protectors", img: protectorImg, to: "/products/Mattress Protectors" },
                    ].map((c) => (
                      <Link
                        key={c.label}
                        to={c.to}
                        onClick={() => onOpenChange(false)}
                        className="relative h-24 rounded-2xl overflow-hidden active:scale-[0.98] transition-transform"
                      >
                        <img src={c.img} alt={c.label} className="absolute inset-0 w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                        <span className="absolute bottom-2 left-3 text-white text-sm font-semibold">
                          {c.label}
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* Live results */}
            {q && (
              <div className="px-2 pt-2 pb-6">
                {results.length === 0 ? (
                  <div className="text-center py-16 px-6">
                    <div className="h-16 w-16 mx-auto rounded-full bg-secondary flex items-center justify-center mb-3">
                      <Search className="h-7 w-7 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">No matches found</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Try a different keyword like “orthopedic” or “king”.
                    </p>
                  </div>
                ) : (
                  <ul>
                    {results.map((p) => {
                      const img =
                        productImageMap[p.slug] ||
                        (Array.isArray(p.images) ? p.images[0] : undefined) ||
                        "/placeholder.svg";
                      return (
                        <li key={p.id || p.slug}>
                          <Link
                            to={`/product/${p.slug}`}
                            onClick={() => {
                              saveRecent(p.name);
                              onOpenChange(false);
                            }}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl active:bg-secondary transition-colors"
                          >
                            <div className="h-14 w-14 rounded-xl overflow-hidden bg-secondary shrink-0">
                              <img src={img} alt={p.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-foreground line-clamp-1">
                                {p.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {p.category}
                                {p.price ? ` · ₹${Number(p.price).toLocaleString()}` : ""}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                          </Link>
                        </li>
                      );
                    })}
                    <li>
                      <button
                        onClick={() => submit()}
                        className="w-full mt-2 flex items-center justify-center gap-2 h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-sm active:scale-[0.98] transition-transform"
                      >
                        See all results for “{q.trim()}”
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </li>
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileSearchSheet;
