import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface InnerPageBannerProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
  gradientOverlay?: 'primary' | 'secondary' | 'accent';
  ctaText?: string;
  ctaLink?: string;
  height?: 'small' | 'medium' | 'large';
  breadcrumbs?: Array<{ label: string; href?: string }>;
}

const InnerPageBanner = ({
  title,
  subtitle,
  backgroundImage,
  gradientOverlay = 'primary',
  ctaText,
  ctaLink,
  height = 'medium',
  breadcrumbs,
}: InnerPageBannerProps) => {
  const heightClasses = {
    small: 'h-[180px] md:h-[250px]',
    medium: 'h-[220px] md:h-[350px]',
    large: 'h-[300px] md:h-[500px]',
  };

  const gradientClasses = {
    primary: 'from-primary/80 via-primary-dark/70 to-primary/80',
    secondary: 'from-secondary/80 via-muted/70 to-secondary/80',
    accent: 'from-accent/80 via-primary/70 to-accent/80',
  };

  return (
    <div className={`relative ${heightClasses[height]} flex items-center justify-center overflow-hidden`}>
      {/* Background Image */}
      {backgroundImage && (
        <img
          src={backgroundImage}
          alt={title}
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Gradient Overlay (stronger on mobile for legibility) */}
      <div className={`absolute inset-0 bg-gradient-to-r ${gradientClasses[gradientOverlay]}`} />
      <div className="absolute inset-0 bg-black/40 md:bg-black/20" />

      {/* Decorative Pattern Overlay */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10" />

      {/* Content */}
      <div className="container mx-auto px-4 relative z-10 text-center animate-fade-in">
        {/* Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <div className="mb-3 md:mb-6 flex justify-center">
            <Breadcrumb className="bg-black/40 backdrop-blur-md px-3 md:px-5 py-1.5 md:py-2.5 rounded-full shadow-lg text-xs md:text-sm">
              <BreadcrumbList>
                {breadcrumbs.map((crumb, index) => (
                  <span key={index} className="flex items-center">
                    <BreadcrumbItem>
                      {crumb.href ? (
                        <BreadcrumbLink
                          href={crumb.href}
                          className="text-white hover:text-white/90 transition-colors [text-shadow:_2px_2px_4px_rgb(0_0_0_/_80%)]"
                        >
                          {crumb.label}
                        </BreadcrumbLink>
                      ) : (
                        <BreadcrumbPage className="text-white font-semibold [text-shadow:_2px_2px_4px_rgb(0_0_0_/_80%)]">
                          {crumb.label}
                        </BreadcrumbPage>
                      )}
                    </BreadcrumbItem>
                    {index < breadcrumbs.length - 1 && (
                      <BreadcrumbSeparator className="text-white [text-shadow:_2px_2px_4px_rgb(0_0_0_/_80%)]" />
                    )}
                  </span>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        )}

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl md:text-6xl font-bold text-white mb-2 md:mb-4 drop-shadow-lg [text-shadow:_0_2px_8px_rgb(0_0_0_/_60%)]">
          {title}
        </h1>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-sm sm:text-base md:text-2xl text-white/90 mb-4 md:mb-8 max-w-3xl mx-auto drop-shadow-md [text-shadow:_0_1px_4px_rgb(0_0_0_/_50%)]">
            {subtitle}
          </p>
        )}

        {/* CTA Button */}
        {ctaText && ctaLink && (
          <Link to={ctaLink}>
            <Button
              size="lg"
              variant="secondary"
              className="group shadow-2xl hover:shadow-primary/50 transition-all duration-300"
            >
              {ctaText}
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default InnerPageBanner;
