import productImg from "@/assets/hero-mattress-2.jpg";
import orthopedicCatalogImg from "@/assets/product-orthopedic.jpg";
import latexCatalogImg from "@/assets/product-latex.jpg";
import memoryCatalogImg from "@/assets/product-memory-foam.jpg";
import orthopedicFoamImg from "@/assets/product-orthopedic-foam.jpg";
import orthopedicLatexImg from "@/assets/product-orthopedic-latex.jpg";
import orthopedicMemoryFoamImg from "@/assets/product-orthopedic-memory-foam.jpg";
import pillowImg from "@/assets/product-pillow.jpg";
import protectorImg from "@/assets/mattress-protector-new.jpg";
import pillowImg1 from "@/assets/pillow-gallery-1.jpg";
import pillowImg2 from "@/assets/pillow-gallery-2.jpg";
import pillowImg3 from "@/assets/pillow-gallery-3.jpg";
import pillowImg4 from "@/assets/pillow-gallery-4.jpg";
import pillowImg5 from "@/assets/pillow-video-thumbnail.jpg";
import latexBedroomImg from "@/assets/latex-mattress-bedroom.jpg";
import latexBedroomImg2 from "@/assets/latex-mattress-bedroom-2.jpg";

// Maps product slug -> bundled local asset (mirrors frontend Products page)
export const productImageMap: Record<string, string> = {
  "easy-comfort-orthopedic": orthopedicFoamImg,
  "grand-supreme-luxury": orthopedicLatexImg,
  "memory-foam-mattress": orthopedicMemoryFoamImg,
  "memory-foam-pillow": pillowImg,
  "waterproof-mattress-protector": protectorImg,
};

export const productGalleryMap: Record<string, string[]> = {
  "easy-comfort-orthopedic": [orthopedicFoamImg],
  "grand-supreme-luxury": [orthopedicLatexImg, latexBedroomImg, latexBedroomImg2],
  "memory-foam-mattress": [orthopedicMemoryFoamImg],
  "memory-foam-pillow": [pillowImg1, pillowImg2, pillowImg3, pillowImg4, pillowImg5],
  "waterproof-mattress-protector": [protectorImg],
};

const productAssetMap: Record<string, string> = {
  "product-orthopedic.jpg": orthopedicCatalogImg,
  "product-latex.jpg": latexCatalogImg,
  "product-memory-foam.jpg": memoryCatalogImg,
  "product-orthopedic-foam.jpg": orthopedicFoamImg,
  "product-orthopedic-latex.jpg": orthopedicLatexImg,
  "product-orthopedic-memory-foam.jpg": orthopedicMemoryFoamImg,
  "product-pillow.jpg": pillowImg,
  "mattress-protector-new.jpg": protectorImg,
  "6f4c2732-c154-410b-b7e9-2c01f28bd0ec.jpg": protectorImg,
  "latex-mattress-bedroom.jpg": latexBedroomImg,
  "latex-mattress-bedroom-2.jpg": latexBedroomImg2,
  "pillow-gallery-1.jpg": pillowImg1,
  "pillow-gallery-2.jpg": pillowImg2,
  "pillow-gallery-3.jpg": pillowImg3,
  "pillow-gallery-4.jpg": pillowImg4,
  "pillow-video-thumbnail.jpg": pillowImg5,
};

// Category-based fallback by name keyword
const categoryFallbacks: Array<[RegExp, string]> = [
  [/pillow/i, pillowImg],
  [/protector|cover/i, protectorImg],
  [/memory/i, orthopedicMemoryFoamImg],
  [/latex/i, orthopedicLatexImg],
  [/foam|orthopedic/i, orthopedicFoamImg],
];

const getFileName = (value: string) => value.split("?")[0].split("#")[0].split("/").pop() || value;

export const resolveProductImageReference = (image?: string | null): string | undefined => {
  if (!image) return undefined;
  if (/^(https?:|data:|blob:)/.test(image)) return image;

  if (image.startsWith("/") && !image.startsWith("/src/assets/")) {
    return image;
  }

  const fileName = getFileName(image);
  return productAssetMap[image] || productAssetMap[fileName];
};

export const resolveProductImage = (product: {
  slug?: string | null;
  images?: string[] | null;
  category?: string | null;
  name?: string | null;
}): string => {
  if (product?.slug && productImageMap[product.slug]) {
    return productImageMap[product.slug];
  }

  const first = product?.images?.[0];
  const resolvedFirst = resolveProductImageReference(first);
  if (resolvedFirst) return resolvedFirst;

  const haystack = `${product?.category || ""} ${product?.name || ""}`;
  for (const [re, img] of categoryFallbacks) {
    if (re.test(haystack)) return img;
  }

  return productImg;
};

export const resolveProductGallery = (product: {
  slug?: string | null;
  images?: string[] | null;
  category?: string | null;
  name?: string | null;
}): string[] => {
  if (product?.slug && productGalleryMap[product.slug]) {
    return productGalleryMap[product.slug];
  }

  const resolvedImages = (product.images || [])
    .map((image) => resolveProductImageReference(image))
    .filter(Boolean) as string[];

  if (resolvedImages.length > 0) {
    return resolvedImages;
  }

  return [resolveProductImage(product)];
};
