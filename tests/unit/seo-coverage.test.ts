import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { VERIFIED_CITY_SLUGS } from '@/data/verified-catalog';

function collectPages(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectPages(full));
    } else if (entry.name === 'page.tsx') {
      results.push(full);
    }
  }
  return results;
}

describe('Public Website SEO Coverage', () => {
  const websiteDir = path.join(process.cwd(), 'src', 'app', '(website)');
  const pages = collectPages(websiteDir);

  it('covers all 31 public routes with generateMetadata and buildPageMetadata', () => {
    expect(pages.length).toBeGreaterThanOrEqual(31);
    for (const file of pages) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content, `${file} missing generateMetadata`).toMatch(/export\s+(async\s+)?function\s+generateMetadata/);
      expect(content, `${file} missing buildPageMetadata`).toContain('buildPageMetadata');

      if (!file.endsWith(path.join('projects', 'page.tsx'))) {
        const hasSchema = content.includes('<JsonLd') || content.includes('application/ld+json');
        expect(hasSchema, `${file} missing structured data JSON-LD`).toBe(true);
      }
    }
  });

  it('provides rich unique SEO content for all 8 local city pages', () => {
    expect(VERIFIED_CITY_SLUGS.length).toBe(8);
    for (const city of VERIFIED_CITY_SLUGS) {
      expect(city.introParagraphs.length).toBeGreaterThanOrEqual(2);
      expect(city.localAreas.length).toBeGreaterThanOrEqual(4);
      expect(city.localBusinessNeeds.length).toBeGreaterThanOrEqual(4);
      expect(city.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });
});
