import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getPublishedProducts } from '@/lib/cms/queries';

export const metadata: Metadata = {
  title: 'Software Products',
  description:
    'Enterprise Resource Planning (ERP), CRM, Retail, POS Billing, Inventory, HRMS, Payroll, and School Management software products by Unbroken Technologies.',
  alternates: { canonical: '/products' },
};

export default async function ProductsPage() {
  const products = await getPublishedProducts();

  return (
    <>
      <PageBanner
        eyebrow="Enterprise Software Products"
        title="Ready-to-Deploy Business Software Suites"
        description="Modular, GST-ready, role-governed business software built for real Indian and global operational workflows."
        breadcrumbs={[{ label: 'Products' }]}
      >
        <Button asChild variant="brand">
          <Link href="/request-demo">
            Request Product Demo <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div key={product.slug} className="enterprise-card enterprise-card-hover flex flex-col justify-between p-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="purple">{product.category}</Badge>
                  <span className="text-xs font-semibold text-brand-royal">{product.shortName}</span>
                </div>
                <h2 className="mt-4 font-heading text-xl font-bold text-ink-heading">
                  {product.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-body">{product.overview}</p>
              </div>
              <div className="mt-6 pt-5 border-t border-surface-border flex items-center justify-between gap-3">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/products/${product.slug}`}>View Details</Link>
                </Button>
                <Link
                  href={`/request-demo?product=${encodeURIComponent(product.name)}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-royal hover:underline"
                >
                  Book Demo <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
