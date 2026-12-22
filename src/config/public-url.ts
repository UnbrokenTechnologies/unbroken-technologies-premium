// Use a stable public origin for SEO, even when a local .env was deployed.
const deployment = 'https://unbroken-technologies-premium.vercel.app';

function isPublic(url: URL) {
  const host = url.hostname.replace(/\.$/, '');
  return url.protocol === 'https:' && !url.username && !url.password &&
    !/^(?:localhost|.*\.localhost|127\..*|0\.0\.0\.0|\[::1\]|\[::\])$/i.test(host);
}

export function resolveOrigin(value?: string) {
  try {
    const url = new URL(value || deployment);
    return isPublic(url) ? url.origin : deployment;
  } catch {
    return deployment;
  }
}

export const SITE_URL = resolveOrigin(process.env.NEXT_PUBLIC_SITE_URL);

// Ignore malformed values and repair local URLs stored in the SEO manager.
export function publicUrl(value: string, fallback: string): string {
  try {
    const url = new URL(value, SITE_URL);
    if (isPublic(url)) return url.href;
    if (['http:', 'https:'].includes(url.protocol)) {
      return SITE_URL + url.pathname + url.search + url.hash;
    }
  } catch {
    // Use the known page or default image below.
  }
  return new URL(fallback, SITE_URL).href;
}
