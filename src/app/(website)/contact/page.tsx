import React from 'react';
import type { Metadata } from 'next';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { EnquiryForm } from '@/components/website/EnquiryForm';
import { getPublicCompanySettings, getPublishedServices } from '@/lib/cms/queries';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact Unbroken Technologies in Kolkata or Medinipur(W) to discuss custom software, ERP, CRM, web, or mobile projects.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const [company, services] = await Promise.all([
    getPublicCompanySettings(),
    getPublishedServices(),
  ]);

  return (
    <>
      <PageBanner
        eyebrow="Get In Touch"
        title="Let's Discuss Your Technology Goals"
        description="Share your requirements and our engineering team will respond within 24 business hours."
        breadcrumbs={[{ label: 'Contact Us' }]}
      />

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 enterprise-card p-6 sm:p-8">
            <h2 className="font-heading text-2xl font-bold text-ink-heading mb-6">
              Send Us a Message
            </h2>
            <EnquiryForm
              mode="contact"
              options={services.map((s) => s.title)}
              submitLabel="Send Message"
            />
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="enterprise-card p-6 space-y-4">
              <h3 className="font-heading text-lg font-bold text-ink-heading">Direct Channels</h3>
              <div className="space-y-3 text-sm text-ink-body">
                <a href={`mailto:${company.email}`} className="flex items-center gap-3 hover:text-brand-royal">
                  <Mail className="h-5 w-5 text-brand-cyan shrink-0" />
                  <span>{company.email}</span>
                </a>
                <a href={`tel:${company.phone.replace(/\s+/g, '')}`} className="flex items-center gap-3 hover:text-brand-royal">
                  <Phone className="h-5 w-5 text-brand-cyan shrink-0" />
                  <span>{company.phone}</span>
                </a>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-brand-cyan shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-ink-heading">Corporate Office</div>
                    <div>{company.corporate_address}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-brand-purple shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-ink-heading">Registered Office</div>
                    <div>{company.registered_address}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="enterprise-card p-6 bg-surface-light">
              <div className="flex items-center gap-2 font-heading text-base font-bold text-ink-heading mb-3">
                <Clock className="h-4 w-4 text-brand-cyan" /> Office Hours (IST)
              </div>
              <ul className="space-y-1.5 text-sm text-ink-body">
                <li>{company.business_hours?.weekdays}</li>
                <li>{company.business_hours?.saturday}</li>
                <li>{company.business_hours?.sunday}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
