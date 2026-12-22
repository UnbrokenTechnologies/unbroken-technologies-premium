'use client';

import type { ReactNode } from 'react';
import { trackConversionEvent } from '@/lib/analytics/events';

export function FooterContactLink({
  href, eventName, className, children,
}: {
  href: string;
  eventName: 'email_click' | 'phone_click';
  className: string;
  children: ReactNode;
}) {
  return (
    <a href={href} className={className}
      onClick={() => trackConversionEvent(eventName, { location: 'footer' })}>
      {children}
    </a>
  );
}
