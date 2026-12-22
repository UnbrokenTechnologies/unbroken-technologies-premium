'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function ScrollReveals() {
  const path = usePathname();
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const waiting = new WeakSet<Element>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          waiting.add(entry.target);
          continue;
        }
        observer.unobserve(entry.target);
        if (waiting.has(entry.target) && entry.boundingClientRect.top > 0) entry.target.classList.add('reveal-enter');
      }
    }, { rootMargin: '0px 0px 50px 0px' });
    document.querySelectorAll('[data-reveal], [data-fx="grid"]').forEach(node => {
      observer.observe(node);
    });
    return () => observer.disconnect();
  }, [path]);
  return null;
}
