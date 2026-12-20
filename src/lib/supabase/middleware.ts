import { createClient } from '@supabase/supabase-js';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseConfigured } from '@/config/env';
import { LEGACY_SEO_ALIASES } from '@/config/brand';

interface CachedRedirectTarget {
  destination: string;
  statusCode: number;
}

const REDIRECT_CACHE_TTL_MS = 60_000;
let cachedRedirects: Map<string, CachedRedirectTarget> | null = null;
let cachedRedirectsAt = 0;
let redirectsInFlight: Promise<Map<string, CachedRedirectTarget>> | null = null;

async function getActiveRedirectsMap(): Promise<Map<string, CachedRedirectTarget>> {
  const now = Date.now();
  if (cachedRedirects && now - cachedRedirectsAt < REDIRECT_CACHE_TTL_MS) {
    return cachedRedirects;
  }

  if (redirectsInFlight) {
    return redirectsInFlight;
  }

  redirectsInFlight = (async () => {
    try {
      const client = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        }
      );

      const queryPromise = client
        .from('redirects')
        .select('source_path, destination_path, status_code')
        .eq('is_active', true);

      const result = await Promise.race([
        queryPromise,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);

      const nextMap = new Map<string, CachedRedirectTarget>();
      if (result && 'data' in result && Array.isArray(result.data)) {
        for (const row of result.data) {
          if (row.source_path && row.destination_path) {
            nextMap.set(String(row.source_path), {
              destination: String(row.destination_path),
              statusCode: Number(row.status_code || 301),
            });
          }
        }
        cachedRedirects = nextMap;
        cachedRedirectsAt = Date.now();
      } else if (!cachedRedirects) {
        cachedRedirects = nextMap;
        cachedRedirectsAt = Date.now() - REDIRECT_CACHE_TTL_MS + 10_000;
      }

      return cachedRedirects;
    } catch {
      return cachedRedirects || new Map<string, CachedRedirectTarget>();
    } finally {
      redirectsInFlight = null;
    }
  })();

  return redirectsInFlight;
}

export async function handleMiddleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const normalizedPath = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';

  // 1. Fast static legacy SEO 301 redirects
  const legacyTarget = LEGACY_SEO_ALIASES[normalizedPath];
  if (legacyTarget) {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = legacyTarget;
    targetUrl.search = search;
    return NextResponse.redirect(targetUrl, 301);
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  if (!isSupabaseConfigured()) {
    return response;
  }

  // 2. Only run auth session verification on /admin routes.
  // Public pages skip auth.getUser() to eliminate unnecessary network latency on every navigation.
  if (pathname.startsWith('/admin')) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Protect /admin/* except /admin/login
    if (pathname !== '/admin/login' && !user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Redirect authenticated admin away from /admin/login
    if (pathname === '/admin/login' && user) {
      const dashUrl = request.nextUrl.clone();
      dashUrl.pathname = '/admin/dashboard';
      return NextResponse.redirect(dashUrl);
    }

    return response;
  }

  // 3. Check cached database-configured 301/302 redirects for public routes
  if (!pathname.startsWith('/api') && !pathname.startsWith('/_next')) {
    const redirectsMap = await getActiveRedirectsMap();
    const redirectRow = redirectsMap.get(normalizedPath);
    if (redirectRow?.destination) {
      const dest = redirectRow.destination.startsWith('http')
        ? redirectRow.destination
        : new URL(redirectRow.destination, request.url).toString();
      return NextResponse.redirect(dest, redirectRow.statusCode);
    }
  }

  return response;
}
