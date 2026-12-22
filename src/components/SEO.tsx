import { Helmet } from "react-helmet-async";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: "website" | "product" | "article";
  productSchema?: {
    name: string;
    price: number;
    currency?: string;
    availability?: string;
    rating?: number;
    reviewCount?: number;
    brand?: string;
    sku?: string;
  };
  breadcrumbs?: Array<{ name: string; url: string }>;
}

export const SEO = ({
  title = "​ Mattress - Factory Direct Premium Mattresses | Made in Bangalore",
  description = "Buy premium quality mattresses directly from our factory in Bangalore. Orthopedic, memory foam, latex mattresses with 10-year warranty. 100-night trial. Free delivery.",
  image = "/assets/restara-logo.png",
  url = typeof window !== "undefined" ? window.location.href : "",
  type = "website",
  productSchema,
  breadcrumbs,
}: SEOProps) => {
  const siteName = "​ Mattress";
  const twitterHandle = "@restara";

  // Organization Schema
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: "https://restara.com",
    logo: `${typeof window !== "undefined" ? window.location.origin : ""}/assets/restara-logo.png`,
    description:
      "Premium mattress manufacturer in Bangalore, India. Factory-direct pricing with 10-year warranty.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bangalore",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-080-652-6750",
       contactType: "Customer Service",
       email: "Restaramattressindia@gmail.com",
     },
    sameAs: [
      "https://facebook.com/restara",
      "https://instagram.com/restara",
      "https://twitter.com/restara",
    ],
  };

  // Product Schema (if provided)
  const productSchemaData = productSchema
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: productSchema.name,
        brand: {
          "@type": "Brand",
          name: productSchema.brand || "Restara",
        },
        sku: productSchema.sku,
        offers: {
          "@type": "Offer",
          price: productSchema.price,
          priceCurrency: productSchema.currency || "INR",
          availability:
            productSchema.availability || "https://schema.org/InStock",
          url: url,
        },
        aggregateRating: productSchema.rating
          ? {
              "@type": "AggregateRating",
              ratingValue: productSchema.rating,
              reviewCount: productSchema.reviewCount || 0,
              bestRating: 5,
              worstRating: 1,
            }
          : undefined,
      }
    : null;

  // Breadcrumb Schema (if provided)
  const breadcrumbSchema = breadcrumbs
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: `${typeof window !== "undefined" ? window.location.origin : ""}${crumb.url}`,
        })),
      }
    : null;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />

      {/* OpenGraph Tags */}
      <meta property="og:site_name" content={siteName} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />

      {/* Twitter Card Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={twitterHandle} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Additional SEO Tags */}
      <meta name="robots" content="index, follow" />
      <meta name="googlebot" content="index, follow" />
      <meta name="keywords" content="mattress, orthopedic mattress, memory foam, latex mattress, Bangalore, India, factory direct, premium quality" />
      <meta name="author" content="​ Mattress" />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(organizationSchema)}
      </script>

      {productSchemaData && (
        <script type="application/ld+json">
          {JSON.stringify(productSchemaData)}
        </script>
      )}

      {breadcrumbSchema && (
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      )}
    </Helmet>
  );
};
