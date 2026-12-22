UNBROKEN TECHNOLOGIES — PERFORMANCE OPTIMIZATION UPDATE
22 December 2026

This is a changed-files-only patch for the latest Unbroken Technologies Next.js project previously updated with Unbroken-Live-Fixes.zip. Extract the ZIP directly into the existing project root, preserving paths, and overwrite the matching files. Do not delete any other files. Back up or commit your current project first.

INSTALL / DEPLOY
1. Use Node.js 22 or 24 (sharp requires at least Node 20.9).
2. Run npm ci
3. Retain all existing Vercel environment variables. Ensure NEXT_PUBLIC_SITE_URL=https://www.unbroken-tech.in and keep your actual GA4, GTM and Clarity IDs. Do not copy test IDs from tests to production.
4. Run npm run typecheck, npm test, npm run build
5. Commit and push the changed files. Deploy to Vercel.
6. After deployment, validate GA4 Realtime, GTM Preview and Clarity recordings and run Google PageSpeed Insights for both mobile and desktop.

WHAT CHANGED
- Analytics: GA4 and GTM event queues are initialized early. Their libraries load after the page load/idle window or on first interaction, with a 3-second fallback. Clarity still initializes immediately. All existing IDs and named conversion handlers remain configurable. Short, non-interacting visits that leave before analytics libraries load may not be recorded.
- Products: generated product cover cards use a cached 800px WebP variant, prerendered at build and refreshed through ISR. CMS-supplied custom cover images retain the existing image path/behavior. The original full-resolution PNG sharing URLs are unchanged.
- Contact: both interactive Google Maps load as the visitor approaches the office section, with original directions links and fixed map space preserved.
- Common and content navigation: automatic background prefetching disabled on header and selected catalog, blog, location and case-study links; links still navigate normally.
- Footer: server-rendered layout; newsletter and tracked contact links remain interactive client components. The West Bengal location order and footer design are unchanged.
- No changes to database schema, API behavior, CSS, site content, animation styles, canonical or social metadata.

VERIFICATION (LOCAL PRODUCTION BUILD; NOT LIVE GOOGLE PSI)
- TypeScript typecheck: PASS.
- Vitest: 22 tests passed across 7 files.
- Next.js production build: PASS.
- Local HTTP smoke across 94 URLs: 94 HTTP 200, one H1 and expected canonical for each, correct analytics bootstrap included on each.
- Product image request test: all 8 WebP and original PNG endpoints HTTP 200. 1,003,695 bytes of original generated PNGs vs 99,806 bytes of optimized generated WebP cards (90.06% smaller than original PNGs, not a claim about prior browser-transferred optimized image bytes).
- Mobile browser smoke: analytics library requests intercepted with test stubs, both maps deferred above the fold and loaded when scrolled to, directions links preserved, newsletter POST mocked successfully, West Bengal last, zero page exceptions.
- Tracking providers and Supabase credentials were not used for real submissions. Existing live tracking must be checked after deployment. No live Performance/Accessibility/Best Practices/SEO score is claimed for this patch.

FILES
package-lock.json
package.json
src/app/(website)/[slug]/page.tsx
src/app/(website)/blog/[slug]/page.tsx
src/app/(website)/case-studies/page.tsx
src/app/(website)/contact/page.tsx
src/app/(website)/products/page.tsx
src/app/og/product/[slug]/route.tsx
src/app/og/product-card/[slug]/route.ts
src/components/analytics/AnalyticsScripts.tsx
src/components/website/DeferredMap.tsx
src/components/website/Footer.tsx
src/components/website/FooterContactLink.tsx
src/components/website/FooterNewsletter.tsx
src/components/website/Header.tsx
src/components/website/IndustriesGrid.tsx
src/lib/analytics/bootstrap.ts
src/lib/seo/product-card.tsx
tests/unit/analytics-bootstrap.test.ts
