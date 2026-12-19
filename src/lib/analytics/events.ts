'use client';

export type ConversionEventName =
  | 'generate_lead'
  | 'quote_request'
  | 'consultation_booking'
  | 'product_demo_request'
  | 'whatsapp_click'
  | 'phone_click'
  | 'email_click'
  | 'brochure_download';

/**
 * Dispatches anonymized conversion events to GA4 / GTM without any PII or financial values.
 */
export function trackConversionEvent(
  eventName: ConversionEventName,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === 'undefined') return;
  const safeParams = params
    ? Object.fromEntries(
        Object.entries(params).filter(
          ([k]) => !['email', 'phone', 'name', 'mobile', 'gstin', 'pan', 'amount'].includes(k.toLowerCase())
        )
      )
    : {};

  const win = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Array<Record<string, unknown>>;
  };

  if (typeof win.gtag === 'function') {
    win.gtag('event', eventName, safeParams);
  }
  if (Array.isArray(win.dataLayer)) {
    win.dataLayer.push({ event: eventName, ...safeParams });
  }
}
