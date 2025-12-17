import { Helmet } from "react-helmet-async";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: "website" | "article" | "product";
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

export default function SEO({
  title = "LOGIK SYSTEMS - EU AI Act Compliance Made Simple",
  description = "The all-in-one platform for managing AI systems and ensuring full compliance with EU AI Act regulations. Automated risk classification, real-time monitoring, and audit-ready documentation.",
  keywords = "EU AI Act, AI compliance, risk classification, AI regulation, compliance platform, AI governance, automated compliance, AI monitoring, GDPR AI, AI audit",
  image = "https://logik-systems.com/og-image.jpg",
  url = "https://logik-systems.com",
  type = "website",
  author = "LOGIK SYSTEMS",
  publishedTime,
  modifiedTime,
}: SEOProps) {
  const fullTitle = title.includes("LOGIK SYSTEMS") ? title : `${title} | LOGIK SYSTEMS`;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content={author} />
      <link rel="canonical" href={url} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="LOGIK SYSTEMS" />
      <meta property="og:locale" content="de_DE" />
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:creator" content="@logiksystems" />

      {/* Additional SEO */}
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <meta name="googlebot" content="index, follow" />
      <meta name="bingbot" content="index, follow" />
      <meta name="language" content="German" />
      <meta name="geo.region" content="DE" />
      <meta name="geo.placename" content="Germany" />

      {/* Schema.org JSON-LD for SaaS Product */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "LOGIK SYSTEMS",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web",
          "offers": {
            "@type": "AggregateOffer",
            "priceCurrency": "EUR",
            "lowPrice": "2997",
            "highPrice": "29997",
            "offerCount": "4"
          },
          "description": description,
          "url": url,
          "image": image,
          "provider": {
            "@type": "Organization",
            "name": "LOGIK SYSTEMS",
            "url": "https://logik-systems.com",
            "logo": "https://logik-systems.com/logo.png",
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "ul. Tsar Simeon Veliki 88",
              "addressLocality": "Plovdiv",
              "postalCode": "4000",
              "addressCountry": "BG"
            },
            "contactPoint": {
              "@type": "ContactPoint",
              "contactType": "Customer Support",
              "email": "support@logik-systems.com"
            }
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.9",
            "ratingCount": "500",
            "bestRating": "5",
            "worstRating": "1"
          },
          "featureList": [
            "Automated EU AI Act Risk Classification",
            "Real-time Compliance Monitoring",
            "AGI-powered Swarm Intelligence",
            "Audit-ready Documentation",
            "Regulatory Change Alerts",
            "Multi-system Management"
          ]
        })}
      </script>

      {/* Breadcrumb Schema */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": "https://logik-systems.com"
            }
          ]
        })}
      </script>
    </Helmet>
  );
}
