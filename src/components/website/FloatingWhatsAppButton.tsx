'use client';

import React from 'react';
import { trackConversionEvent } from '@/lib/analytics/events';
import { BRAND } from '@/config/brand';

export function FloatingWhatsAppButton({ whatsappNumber }: { whatsappNumber?: string | null }) {
  const digits = (whatsappNumber || BRAND.whatsapp).replace(/\D/g, '');
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    'Hello Unbroken Technologies, I would like to discuss a software or website project.'
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackConversionEvent('whatsapp_click', { location: 'floating_button' })}
      aria-label="Chat on WhatsApp"
      className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#08764D] py-2 pl-2 pr-4 sm:py-2.5 sm:pl-2.5 sm:pr-5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-600/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#05603E] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08764D] focus-visible:ring-offset-2"
    >
      <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#08764D]">
        <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-[18px] sm:w-[18px] fill-current" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2m5.52 14.01c-.24.67-1.38 1.28-1.91 1.36-.48.07-1.09.1-1.76-.11-.41-.13-.94-.31-1.62-.6-2.85-1.23-4.71-4.1-4.85-4.29-.14-.19-1.16-1.54-1.16-2.94 0-1.4.73-2.09.99-2.37.26-.29.57-.36.76-.36h.55c.17 0 .41-.07.64.49.24.57.81 1.98.88 2.12.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.29-.12.57.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.41.29.14.45.12.62-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.64-.14.26.1 1.67.79 1.95.93.29.14.48.21.55.33.07.12.07.69-.17 1.36z" />
        </svg>
      </span>
      <span className="tracking-tight whitespace-nowrap">Chat on WhatsApp</span>
      <span
        aria-hidden="true"
        className="absolute -top-0.5 right-1 h-3.5 w-3.5 rounded-full bg-[#6EE7B7] ring-2 ring-white"
      />
    </a>
  );
}
