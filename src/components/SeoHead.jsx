import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteData } from '../context/DataContext';

function upsertMeta(attrName, attrValue, content) {
  if (content === undefined || content === null || content === '') return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', String(content));
}

function removeMeta(attrName, attrValue) {
  const el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (el) el.remove();
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Dynamically updates document title, meta tags, canonical URL,
 * Open Graph / Twitter cards, and JSON-LD structured data per route.
 */
export function SeoHead({
  title,
  description,
  keywords,
  canonicalPath,
  ogType = 'website',
  noindex = false,
  jsonLd = null,
}) {
  const { settings } = useSiteData();
  const location = useLocation();
  const seo = settings?.seo || {};

  const origin = (
    seo.siteUrl?.trim().replace(/\/+$/, '') ||
    (typeof window !== 'undefined' ? window.location.origin : '')
  );

  const pathWithQuery = canonicalPath ?? `${location.pathname}${location.search || ''}`;
  const canonicalUrl = origin ? `${origin}${pathWithQuery}` : pathWithQuery;

  const resolvedTitle = title || seo.defaultTitle || 'Karan OCH — Dev Breakdowns & Portfolio Studio';
  const resolvedDesc = description || seo.defaultDescription || '';
  const resolvedKeywords = keywords || seo.keywords || '';

  const rawOgImage = seo.ogImageUrl || '/og-card.png';
  const ogImage = rawOgImage.startsWith('http')
    ? rawOgImage
    : origin
      ? `${origin}${rawOgImage.startsWith('/') ? '' : '/'}${rawOgImage}`
      : rawOgImage;

  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    document.title = resolvedTitle;

    upsertMeta('name', 'description', resolvedDesc);
    if (resolvedKeywords) upsertMeta('name', 'keywords', resolvedKeywords);
    upsertMeta('name', 'author', settings?.brandName || 'Karan OCH');
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');

    if (seo.googleVerification) {
      upsertMeta('name', 'google-site-verification', seo.googleVerification);
    } else {
      removeMeta('name', 'google-site-verification');
    }

    if (!noindex) {
      upsertLink('canonical', canonicalUrl);
    }

    // Open Graph
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:title', resolvedTitle);
    upsertMeta('property', 'og:description', resolvedDesc);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:site_name', settings?.brandName || 'Karan OCH Studio');
    upsertMeta('property', 'og:locale', 'en_IN');
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');

    // Twitter Cards
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', resolvedTitle);
    upsertMeta('name', 'twitter:description', resolvedDesc);
    upsertMeta('name', 'twitter:image', ogImage);
    if (seo.twitterHandle) {
      upsertMeta('name', 'twitter:creator', seo.twitterHandle);
    }

    // JSON-LD Structured Data
    const existingScript = document.getElementById('och-jsonld');
    if (jsonLdString) {
      const script = existingScript || document.createElement('script');
      script.id = 'och-jsonld';
      script.type = 'application/ld+json';
      script.textContent = jsonLdString;
      if (!existingScript) document.head.appendChild(script);
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [
    resolvedTitle,
    resolvedDesc,
    resolvedKeywords,
    canonicalUrl,
    ogType,
    ogImage,
    noindex,
    jsonLdString,
    seo.googleVerification,
    seo.twitterHandle,
    settings?.brandName,
  ]);

  return null;
}
