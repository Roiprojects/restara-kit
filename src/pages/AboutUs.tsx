import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import InnerPageBanner from "@/components/InnerPageBanner";
import { Award, Factory, Heart, Shield, Truck, Users } from "lucide-react";
import BackButton from "@/components/BackButton";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import factoryImg from "@/assets/factory-bengaluru.jpg";

const AboutUs = () => {
  const [bannerData, setBannerData] = useState<any>(null);

  useEffect(() => {
    const loadBanner = async () => {
      const { data } = await supabase
        .from("inner_page_banners")
        .select("*")
        .eq("page_route", "/about")
        .eq("is_active", true)
        .maybeSingle();
      
      if (data) setBannerData(data);
    };
    loadBanner();
  }, []);
  const certificates = [
    { name: "ISO 9001:2015", description: "Quality Management Systems" },
    { name: "ISO 14001:2015", description: "Environmental Management" },
    { name: "OHSAS 18001", description: "Occupational Health & Safety" },
    { name: "Made in India", description: "100% Manufactured in Bengaluru, India" },
  ];

  const values = [
    {
      icon: Heart,
      title: "Customer First",
      description: "Every decision we make puts our customers' comfort and satisfaction first",
    },
    {
      icon: Shield,
      title: "Quality Assured",
      description: "Rigorous quality checks ensure every product meets our high standards",
    },
    {
      icon: Factory,
      title: "Made in India",
      description: "Proudly manufactured at our state-of-the-art facility in Bengaluru",
    },
    {
      icon: Truck,
      title: "Direct Delivery",
      description: "Factory-to-home delivery ensures best prices and freshness",
    },
  ];

  // Map image names to imported images
  const getImageUrl = (imageName: string | null) => {
    if (!imageName) return factoryImg;
    if (imageName.includes('http')) return imageName;
    if (imageName === 'factory-bengaluru.jpg') return factoryImg;
    return imageName;
  };

  return (
    <>
      <Navbar />
      <div className="container mx-auto px-4 pt-4">
        <BackButton />
      </div>
      
      <InnerPageBanner
        title={bannerData?.title || "Crafted with Pride in Bengaluru"}
        subtitle={bannerData?.subtitle || "Sleep Crafted with Precision, Pride & Comfort — 🇮🇳 Proudly Made in India"}
        backgroundImage={getImageUrl(bannerData?.background_image)}
        gradientOverlay={bannerData?.gradient_overlay as any || "accent"}
        height={bannerData?.height as any || "large"}
        ctaText={bannerData?.cta_text}
        ctaLink={bannerData?.cta_link}
        breadcrumbs={bannerData?.breadcrumbs || [
          { label: "Home", href: "/" },
          { label: "About Us" },
        ]}
      />

      {/* Our Story */}
      <section className="py-16 container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Story</h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-4">
            Restara Mattress was founded with a simple mission: to provide high-quality,
            affordable sleep solutions directly from our factory to your home. What started
            as a small manufacturing unit in Bengaluru has grown into a trusted name in
            comfort and quality.
          </p>
          <p className="text-lg text-muted-foreground leading-relaxed">
            We believe that everyone deserves a good night's sleep. That's why we combine
            traditional craftsmanship with modern technology to create mattresses that
            support your health, comfort, and budget.
          </p>
        </div>

        {/* Values */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                    <Icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Certificates */}
      <section className="py-16 bg-secondary/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Certifications & Standards
            </h2>
            <p className="text-lg text-muted-foreground">
              Our commitment to excellence is backed by industry certifications
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {certificates.map((cert, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-6 text-center">
                  <Award className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="font-bold text-lg mb-2">{cert.name}</h3>
                  <p className="text-sm text-muted-foreground">{cert.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Factory Visit */}
      <section className="py-16 container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <Users className="h-16 w-16 text-primary mx-auto mb-6" />
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Visit Our Factory</h2>
          <p className="text-lg text-muted-foreground mb-8">
            We welcome you to visit our manufacturing facility in Bengaluru and see
            firsthand how each Restara mattress is crafted with care and precision.
          </p>
          <div className="space-y-2">
            <p className="font-semibold">Restara Manufacturing Facility</p>
             <p className="text-muted-foreground leading-relaxed">4 Vajarahalli pipeline road, Kanakapura Main Rd, opp. to Manjunatha Kalyana Mantapa Road, post, Talaghattapura, Bengaluru, Karnataka 560109</p>
              <p className="text-muted-foreground">Contact: 9902892713</p>
               <p className="text-muted-foreground">Email: Restaramattressindia@gmail.com</p>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default AboutUs;