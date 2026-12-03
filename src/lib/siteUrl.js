// The custom domain is not connected yet, so the Vercel address is canonical.
const FALLBACK_SITE_URL = 'https://smart-nest-mu.vercel.app';

/**
 * Returns an absolute origin for canonical URLs and metadata.
 * Handles values like "smart-nest-mu.vercel.app" from hosting dashboards as
 * well as full URLs like "https://smartnest.co.ke".
 */
export function normalizeSiteUrl(value) {
  const raw = (value || '').trim();
  if (!raw) return FALLBACK_SITE_URL;

  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  try {
    return new URL(withProtocol).origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export const siteUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
