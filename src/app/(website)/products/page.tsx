import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProductIcon } from '@/components/website/ProductIcon';
import { getPublishedProducts } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/products',
    title: 'Software Products',
    description:
      'Enterprise Resource Planning (ERP), CRM, Retail, POS Billing, Inventory, HRMS, Payroll, and School Management software products by Unbroken Technologies.',
    keywords: [
      'ERP Software India',
      'CRM Software',
      'POS Billing Software',
      'Inventory Management Software',
      'HRMS Payroll Software',
      'School Management Software',
    ],
  });
}

export default async function ProductsPage() {
  const products = await getPublishedProducts();

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Enterprise Software Products — Unbroken Technologies',
            description:
              'Enterprise Resource Planning (ERP), CRM, Retail, POS Billing, Inventory, HRMS, Payroll, and School Management software products by Unbroken Technologies.',
            path: '/products',
            type: 'CollectionPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products' },
          ]),
        ]}
      />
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
          {products.map((product, index) => {
            const original = product.coverImageUrl || `/og/product/${product.slug}`;
            const generated = original === `/og/product/${product.slug}`;
            return (
              <div key={product.slug} className="group enterprise-card enterprise-card-hover overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-surface-border bg-navy-deep">
                    <Image
                      src={generated ? `/og/product-card/${product.slug}` : original}
                      alt={product.name}
                      width={640}
                      height={360}
                      priority={index === 0}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      quality={72}
                      sizes="(min-width: 1440px) 442px, (min-width: 1024px) calc((100vw - 112px) / 3), (min-width: 768px) calc((100vw - 72px) / 2), calc(100vw - 32px)"
                      unoptimized={generated || Boolean(product.coverImageUrl && !/^\/(images|og)\//.test(product.coverImageUrl))}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-navy-deep/90 text-brand-cyan shadow-sm">
                      <ProductIcon iconName={product.iconName} className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="p-7 pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="purple">{product.category}</Badge>
                      <span className="text-xs font-semibold text-brand-royal">{product.shortName}</span>
                    </div>
                    <h2 className="mt-3 font-heading text-xl font-bold text-ink-heading">
                      {product.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-body">{product.overview}</p>
                  </div>
                </div>
                <div className="m-7 mt-6 pt-5 border-t border-surface-border flex items-center justify-between gap-3">
                  <Button asChild variant="outline" size="sm">
                    <Link prefetch={false} href={`/products/${product.slug}`}>View Details</Link>
                  </Button>
                  <Link
                    prefetch={false}
                    href={`/request-demo?product=${encodeURIComponent(product.name)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-royal hover:underline"
                  >
                    Book Demo <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
