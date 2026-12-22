'use client';

import { useEffect, useRef, useState } from 'react';

export function DeferredMap({ title, src }: { title: string; src: string }) {
  const target = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = target.current;
    if (!node || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    // Native lazy loading can fetch large map runtimes long before the user
    // reaches the section. Start them only when the office cards are nearby.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '350px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const frame = (
    <iframe
      title={title}
      src={src}
      className="h-full w-full border-0"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );

  return (
    <div ref={target} className="h-full w-full">
      {visible ? frame : null}
      <noscript>{frame}</noscript>
    </div>
  );
}
