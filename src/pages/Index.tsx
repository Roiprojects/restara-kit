import { SEO } from "@/components/SEO";
import Navbar from "@/components/Navbar";
import PremiumPromoSection from "@/components/PremiumPromoSection";
import ShopBySize from "@/components/ShopBySize";
import ReelsSection from "@/components/ReelsSection";
import FeaturesSection from "@/components/FeaturesSection";
import DealsSection from "@/components/DealsSection";
import PromotionsSection from "@/components/PromotionsSection";
import VideoSection from "@/components/VideoSection";
import LifestyleSection from "@/components/LifestyleSection";
import EnhancedTestimonialsSection from "@/components/EnhancedTestimonialsSection";
import CustomerReviewsSection from "@/components/CustomerReviewsSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <>
      <SEO />
      <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <VideoSection />
        <PremiumPromoSection />
        <ShopBySize />
        <ReelsSection />
        
        <FeaturesSection />
        <DealsSection />
        <PromotionsSection />
        <CustomerReviewsSection />
        <EnhancedTestimonialsSection />
        <LifestyleSection />
      </main>
      <Footer />
      </div>
    </>
  );
};

export default Index;
