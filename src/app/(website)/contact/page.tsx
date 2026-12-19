import React from 'react';
import type { Metadata } from 'next';
import { Mail, Phone, MapPin, Clock, ExternalLink, Building2 } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EnquiryForm } from '@/components/website/EnquiryForm';
import { getPublicCompanySettings, getPublishedServices } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/contact',
    title: 'Contact Us',
    description:
      'Contact Unbroken Technologies in Kolkata or Medinipur(W) to discuss custom software, ERP, CRM, web, or mobile projects.',
    keywords: ['Contact Unbroken Technologies', 'Software Company Kolkata Phone', 'Salt Lake City IT Office'],
  });
}

export default async function ContactPage() {
  const [company, services] = await Promise.all([
    getPublicCompanySettings(),
    getPublishedServices(),
  ]);

  const offices = [
    {
      label: 'Corporate Office — Kolkata',
      badge: 'Salt Lake City',
      address: company.corporate_address,
      mapEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(
        company.corporate_address || 'Globsyn Crystal Building, EP Block, Salt Lake City, Kolkata, 700091'
      )}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
      directionsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        company.corporate_address || 'Globsyn Crystal Building, EP Block, Salt Lake City, Kolkata, 700091'
      )}`,
      hours: company.business_hours?.weekdays || 'Monday – Friday: 9:00 AM – 6:00 PM IST',
    },
    {
      label: 'Registered Office — Medinipur(W)',
      badge: 'Headquarters',
      address: company.registered_address,
      mapEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(
        `Unbroken Technologies, ${company.registered_address || 'Adalpur, Mohanpur, Medinipur(W), 721436, WB, INDIA'}`
      )}&t=&z=15&ie=UTF8&iwloc=A&output=embed`,
      directionsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `Unbroken Technologies, ${company.registered_address || 'Adalpur, Mohanpur, Medinipur(W), 721436, WB, INDIA'}`
      )}`,
      hours: company.business_hours?.saturday || 'Saturday: 9:00 AM – 5:00 PM IST',
    },
  ];

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Contact Unbroken Technologies',
            description:
              'Contact Unbroken Technologies in Kolkata or Medinipur(W) to discuss custom software, ERP, CRM, web, or mobile projects.',
            path: '/contact',
            type: 'ContactPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Contact Us', path: '/contact' },
          ]),
        ]}
      />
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

      {/* Office Locations & Interactive Maps */}
      <section className="border-t border-surface-border bg-surface-light py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <Badge variant="brand">Visit Our Offices</Badge>
            <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading">
              Our West Bengal Office Locations
            </h2>
            <p className="mt-2 text-base text-ink-body">
              Connect with our engineering and operations teams at our Corporate Office in Salt Lake
              City, Kolkata or our Registered Office in Medinipur(W).
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {offices.map((office) => (
              <div
                key={office.label}
                className="enterprise-card overflow-hidden bg-white flex flex-col justify-between"
              >
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-heading text-xl font-bold text-ink-heading">
                      <Building2 className="h-5 w-5 text-brand-cyan shrink-0" />
                      <span>{office.label}</span>
                    </div>
                    <Badge variant="outline">{office.badge}</Badge>
                  </div>
                  <p className="text-sm text-ink-body leading-relaxed flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-brand-purple shrink-0 mt-0.5" />
                    <span>{office.address}</span>
                  </p>
                  <p className="text-xs text-ink-body flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-brand-cyan shrink-0" />
                    <span>{office.hours}</span>
                  </p>
                </div>

                <div className="border-y border-surface-border bg-slate-100 h-72 w-full">
                  <iframe
                    title={`${office.label} Map`}
                    src={office.mapEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>

                <div className="p-4 px-6 flex flex-wrap items-center justify-between gap-3 bg-white">
                  <span className="text-xs text-ink-body">
                    {company.phone} • {company.email}
                  </span>
                  <Button asChild variant="outline" size="sm">
                    <a href={office.directionsUrl} target="_blank" rel="noopener noreferrer">
                      Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
