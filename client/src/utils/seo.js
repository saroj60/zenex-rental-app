export const SITE_URL = 'https://nepalonwheel.com';
export const SITE_NAME = 'Nepal On Wheel';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/cars/creta.png`;
export const DEFAULT_DESCRIPTION =
  'Book reliable car rental in Nepal with Nepal On Wheel. Self drive car rental, jeep & SUV rental, car rental with driver, and Kathmandu airport transfer at transparent NPR rates.';
export const DEFAULT_TITLE =
  'Car Rental in Nepal | Self Drive, SUV & With Driver — Nepal On Wheel';

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([key, value]) => {
      if (key !== 'content') el.setAttribute(key, value);
    });
    document.head.appendChild(el);
  }
  el.setAttribute('content', attrs.content);
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function buildCanonicalUrl(path = '/') {
  if (!path) return `${SITE_URL}/`;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (normalized === '/') return `${SITE_URL}/`;
  return `${SITE_URL}${normalized.replace(/\/+$/, '')}`;
}

export function resolveAbsoluteImageUrl(imagePath) {
  if (!imagePath) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  const normalized = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${SITE_URL}${normalized}`;
}

export function applySeo({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  canonicalPath = '/',
  keywords,
  image = DEFAULT_OG_IMAGE,
  type = 'website',
  robots = 'index, follow',
  jsonLd = null,
  jsonLdId = 'page-seo-jsonld',
} = {}) {
  if (typeof document === 'undefined') return;

  const canonicalUrl = buildCanonicalUrl(canonicalPath);
  const absoluteImage = resolveAbsoluteImageUrl(image);

  document.title = title;

  upsertMeta('meta[name="description"]', { name: 'description', content: description });
  if (keywords) {
    upsertMeta('meta[name="keywords"]', { name: 'keywords', content: keywords });
  }
  upsertMeta('meta[name="robots"]', { name: 'robots', content: robots });

  upsertLink('canonical', canonicalUrl);

  // Open Graph metadata (Facebook, WhatsApp, LinkedIn)
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title });
  upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description });
  upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
  upsertMeta('meta[property="og:type"]', { property: 'og:type', content: type });
  upsertMeta('meta[property="og:image"]', { property: 'og:image', content: absoluteImage });
  upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: SITE_NAME });
  upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: 'en_US' });

  // Twitter Card metadata
  upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: absoluteImage });

  // Optional structured data (JSON-LD)
  const existingScript = document.getElementById(jsonLdId);
  if (jsonLd) {
    const script = existingScript || document.createElement('script');
    script.id = jsonLdId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd);
    if (!existingScript) {
      document.head.appendChild(script);
    }
  } else if (existingScript) {
    existingScript.remove();
  }
}

export function removeSeoJsonLd(jsonLdId = 'page-seo-jsonld') {
  if (typeof document === 'undefined') return;
  const existingScript = document.getElementById(jsonLdId);
  if (existingScript) existingScript.remove();
}
