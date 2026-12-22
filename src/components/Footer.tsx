import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Mail, Phone, Clock, Loader2, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import restaraLogo from "@/assets/restara-logo.png";
import SocialMediaIcons from "@/components/SocialMediaIcons";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSubscribing(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      toast.success("Thank you for subscribing! 🎉");
      setEmail("");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubscribing(false);
    }
  };

  const toggle = (key: string) =>
    setOpenSection((prev) => (prev === key ? null : key));

  const Section = ({
    id,
    title,
    children,
  }: {
    id: string;
    title: string;
    children: React.ReactNode;
  }) => {
    const open = openSection === id;
    return (
      <div className="border-b border-border/60 md:border-0">
        <button
          onClick={() => toggle(id)}
          className="md:hidden w-full flex items-center justify-between py-4 text-left"
          aria-expanded={open}
        >
          <span className="font-semibold text-foreground tracking-wide">{title}</span>
          <ChevronDown
            className={`h-5 w-5 text-muted-foreground transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
        <h3 className="hidden md:block font-bold mb-4 text-foreground">{title}</h3>
        <div
          className={`md:!grid-rows-[1fr] grid transition-[grid-template-rows] duration-300 ease-out ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden md:overflow-visible">
            <div className="pb-4 md:pb-0">{children}</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <footer className="bg-secondary border-t mt-12 md:mt-16">
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Mobile brand block */}
        <div className="md:hidden text-center mb-6">
          <img src={restaraLogo} alt="​" className="h-10 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            Premium orthopedic mattresses crafted with precision and care.
          </p>
          <div className="flex justify-center mt-4">
            <SocialMediaIcons location="footer" iconSize={20} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 md:gap-8">
          {/* Desktop company info */}
          <div className="hidden md:block">
            <img src={restaraLogo} alt="​" className="h-10 mb-4" />
            <p className="text-sm text-muted-foreground mb-4">
              Premium orthopedic mattresses crafted with precision and care.
              Experience the perfect blend of comfort and support for a restful night's sleep.
            </p>
            <SocialMediaIcons location="footer" iconSize={20} />
          </div>

          <Section id="info" title="INFORMATION">
            <ul className="space-y-2.5">
              {[
                { href: "/products", label: "Our Products" },
                { href: "/about", label: "About Us" },
                { href: "/contact", label: "Contact" },
                { href: "#", label: "Privacy Policy" },
                { href: "#", label: "Shipping Details" },
              ].map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="contact" title="CONTACT US">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm mb-1 text-foreground">Factory Address</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Restara Mattress Factory<br />
                    4 Vajarahalli Pipeline Road, Kanakapura Main Rd,<br />
                    Opp. Manjunatha Kalyana Mantapa Road,<br />
                    Talaghattapura Post,<br />
                    Bengaluru, Karnataka 560109
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm mb-1 text-foreground">Phone</h4>
                  <a href="tel:+919902892713" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    +91 99028 92713
                  </a>
                </div>
              </div>
               <div className="flex items-start gap-3">
                 <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                 <div>
                   <h4 className="font-semibold text-sm mb-1 text-foreground">Email</h4>
                   <a href="mailto:Restaramattressindia@gmail.com" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                     Restaramattressindia@gmail.com
                   </a>
                 </div>
               </div>
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm mb-1 text-foreground">Business Hours</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    All Days: 10 AM – 7 PM
                  </p>
                </div>
              </div>
            </div>
          </Section>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container mx-auto px-4 py-4">
          <p className="text-center text-xs md:text-sm text-muted-foreground">
            © {new Date().getFullYear()} ​ Mattress. All rights reserved. ·{" "}
            <a
              href="https://wa.me/919945379333"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Developed by ROI Infotech
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
