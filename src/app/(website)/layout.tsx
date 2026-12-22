import { ScrollReveals } from '@/components/website/ScrollReveals';
import React, { Suspense } from 'react';
import { WebsiteHeader } from '@/components/website/Header';
import { WebsiteFooter } from '@/components/website/Footer';
import { FloatingBackToTop } from '@/components/website/FloatingBackToTop';
import { FloatingWhatsAppButton } from '@/components/website/FloatingWhatsAppButton';
import { NavigationProgress } from '@/components/website/NavigationProgress';
import {
  getPublicCompanySettings,
  getPublishedProducts,
  getPublishedServices,
} from '@/lib/cms/queries';

import { VERIFIED_CITY_SLUGS } from '@/data/verified-catalog';

const footerLocations = [
  ...VERIFIED_CITY_SLUGS.filter(({ city }) => city !== 'West Bengal'),
  ...VERIFIED_CITY_SLUGS.filter(({ city }) => city === 'West Bengal'),
].map(({ city, slug }) => ({ city, slug }));

export const revalidate = 300;

export default async function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [company, services, products] = await Promise.all([
    getPublicCompanySettings(),
    getPublishedServices(),
    getPublishedProducts(),
  ]);

  // Keep full CMS records on the server. Only navigation fields travel to the browser.
  const navServices = services.slice(0, 12).map(({ slug, title, shortTitle, tagline }) =>
    ({ slug, title, shortTitle, tagline }));
  const navProducts = products.map(({ slug, name, shortName, tagline }) =>
    ({ slug, name, shortName, tagline }));

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      <WebsiteHeader services={navServices} products={navProducts} />
      <main className="flex-1">{children}</main>
      <WebsiteFooter year={new Date().getUTCFullYear()} footerLocations={footerLocations} company={company} services={navServices} products={navProducts} />
      <FloatingWhatsAppButton whatsappNumber={company.whatsapp || company.phone} />
      <ScrollReveals />
      <FloatingBackToTop />
    </div>
  );
}
