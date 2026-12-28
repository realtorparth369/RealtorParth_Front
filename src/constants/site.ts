/**
 * Verified public brand facts for Realtor Parth.
 * Keep this file limited to details confirmed on the live site or in the project brief.
 */

export const SITE_URL = 'https://realtorparth.ca';
export const SITE_NAME = 'Realtor Parth, The Real Estate Realist';
export const BRAND_SHORT = 'The Real Estate Realist';
export const PERSON_NAME = 'Parth Brahmbhatt';
export const PERSON_TITLE = 'REALTOR®';
export const BROKERAGE_NAME = 'Diamond Realty & Associates Ltd.';
export const BROKERAGE_URL = 'https://diamondre.ca/';
export const PHONE_DISPLAY = '(403) 439-1555';
export const PHONE_E164 = '+14034391555';
export const EMAIL = 'hello@realtorparth.ca';
export const LOCATION_LABEL = 'Airdrie, Alberta';
export const BROKERAGE_OFFICE =
  '#201, 811 Manning Rd NE, Calgary, AB T2E 7L4';
export const TAGLINE = 'Clarity. Confidence. No bad decisions.';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.webp`;
export const PERSON_IMAGE = `${SITE_URL}/parth-headshot-2026.jpg`;

export const SOCIAL_PROFILES = {
  facebook: 'https://www.facebook.com/profile.php?id=61580347083811',
  instagram: 'https://www.instagram.com/realtorparthca',
  google: 'https://share.google/BJbl7lSr7soTK3u6i',
} as const;

export const SAME_AS = [
  SOCIAL_PROFILES.facebook,
  SOCIAL_PROFILES.instagram,
  SOCIAL_PROFILES.google,
  BROKERAGE_URL,
];

export function absoluteUrl(path = '/'): string {
  if (!path || path === '/') return `${SITE_URL}/`;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function absoluteAssetUrl(src?: string): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//i.test(src)) return src;
  return `${SITE_URL}${src.startsWith('/') ? src : `/${src}`}`;
}

/** Always return a string origin, even if a config object is passed by mistake. */
export function asSiteOrigin(value: unknown, fallback = SITE_URL): string {
  if (typeof value === 'string' && /^https?:\/\//i.test(value)) {
    return value.replace(/\/$/, '');
  }

  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const nested = record.BASE_URL ?? record.API_URL ?? record.url;
    if (typeof nested === 'string' && /^https?:\/\//i.test(nested)) {
      return nested.replace(/\/$/, '');
    }
  }

  return fallback.replace(/\/$/, '');
}

export function plainTextExcerpt(value: unknown, maxLength = 160): string {
  if (typeof value !== 'string') return '';
  const text = value
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_>`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}…`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isPlaceholderCommunity(community: {
  community?: string;
  slug?: string;
  description?: string;
}): boolean {
  const haystack = `${community.community ?? ''} ${community.slug ?? ''} ${community.description ?? ''}`.toLowerCase();
  return (
    haystack.includes('demo slug') ||
    haystack.includes('demo name') ||
    haystack.includes('this demo content') ||
    /(^|\s)demo(\s|$)/.test(haystack)
  );
}

export function publicCommunitySlug(community: {
  community?: string;
  slug?: string;
  seo?: { metaTitle?: string };
}): string {
  const metaTitle = community.seo?.metaTitle?.trim() ?? '';
  if (metaTitle && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metaTitle) && !metaTitle.startsWith('demo')) {
    return metaTitle;
  }

  const fromName = slugify(community.community ?? '');
  if (fromName && fromName !== 'demo-name') return fromName;

  const fromSlug = slugify(community.slug ?? '');
  return fromSlug || 'community';
}
