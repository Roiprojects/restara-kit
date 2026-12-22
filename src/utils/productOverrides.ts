// Product name and type overrides for data coming from external database
// This ensures consistent naming across the entire frontend
const productOverrides: Record<string, { name?: string; type?: string }> = {
  "grand-supreme-luxury": { name: "Orthopedic Latex Mattress", type: "Latex" },
};

export const applyProductOverrides = <T extends { slug?: string; name?: string; type?: string | null }>(product: T): T => {
  if (!product.slug || !productOverrides[product.slug]) return product;
  const overrides = productOverrides[product.slug];
  return { ...product, ...overrides };
};

export const applyProductOverridesList = <T extends { slug?: string; name?: string; type?: string | null }>(products: T[]): T[] => {
  return products.map(applyProductOverrides);
};
