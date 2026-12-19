import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseConfigured } from '@/config/env';
import { LEGACY_SEO_ALIASES } from '@/config/brand';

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
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Redirect authenticated admin away from /admin/login
  if (pathname === '/admin/login' && user) {
    const dashUrl = request.nextUrl.clone();
    dashUrl.pathname = '/admin/dashboard';
    return NextResponse.redirect(dashUrl);
  }

  // Check database-configured 301/302 redirects for public routes
  if (!pathname.startsWith('/admin') && !pathname.startsWith('/api') && !pathname.startsWith('/_next')) {
    try {
      const redirectResult = await Promise.race([
        supabase
          .from('redirects')
          .select('destination_path, status_code')
          .eq('source_path', normalizedPath)
          .eq('is_active', true)
          .maybeSingle(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
      ]);
      const redirectRow = redirectResult && 'data' in redirectResult ? redirectResult.data : null;

      if (redirectRow?.destination_path) {
        const dest = redirectRow.destination_path.startsWith('http')
          ? redirectRow.destination_path
          : new URL(redirectRow.destination_path, request.url).toString();
        return NextResponse.redirect(dest, redirectRow.status_code || 301);
      }
    } catch {
      // Ignore redirect lookup errors so public pages stay fast
    }
  }

  return response;
}
