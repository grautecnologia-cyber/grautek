import { useEffect } from "react";

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: "website" | "article" | "product";
  schema?: object;
}

const defaultSEO = {
  siteName: "Grautek Tecnologia",
  title: "Grautek - Loja de Tecnologia e Assistência Técnica | Belford Roxo RJ",
  description: "Loja oficial Grautek: venda e conserto de video games, notebooks, celulares, tablets, PC Gamer e acessórios. Mais de 10 anos de experiência em Belford Roxo, RJ. Entrega para todo Brasil.",
  keywords: "loja de games, assistência técnica, conserto de notebook, conserto de celular, video game, PC gamer, PlayStation, Xbox, Nintendo Switch, Belford Roxo, Rio de Janeiro, eletrônicos, tecnologia, conserto de tablet, peças de computador",
  image: "https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?w=1200&h=630&fit=crop",
  url: "https://grautek.replit.app",
  locale: "pt_BR",
};

export default function SEOHead({
  title,
  description = defaultSEO.description,
  keywords = defaultSEO.keywords,
  image = defaultSEO.image,
  url = defaultSEO.url,
  type = "website",
  schema,
}: SEOHeadProps) {
  const fullTitle = title 
    ? `${title} | ${defaultSEO.siteName}` 
    : defaultSEO.title;

  useEffect(() => {
    document.title = fullTitle;

    const setMeta = (name: string, content: string) => {
      let meta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = name;
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    const setMetaProperty = (property: string, content: string) => {
      let meta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("property", property);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    setMeta("description", description);
    setMeta("keywords", keywords);
    setMeta("author", "Grautek Tecnologia");
    setMeta("robots", "index, follow");
    setMeta("googlebot", "index, follow");
    setMeta("viewport", "width=device-width, initial-scale=1.0");
    setMeta("theme-color", "#2563eb");

    setMetaProperty("og:type", type);
    setMetaProperty("og:title", fullTitle);
    setMetaProperty("og:description", description);
    setMetaProperty("og:image", image);
    setMetaProperty("og:url", url);
    setMetaProperty("og:site_name", defaultSEO.siteName);
    setMetaProperty("og:locale", defaultSEO.locale);

    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", description);
    setMeta("twitter:image", image);

    const canonicalLink = document.querySelector('link[rel="canonical"]') || document.createElement("link");
    canonicalLink.setAttribute("rel", "canonical");
    canonicalLink.setAttribute("href", url);
    if (!document.querySelector('link[rel="canonical"]')) {
      document.head.appendChild(canonicalLink);
    }

    const organizationSchema = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "Grautek Tecnologia",
      "description": defaultSEO.description,
      "url": defaultSEO.url,
      "telephone": "+5521973766522",
      "email": "grautecnologia@gmail.com",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Rua Itaboraí, 195 - Heliópolis",
        "addressLocality": "Belford Roxo",
        "addressRegion": "RJ",
        "postalCode": "26130-000",
        "addressCountry": "BR"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": -22.7589,
        "longitude": -43.3994
      },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          "opens": "10:00",
          "closes": "18:00"
        },
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": "Saturday",
          "opens": "09:00",
          "closes": "13:00"
        }
      ],
      "priceRange": "$$",
      "image": image,
      "sameAs": [
        "https://instagram.com/grautecnologia"
      ],
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Produtos de Tecnologia",
        "itemListElement": [
          {
            "@type": "OfferCatalog",
            "name": "Video Games",
            "itemListElement": [
              { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "PlayStation 5" } },
              { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Xbox Series X" } },
              { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Nintendo Switch" } }
            ]
          },
          {
            "@type": "OfferCatalog",
            "name": "Computadores",
            "itemListElement": [
              { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "PC Gamer" } },
              { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Notebooks" } }
            ]
          }
        ]
      }
    };

    const finalSchema = schema || organizationSchema;

    let scriptTag = document.querySelector('script[type="application/ld+json"]');
    if (!scriptTag) {
      scriptTag = document.createElement("script");
      scriptTag.setAttribute("type", "application/ld+json");
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(finalSchema);

    return () => {};
  }, [fullTitle, description, keywords, image, url, type, schema]);

  return null;
}
