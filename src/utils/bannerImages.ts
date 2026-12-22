import heroImage1 from "@/assets/hero-mattress-1.jpg";
import heroImage2 from "@/assets/hero-mattress-2.jpg";
import heroImage3 from "@/assets/hero-mattress-3.jpg";
import heroSlide1 from "@/assets/hero-slide-1.jpg";
import heroSlide2 from "@/assets/hero-slide-2.jpg";
import heroSlide3 from "@/assets/hero-slide-3.jpg";
import heroSlide4 from "@/assets/hero-slide-4.jpg";
import heroSlide5 from "@/assets/hero-slide-5.jpg";
import heroSlide6 from "@/assets/hero-slide-6.jpg";
import heroCoupleCoffee from "@/assets/hero-couple-coffee.jpg";
import heroMorningStretch from "@/assets/hero-morning-stretch.jpg";

// Map legacy / short references stored in DB to bundled assets
export const bannerImageMap: Record<string, string> = {
  "/src/assets/hero-mattress-1.jpg": heroImage1,
  "hero-mattress-1.jpg": heroImage1,
  "hero-mattress-1": heroImage1,
  "/src/assets/hero-mattress-2.jpg": heroImage2,
  "hero-mattress-2.jpg": heroImage2,
  "hero-mattress-2": heroImage2,
  "/src/assets/hero-mattress-3.jpg": heroImage3,
  "hero-mattress-3.jpg": heroImage3,
  "hero-mattress-3": heroImage3,
  "/src/assets/hero-slide-1.jpg": heroSlide1,
  "hero-slide-1.jpg": heroSlide1,
  "hero-slide-1": heroSlide1,
  "/src/assets/hero-slide-2.jpg": heroSlide2,
  "hero-slide-2.jpg": heroSlide2,
  "hero-slide-2": heroSlide2,
  "/src/assets/hero-slide-3.jpg": heroSlide3,
  "hero-slide-3.jpg": heroSlide3,
  "hero-slide-3": heroSlide3,
  "/src/assets/hero-slide-4.jpg": heroSlide4,
  "hero-slide-4.jpg": heroSlide4,
  "hero-slide-4": heroSlide4,
  "/src/assets/hero-slide-5.jpg": heroSlide5,
  "hero-slide-5.jpg": heroSlide5,
  "hero-slide-5": heroSlide5,
  "/src/assets/hero-slide-6.jpg": heroSlide6,
  "hero-slide-6.jpg": heroSlide6,
  "hero-slide-6": heroSlide6,
  "/src/assets/hero-couple-coffee.jpg": heroCoupleCoffee,
  "hero-couple-coffee.jpg": heroCoupleCoffee,
  "hero-couple-coffee": heroCoupleCoffee,
  "/src/assets/hero-morning-stretch.jpg": heroMorningStretch,
  "hero-morning-stretch.jpg": heroMorningStretch,
  "hero-morning-stretch": heroMorningStretch,
};

export const resolveBannerImage = (imageUrl: string): string => {
  if (!imageUrl) return "";
  if (bannerImageMap[imageUrl]) return bannerImageMap[imageUrl];
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) return imageUrl;
  if (imageUrl.startsWith("/")) return imageUrl;
  return imageUrl;
};