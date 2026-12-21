import { BRAND } from '@/config/brand';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

const orgSchema = {
  '@type': 'Organization',
  name: BRAND.name,
  url: BRAND.website,
  logo: `${BRAND.website}${BRAND.logoPng}`,
  email: BRAND.email,
  telephone: BRAND.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Globsyn Crystal Building, EP Block, Salt Lake City',
    addressLocality: 'Kolkata',
    addressRegion: 'West Bengal',
    postalCode: '700091',
    addressCountry: 'IN',
  },
};

/**
 * Generates Schema.org BreadcrumbList JSON-LD for public detail pages.
 */
export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith('http') ? item.path : `${BRAND.website}${item.path}`,
    })),
  };
}

/**
 * Generates Schema.org FAQPage JSON-LD when verified FAQ items exist.
 */
export function buildFaqJsonLd(faqs: FaqEntry[]) {
  if (!faqs || faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * Generates Schema.org Service JSON-LD for individual service landing pages.
 */
export function buildServiceJsonLd(input: {
  title: string;
  description: string;
  category: string;
  slug: string;
  features?: string[];
  location?: string;
  basePath?: '/services' | '/industries';
}) {
  const prefix = input.location ? '' : input.basePath || '/services';
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: input.title,
    serviceType: input.category,
    description: input.description,
    url: `${BRAND.website}${prefix}/${input.slug}`,
    provider: orgSchema,
    areaServed: [
      ...(input.location === 'West Bengal' ? [] : [{ '@type': 'City', name: input.location || 'Kolkata' }]),
      { '@type': 'State', name: 'West Bengal' },
      { '@type': 'Country', name: 'India' },
    ],
    hasOfferCatalog: input.features?.length
      ? {
          '@type': 'OfferCatalog',
          name: `${input.title} Capabilities`,
          itemListElement: input.features.map((f) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: f },
          })),
        }
      : undefined,
  };
}

/**
 * Generates Schema.org SoftwareApplication JSON-LD for individual product pages.
 */
export function buildSoftwareProductJsonLd(input: {
  name: string;
  description: string;
  category: string;
  slug: string;
  featureList?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: input.name,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: input.category,
    operatingSystem: 'Web, Cloud, Windows, macOS, Linux',
    description: input.description,
    url: `${BRAND.website}/products/${input.slug}`,
    featureList: input.featureList,
    provider: orgSchema,
  };
}

/**
 * Generates Schema.org CreativeWork JSON-LD for individual project/case study pages.
 */
export function buildProjectCaseStudyJsonLd(input: {
  title: string;
  description: string;
  industry: string;
  serviceCategory: string;
  slug: string;
  keywords: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: input.title,
    headline: input.title,
    description: input.description,
    genre: input.serviceCategory,
    about: input.industry,
    keywords: input.keywords.join(', '),
    url: `${BRAND.website}/projects/${input.slug}`,
    creator: orgSchema,
    publisher: orgSchema,
  };
}

export function buildWebSiteJsonLd() {
  return [
    {
      '@context': 'https://schema.org',
      ...orgSchema,
      foundingDate: String(BRAND.foundedYear),
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: BRAND.phone,
        email: BRAND.email,
        contactType: 'sales',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi', 'Bengali'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: BRAND.name,
      url: BRAND.website,
      publisher: orgSchema,
    },
  ];
}

export function buildWebPageJsonLd(input: {
  name: string;
  description: string;
  path: string;
  type?: 'WebPage' | 'AboutPage' | 'CollectionPage' | 'ContactPage';
}) {
  return {
    '@context': 'https://schema.org',
    '@type': input.type || 'WebPage',
    name: input.name,
    description: input.description,
    url: `${BRAND.website}${input.path}`,
    isPartOf: {
      '@type': 'WebSite',
      name: BRAND.name,
      url: BRAND.website,
    },
    publisher: orgSchema,
  };
}

export function buildJobPostingJsonLd(input: {
  title: string;
  description: string;
  slug: string;
  department: string;
  location: string;
  employmentType: string;
  datePosted?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: input.title,
    description: input.description,
    datePosted: input.datePosted || new Date().toISOString().slice(0, 10),
    employmentType: input.employmentType.toUpperCase().replace('-', '_'),
    hiringOrganization: orgSchema,
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: input.location,
        addressRegion: 'West Bengal',
        addressCountry: 'IN',
      },
    },
    occupationalCategory: input.department,
    url: `${BRAND.website}/careers/${input.slug}`,
  };
}

/**
 * Generates Schema.org ProfessionalService / LocalBusiness JSON-LD for city/local SEO pages.
 */
export function buildLocalBusinessSeoJsonLd(input: {
  city: string;
  region: string;
  title: string;
  description: string;
  path: string;
  areasServed: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: BRAND.name,
    description: input.description,
    url: `${BRAND.website}${input.path}`,
    image: `${BRAND.website}${BRAND.logoPng}`,
    telephone: BRAND.phone,
    email: BRAND.email,
    foundingDate: String(BRAND.foundedYear),
    priceRange: '₹₹',
    openingHours: ['Mo-Fr 09:00-18:00', 'Sa 09:00-17:00'],
    address: orgSchema.address,
    areaServed: [
      { '@type': input.city === 'West Bengal' ? 'State' : 'City', name: input.city },
      { '@type': 'AdministrativeArea', name: input.region },
      ...input.areasServed.map((area) => ({ '@type': 'Place', name: area })),
    ],
    parentOrganization: orgSchema,
  };
}
