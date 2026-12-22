import { Facebook, Instagram, Twitter, Linkedin, Youtube, MessageCircle } from "lucide-react";
import { useSocialMedia } from "@/hooks/useSiteSettings";

interface SocialMediaIconsProps {
  location: 'header' | 'footer';
  className?: string;
  iconSize?: number;
}

const SocialMediaIcons = ({ location, className = "", iconSize = 20 }: SocialMediaIconsProps) => {
  const { headerLinks, footerLinks, isLoading } = useSocialMedia();
  
  const links = location === 'header' ? headerLinks : footerLinks;
  
  if (isLoading || links.length === 0) return null;
  
  const getIcon = (platform: string) => {
    const icons: Record<string, any> = {
      facebook: Facebook,
      instagram: Instagram,
      twitter: Twitter,
      linkedin: Linkedin,
      youtube: Youtube,
      whatsapp: MessageCircle,
    };
    return icons[platform.toLowerCase()] || null;
  };
  
  const getUrl = (link: any) => {
    if (link.platform === 'whatsapp' && link.number) {
      return `https://wa.me/${link.number.replace(/[^0-9]/g, '')}`;
    }
    return link.url;
  };
  
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {links.map((link) => {
        const Icon = getIcon(link.platform);
        if (!Icon) return null;
        
        return (
          <a
            key={link.platform}
            href={getUrl(link)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary transition-colors duration-200"
            aria-label={link.platform}
          >
            <Icon size={iconSize} />
          </a>
        );
      })}
    </div>
  );
};

export default SocialMediaIcons;
