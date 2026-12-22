import { analyticsIds } from '@/lib/analytics/ids';
import { buildAnalyticsBootstrap } from '@/lib/analytics/bootstrap';
import Script from 'next/script';

interface AnalyticsScriptsProps {
  gaId?: string | null;
  gtmId?: string | null;
  clarityId?: string | null;
}

export function AnalyticsScripts(props: AnalyticsScriptsProps) {
  const ids = analyticsIds(props);
  if (!ids.gaId && !ids.gtmId && !ids.clarityId) return null;
  return (
    <Script id="analytics-bootstrap" strategy="beforeInteractive">
      {buildAnalyticsBootstrap(ids)}
    </Script>
  );
}
