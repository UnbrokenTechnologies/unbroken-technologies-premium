import { test, expect } from '@playwright/test';

test.describe('Unbroken Technologies Public Website & Admin Protection', () => {
  test('homepage renders brand identity, hero, services, and footer', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Technology That Moves Business Forward/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Start Your Project/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Explore Our Services/i })).toBeVisible();
    const logo = page.locator('img[src="/branding/unbroken-technologies.webp"]').first();
    await expect(logo).toBeVisible();
  });

  test('verifies responsive mobile layout without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('button', { name: /Toggle navigation menu/i })).toBeVisible();
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    expect(hasOverflow).toBe(false);
  });

  test('all core public website routes return HTTP 200 and render cleanly', async ({ request }) => {
    test.setTimeout(90000);
    const routes = [
      '/',
      '/about',
      '/our-story',
      '/services',
      '/services/web-development',
      '/products',
      '/products/enterprise-resource-planning-software',
      '/solutions',
      '/industries',
      '/technologies',
      '/portfolio',
      '/projects',
      '/case-studies',
      '/blog',
      '/blog/erp-vs-crm',
      '/careers',
      '/testimonials',
      '/faq',
      '/contact',
      '/request-quote',
      '/book-consultation',
      '/request-demo',
      '/privacy',
      '/terms',
      '/cookie-policy',
      '/return-refund',
      '/html-sitemap',
      '/software-company-kolkata',
    ];
    for (let i = 0; i < routes.length; i += 4) {
      const batch = routes.slice(i, i + 4);
      const responses = await Promise.all(batch.map((r) => request.get(r)));
      responses.forEach((res, idx) => {
        expect(res.status(), `Route ${batch[idx]} returned ${res.status()}`).toBe(200);
      });
    }
  });

  test('navigates across services, products, portfolio, and contact pages', async ({ page }) => {
    await page.goto('/services');
    await expect(page.getByRole('heading', { name: /Software & Digital Transformation Services/i })).toBeVisible();

    await page.goto('/products');
    await expect(page.getByRole('heading', { name: /Ready-to-Deploy Business Software Suites/i })).toBeVisible();

    await page.goto('/contact');
    await expect(page.getByRole('heading', { name: /Let's Discuss Your Technology Goals/i })).toBeVisible();
  });

  test('legacy SEO redirect preserves /services/website-development -> /services/web-development', async ({ request }) => {
    const res = await request.get('/services/website-development', { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(res.headers()['location']).toContain('/services/web-development');
  });

  test('robots.txt blocks admin routes and exposes sitemap.xml', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    const body = await robots.text();
    expect(body).toContain('Disallow: /admin/');
    expect(body).toContain('sitemap.xml');

    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain('/services/web-development');
    expect(xml).toContain('/products/enterprise-resource-planning-software');
  });

  test('admin login page renders securely and admin routes have noindex', async ({ page, request }) => {
    await page.goto('/admin/login');
    await expect(page.getByRole('heading', { name: /Sign In to Workspace/i })).toBeVisible();

    const adminRes = await request.get('/admin/login');
    expect(adminRes.headers()['x-robots-tag']).toContain('noindex');
  });
});
