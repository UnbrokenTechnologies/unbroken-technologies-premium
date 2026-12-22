import { expect, it } from 'vitest';
import { runInNewContext } from 'node:vm';
import { buildAnalyticsBootstrap } from '@/lib/analytics/bootstrap';

function environment() {
  const scripts: { id: string; src: string }[] = [];
  const listeners = new Map<string, () => void>();
  const timers = new Map<number, () => void>();
  let token = 0;
  const window = {
    dataLayer: [] as unknown[],
    gtag: undefined as undefined | ((...args: unknown[]) => void),
    clarity: undefined as undefined | ((...args: unknown[]) => void),
    addEventListener: (e: string, cb: () => void) => listeners.set(e, cb),
    removeEventListener: (e: string) => listeners.delete(e),
    setTimeout: (cb: () => void) => { timers.set(++token, cb); return token; },
    clearTimeout: (id: number) => timers.delete(id),
    requestIdleCallback: (cb: () => void) => { timers.set(++token, cb); return token; },
    cancelIdleCallback: (id: number) => timers.delete(id),
  };
  const document = {
    readyState: 'loading',
    getElementById: (id: string) => scripts.find(s => s.id === id),
    createElement: () => ({}),
    head: { appendChild: (s: { id: string; src: string }) => scripts.push(s) },
  };
  return { window, document, scripts, listeners, timers };
}

it('queues GA4 and GTM before downloading them, while preserving immediate Clarity', () => {
  const env = environment();
  const { window, scripts, listeners } = env;
  const js = buildAnalyticsBootstrap({ gaId: 'G-TEST123456', gtmId: 'GTM-TEST123', clarityId: 'test123456' });
  runInNewContext(js, env);
  expect(scripts.map(x => x.id)).toEqual(['ms-clarity-library']);
  expect(window.dataLayer).toHaveLength(3);
  window.gtag?.('event', 'generate_lead', { form_type: 'contact' });
  expect(Array.from(window.dataLayer[3] as ArrayLike<unknown>)[1]).toBe('generate_lead');
  listeners.get('pointerdown')?.();
  expect(scripts.map(x => x.id)).toEqual(['ms-clarity-library', 'ga4-library', 'gtm-library']);
  runInNewContext(js, env);
  expect(scripts).toHaveLength(3);
});

it('loads Google even without user interaction and independently supports Clarity-only', () => {
  const env = environment();
  runInNewContext(buildAnalyticsBootstrap({ gaId: 'G-TEST123456' }), env);
  env.listeners.get('load')?.();
  Array.from(env.timers.values()).at(-1)?.();
  expect(env.scripts.map(s => s.id)).toEqual(['ga4-library']);
  const clarityOnly = environment();
  runInNewContext(buildAnalyticsBootstrap({ clarityId: 'test123456' }), clarityOnly);
  expect(clarityOnly.scripts.map(s => s.id)).toEqual(['ms-clarity-library']);
  expect(clarityOnly.timers.size).toBe(0);
});
