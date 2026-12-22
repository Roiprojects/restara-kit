import { useState, useEffect, useRef } from "react";
import { Phone, MessageCircle, X } from "lucide-react";
import { useContactInfo, useSocialMedia } from "@/hooks/useSiteSettings";
import restaraLogo from "@/assets/restara-logo.png";

const MobileFloatingActions = () => {
  const { contactInfo } = useContactInfo("footer");
  const { footerLinks } = useSocialMedia();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const phone =
    (contactInfo?.phone as string) ||
    (contactInfo?.phone_number as string) ||
    "+919902892713";

  const wa = footerLinks.find((l) => l.platform.toLowerCase() === "whatsapp");
  const waNumber = wa?.number?.replace(/[^0-9]/g, "") || phone.replace(/[^0-9]/g, "");
  const waUrl = wa?.url || `https://wa.me/${waNumber}`;

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("touchstart", onClick);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("touchstart", onClick);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="fixed right-3 lg:right-6 z-40 flex flex-col items-end gap-2.5"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 92px)" }}
    >
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        onClick={() => setOpen(false)}
        className={`h-12 w-12 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-[0_8px_24px_-6px_rgba(37,211,102,0.55)] ring-1 ring-white/20 transition-all duration-300 ${
          open
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 translate-y-3 scale-75 pointer-events-none"
        }`}
      >
        <MessageCircle className="h-5 w-5" strokeWidth={2.2} fill="currentColor" fillOpacity={0.15} />
      </a>
      <a
        href={`tel:${phone}`}
        aria-label="Call us"
        onClick={() => setOpen(false)}
        className={`h-12 w-12 rounded-full bg-gradient-to-br from-primary to-[hsl(var(--primary-dark))] text-primary-foreground flex items-center justify-center shadow-[0_8px_24px_-6px_hsl(var(--primary)/0.55)] ring-1 ring-white/20 transition-all duration-300 delay-75 ${
          open
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 translate-y-3 scale-75 pointer-events-none"
        }`}
      >
        <Phone className="h-5 w-5" strokeWidth={2.2} />
      </a>

      <button
        type="button"
        aria-label={open ? "Close contact options" : "Open contact options"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="h-12 w-12 rounded-full bg-white text-primary flex items-center justify-center shadow-[0_10px_28px_-6px_hsl(var(--primary)/0.55)] ring-1 ring-primary/30 active:scale-95 transition-transform overflow-hidden p-1"
      >
        <span className="relative h-7 w-7">
          <img
            src={restaraLogo}
            alt="Restara"
            className={`absolute inset-0 h-7 w-7 object-contain transition-all duration-300 ${
              open ? "opacity-0 rotate-90 scale-50" : "opacity-100 rotate-0 scale-100"
            }`}
          />
          <X
            className={`absolute inset-0 h-7 w-7 transition-all duration-300 ${
              open ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-50"
            }`}
            strokeWidth={2.4}
          />
        </span>
      </button>
    </div>
  );
};

export default MobileFloatingActions;
