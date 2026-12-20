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

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      <WebsiteHeader services={services} products={products} />
      <main className="flex-1">{children}</main>
      <WebsiteFooter company={company} services={services} products={products} />
      <FloatingWhatsAppButton whatsappNumber={company.whatsapp || company.phone} />
      <FloatingBackToTop />
    </div>
  );
}
