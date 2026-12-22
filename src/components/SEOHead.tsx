import { useEffect } from 'react';
import { absoluteAssetUrl, absoluteUrl, BRAND_SHORT, DEFAULT_OG_IMAGE, SITE_URL } from '../constants/site';

interface BreadcrumbItem {
  name: string;
  url: string;
}

interface SEOHeadProps {
  title: string;
  description: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
  schema?: Record<string, unknown> | Record<string, unknown>[];
  breadcrumbs?: BreadcrumbItem[];
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  robots?: string;
}

function currentPathCanonical(): string {
  if (typeof window === 'undefined') return `${SITE_URL}/`;
  const path = window.location.pathname || '/';
  return absoluteUrl(path === '/' ? '/' : path.replace(/\/$/, '') || '/');
}

export default function SEOHead({
  title,
  description,
  image,
  url,
  type = 'website',
  schema,
  breadcrumbs,
  publishedTime,
  modifiedTime,
  author,
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
}: SEOHeadProps) {
  useEffect(() => {
    document.title = title;

    const updateMetaTag = (name: string, content: string) => {
      let tag = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
      if (!tag) {
        tag = document.createElement('meta');
        tag.name = name;
        document.head.appendChild(tag);
      }
      tag.content = content;
    };

    const updatePropertyTag = (property: string, content: string) => {
      let tag = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('property', property);
        document.head.appendChild(tag);
      }
      tag.content = content;
    };

    const updateCanonical = (href: string) => {
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = href;
    };

    const canonical = url || currentPathCanonical();
    const imageUrl = absoluteAssetUrl(image) || DEFAULT_OG_IMAGE;

    updateMetaTag('description', description);
    updateMetaTag('robots', robots);
    updateMetaTag('viewport', 'width=device-width, initial-scale=1');
    updateMetaTag('author', 'Parth Brahmbhatt');

    updatePropertyTag('og:title', title);
    updatePropertyTag('og:description', description);
    updatePropertyTag('og:type', type);
    updatePropertyTag('og:site_name', BRAND_SHORT);
    updatePropertyTag('og:image', imageUrl);
    updatePropertyTag('og:url', canonical);
    updatePropertyTag('og:locale', 'en_CA');
    updateCanonical(canonical);

    if (type === 'article') {
      if (publishedTime) updatePropertyTag('article:published_time', publishedTime);
      if (modifiedTime) updatePropertyTag('article:modified_time', modifiedTime);
      if (author) updatePropertyTag('article:author', author);
    }

    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', imageUrl);

    const existingSchemas = document.querySelectorAll('script[data-seo-schema]');
    existingSchemas.forEach((el) => el.remove());

    const schemas = schema ? (Array.isArray(schema) ? schema : [schema]) : [];
    schemas.forEach((entry) => {
      const scriptTag = document.createElement('script');
      scriptTag.type = 'application/ld+json';
      scriptTag.setAttribute('data-seo-schema', 'true');
      scriptTag.textContent = JSON.stringify(entry);
      document.head.appendChild(scriptTag);
    });

    if (breadcrumbs && breadcrumbs.length > 0) {
      const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      };
      const breadcrumbScript = document.createElement('script');
      breadcrumbScript.type = 'application/ld+json';
      breadcrumbScript.setAttribute('data-seo-schema', 'true');
      breadcrumbScript.textContent = JSON.stringify(breadcrumbSchema);
      document.head.appendChild(breadcrumbScript);
    }

    return () => {
      const schemasToRemove = document.querySelectorAll('script[data-seo-schema]');
      schemasToRemove.forEach((el) => el.remove());
    };
  }, [title, description, image, url, type, schema, breadcrumbs, publishedTime, modifiedTime, author, robots]);

  return null;
}
