import { useEffect } from "react";

interface HelmetProps {
  title?: string;
  description?: string;
  keywords?: string;
  author?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
  twitterCard?: string;
  schemaMarkup?: Record<string, any>;
}

/**
 * A highly polished, custom React Helmet component for dynamic SEO meta-tag optimization.
 * Leverages native rendering side-effects to cleanly inject and maintain title, standard description, 
 * keywords, and social-sharing Open Graph metadata inside the document `<head>`.
 */
export default function Helmet({
  title,
  description,
  keywords,
  author,
  ogTitle,
  ogDescription,
  ogImage,
  ogUrl,
  ogType = "website",
  twitterCard = "summary_large_image",
  schemaMarkup,
}: HelmetProps) {
  useEffect(() => {
    // Dynamic Title Update
    if (title) {
      document.title = title;
    }

    // Helper function to safely upsert meta/link elements in <head>
    const setMetaTag = (attributeName: string, attributeValue: string, contentValue: string) => {
      let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attributeName, attributeValue);
        document.head.appendChild(element);
      }
      element.setAttribute("content", contentValue);
    };

    // Standard SEO Tags
    if (description) {
      setMetaTag("name", "description", description);
    }
    if (keywords) {
      setMetaTag("name", "keywords", keywords);
    }
    if (author) {
      setMetaTag("name", "author", author);
    }

    // Open Graph SEO Tags for refined social platforms sharing
    if (ogTitle || title) {
      setMetaTag("property", "og:title", ogTitle || title || "");
    }
    if (ogDescription || description) {
      setMetaTag("property", "og:description", ogDescription || description || "");
    }
    if (ogImage) {
      setMetaTag("property", "og:image", ogImage);
    }
    if (ogUrl) {
      setMetaTag("property", "og:url", ogUrl);
    } else {
      setMetaTag("property", "og:url", window.location.href);
    }
    if (ogType) {
      setMetaTag("property", "og:type", ogType);
    }

    // Twitter Card Tags
    if (twitterCard) {
      setMetaTag("name", "twitter:card", twitterCard);
    }
    if (title) {
      setMetaTag("name", "twitter:title", title);
    }
    if (description) {
      setMetaTag("name", "twitter:description", description);
    }
    if (ogImage) {
      setMetaTag("name", "twitter:image", ogImage);
    }
  }, [title, description, keywords, author, ogTitle, ogDescription, ogImage, ogUrl, ogType, twitterCard]);

  // Native React 19 hoist-to-head support as secondary assurance
  return (
    <>
      {title && <title>{title}</title>}
      {description && <meta name="description" content={description} />}
      {keywords && <meta name="keywords" content={keywords} />}
      {author && <meta name="author" content={author} />}
      {(ogTitle || title) && <meta property="og:title" content={ogTitle || title} />}
      {(ogDescription || description) && <meta property="og:description" content={ogDescription || description} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
      {ogType && <meta property="og:type" content={ogType} />}
      {twitterCard && <meta name="twitter:card" content={twitterCard} />}
      {schemaMarkup && (
        <script 
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
        />
      )}
    </>
  );
}
