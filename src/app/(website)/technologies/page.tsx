import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/website/PageBanner';
import { TechStackTabs } from '@/components/website/HomeSections';

export const metadata: Metadata = {
  title: 'Technologies',
  description: 'Modern software stack: Next.js, React, TypeScript, Node.js, PostgreSQL, Supabase, Flutter, React Native, AWS, and Vercel.',
  alternates: { canonical: '/technologies' },
};

export default function TechnologiesPage() {
  return (
    <>
      <PageBanner
        eyebrow="Engineering Stack"
        title="Technologies Powering Our Platforms"
        description="We choose proven, maintainable technologies backed by strong typing, transactional databases, and modern cloud infrastructure."
        breadcrumbs={[{ label: 'Technologies' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <TechStackTabs />
        </div>
      </section>
    </>
  );
}
