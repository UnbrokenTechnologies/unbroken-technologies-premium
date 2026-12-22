import { describe, it, expect } from 'vitest';
import { resolveOrigin, publicUrl, SITE_URL } from '@/config/public-url';

describe('Public metadata links', () => {
  it('never publishes local development URLs', () => {
    for (const value of ['http://localhost:3000', 'https://127.0.0.1', 'https://[::1]', 'invalid', undefined]) {
      expect(resolveOrigin(value)).toBe('https://unbroken-technologies-premium.vercel.app');
    }
    expect(publicUrl('http://localhost:3000/about', '/')).toBe(SITE_URL + '/about');
  });
  it('supports a production domain and external CMS images', () => {
    expect(resolveOrigin('https://www.unbroken-tech.in/')).toBe('https://www.unbroken-tech.in');
    expect(publicUrl('https://cdn.example.org/cover.jpg', '/')).toBe('https://cdn.example.org/cover.jpg');
    expect(publicUrl('javascript:void(0)', '/about')).toBe(SITE_URL + '/about');
  });
});
