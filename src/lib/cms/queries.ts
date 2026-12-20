import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { createSupabasePublicClient } from '@/lib/supabase/server';
import { BRAND } from '@/config/brand';
import { GMB_PROFILE, GMB_REVIEWS_DATA } from '@/data/gmb-reviews';
import {
  VERIFIED_BLOG_POSTS,
  VERIFIED_CLIENTS,
  VERIFIED_FAQS,
  VERIFIED_INDUSTRIES,
  VERIFIED_PORTFOLIO,
  VERIFIED_PRODUCTS,
  VERIFIED_SERVICES,
} from '@/data/verified-catalog';
import type { CompanySettings } from '@/types/database';

function withTimeout<T>(promise: PromiseLike<T>, ms = 2500): Promise<T> {
  return Promise.race([
    Promise.resolve(promise),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('CMS query timeout')), ms)
    ),
  ]);
}

function cachedCmsQuery<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  keyParts: string[],
  revalidateSeconds = 300
): (...args: TArgs) => Promise<TResult> {
  if (process.env.VITEST) {
    return fn;
  }
  const nextCached = unstable_cache(fn, keyParts, {
    revalidate: revalidateSeconds,
    tags: ['cms'],
  });
  return cache(nextCached);
}

const fetchPublicCompanySettings = async (): Promise<CompanySettings> => {
  const fallback: CompanySettings = {
    id: 'default',
    company_name: BRAND.name,
    legal_name: BRAND.name,
    tagline: BRAND.tagline,
    logo_url: BRAND.logoWebp,
    logo_png_url: BRAND.logoPng,
    signature_url: null,
    stamp_url: null,
    email: BRAND.email,
    support_email: BRAND.supportEmail,
    phone: BRAND.phone,
    whatsapp: BRAND.whatsapp,
    website: BRAND.website,
    registered_address: BRAND.registeredAddress,
    corporate_address: BRAND.corporateOffice,
    country: 'India',
    state: 'West Bengal',
    state_code: '19',
    city: 'Kolkata',
    pin_code: '700091',
    business_hours: {
      weekdays: BRAND.officeHours.weekdays,
      saturday: BRAND.officeHours.saturday,
      sunday: BRAND.officeHours.sunday,
    },
    gst_registered: false,
    gstin: null,
    pan: null,
    cin: null,
    default_currency: 'INR',
    timezone: 'Asia/Kolkata',
    facebook_url: BRAND.socials.facebook,
    twitter_url: BRAND.socials.twitter,
    linkedin_url: BRAND.socials.linkedin,
    instagram_url: BRAND.socials.instagram,
    youtube_url: BRAND.socials.youtube,
    github_url: BRAND.socials.github,
  };

  try {
    const supabase = createSupabasePublicClient();
    if (!supabase) return fallback;
    const { data, error } = await withTimeout(
      supabase.from('company_settings').select('*').limit(1).maybeSingle()
    );
    if (error || !data) return fallback;
    const row = data as CompanySettings;
    return {
      ...fallback,
      ...row,
      facebook_url: row.facebook_url || fallback.facebook_url,
      twitter_url: row.twitter_url || fallback.twitter_url,
      linkedin_url: row.linkedin_url || fallback.linkedin_url,
      instagram_url: row.instagram_url || fallback.instagram_url,
      youtube_url: row.youtube_url || fallback.youtube_url,
      github_url: row.github_url || fallback.github_url,
    };
  } catch {
    return fallback;
  }
};

export const getPublicCompanySettings = cachedCmsQuery(
  fetchPublicCompanySettings,
  ['cms-company-settings']
);

const fetchPublishedServices = async () => {
  try {
    const supabase = createSupabasePublicClient();
    if (supabase) {
      const { data, error } = await withTimeout(
        supabase
          .from('services')
          .select('*')
          .eq('is_published', true)
          .order('sort_order', { ascending: true })
      );
      if (!error && data && data.length > 0) {
        return data.map((s) => ({
          slug: s.slug as string,
          title: s.title as string,
          shortTitle: (s.short_title || s.title) as string,
          tagline: (s.tagline || '') as string,
          description: s.description as string,
          category: (s.category || 'Software Engineering') as string,
          iconName: (s.icon_name || 'Code2') as string,
          features: (s.features || []) as string[],
          benefits: (s.benefits || []) as string[],
          processSteps: (s.process_steps || []) as string[],
          technologies: (s.technologies || []) as string[],
          faqs: (s.faqs || []) as { question: string; answer: string }[],
          relatedSlugs: (s.related_slugs || []) as string[],
          isFeatured: Boolean(s.is_featured),
          isPublished: true,
          metaTitle: (s.meta_title || undefined) as string | undefined,
          metaDescription: (s.meta_description || undefined) as string | undefined,
          primaryKeyword: (s.primary_keyword || undefined) as string | undefined,
        }));
      }
    }
  } catch {
    // fallback below
  }
  return VERIFIED_SERVICES.filter((s) => s.isPublished);
};

export const getPublishedServices = cachedCmsQuery(
  fetchPublishedServices,
  ['cms-services']
);

const fetchPublishedProducts = async () => {
  try {
    const supabase = createSupabasePublicClient();
    if (supabase) {
      const { data, error } = await withTimeout(
        supabase
          .from('products')
          .select('*, product_modules(*), product_features(*)')
          .eq('is_published', true)
          .order('sort_order', { ascending: true })
      );
      if (!error && data && data.length > 0) {
        return data.map((p) => ({
          slug: p.slug as string,
          name: p.name as string,
          shortName: (p.short_name || p.name) as string,
          tagline: (p.tagline || '') as string,
          overview: p.overview as string,
          description: (p.description || p.overview) as string,
          category: (p.category || 'Enterprise Suite') as string,
          iconName: (p.icon_name || 'Layers') as string,
          coverImageUrl: (p.cover_image_url || `/og/product/${p.slug}`) as string,
          modules: ((p.product_modules as { title: string; description: string; capabilities: string[] }[]) || []),
          features: ((p.product_features as { title: string; description: string }[]) || []),
          benefits: (p.benefits || []) as string[],
          deploymentOptions: (p.deployment_options || []) as string[],
          integrations: (p.integrations || []) as string[],
          faqs: (p.faqs || []) as { question: string; answer: string }[],
          relatedSlugs: (p.related_slugs || []) as string[],
          isFeatured: Boolean(p.is_featured),
          isPublished: true,
          metaTitle: (p.meta_title || undefined) as string | undefined,
          metaDescription: (p.meta_description || undefined) as string | undefined,
          primaryKeyword: (p.primary_keyword || undefined) as string | undefined,
        }));
      }
    }
  } catch {
    // fallback below
  }
  return VERIFIED_PRODUCTS.filter((p) => p.isPublished).map((p) => ({
    ...p,
    coverImageUrl: p.coverImageUrl || `/og/product/${p.slug}`,
  }));
};

export const getPublishedProducts = cachedCmsQuery(
  fetchPublishedProducts,
  ['cms-products']
);

const fetchPublishedPortfolio = async () => {
  try {
    const supabase = createSupabasePublicClient();
    if (supabase) {
      const { data, error } = await withTimeout(
        supabase
          .from('portfolio')
          .select('*')
          .eq('is_published', true)
          .order('sort_order', { ascending: true })
      );
      if (!error && data && data.length > 0) {
        return data.map((p) => {
          const slug = p.slug as string;
          const fallbackMeta = VERIFIED_PORTFOLIO.find((item) => item.slug === slug);
          const dbDeliverables = Array.isArray(p.deliverables) ? (p.deliverables as string[]) : [];
          const dbTechStack = Array.isArray(p.tech_stack) ? (p.tech_stack as string[]) : [];
          return {
            slug,
            title: p.title as string,
            subtitle: (p.subtitle || fallbackMeta?.subtitle || '') as string,
            clientName: (p.client_name || fallbackMeta?.clientName || 'Enterprise Client') as string,
            clientLogoUrl: (fallbackMeta?.clientLogoUrl || null) as string | null,
            coverImageUrl: (p.cover_image_url || fallbackMeta?.coverImageUrl || `/og/project/${slug}`) as string,
            industry: (p.industry || fallbackMeta?.industry || 'Technology') as string,
            serviceCategory: (p.service_category || fallbackMeta?.serviceCategory || 'Software Engineering') as string,
            summary: p.summary as string,
            challenge: (p.challenge || fallbackMeta?.challenge || '') as string,
            solution: (p.solution || fallbackMeta?.solution || '') as string,
            techStack: dbTechStack.length > 0 ? dbTechStack : (fallbackMeta?.techStack || []),
            isFeatured: Boolean(p.is_featured),
            deliverables: dbDeliverables.length > 0 ? dbDeliverables : fallbackMeta?.deliverables,
            architectureOverview: (p.architecture_notes || fallbackMeta?.architectureOverview) as string | undefined,
            liveUrl: (p.live_url || fallbackMeta?.liveUrl) as string | undefined,
            metaTitle: (p.meta_title || fallbackMeta?.metaTitle || undefined) as string | undefined,
            metaDescription: (p.meta_description || fallbackMeta?.metaDescription || undefined) as string | undefined,
            faqs: fallbackMeta?.faqs,
          };
        });
      }
    }
  } catch {
    // fallback below
  }
  return VERIFIED_PORTFOLIO.map((item) => ({
    ...item,
    coverImageUrl: item.coverImageUrl || `/og/project/${item.slug}`,
  }));
};

export const getPublishedPortfolio = cachedCmsQuery(
  fetchPublishedPortfolio,
  ['cms-portfolio']
);

const fetchPublishedIndustries = async () => {
  try {
    const supabase = createSupabasePublicClient();
    if (supabase) {
      const { data, error } = await withTimeout(
        supabase
          .from('industries')
          .select('*')
          .eq('is_published', true)
          .order('sort_order', { ascending: true })
      );
      if (!error && data && data.length > 0) {
        return data.map((ind) => {
          const slug = ind.slug as string;
          const fallbackMeta = VERIFIED_INDUSTRIES.find((item) => item.slug === slug);
          const dbChallenges = (ind.challenges || []) as string[];
          const dbSolutions = (ind.solutions || []) as string[];
          return {
            slug,
            name: ind.name as string,
            tagline: (ind.tagline || fallbackMeta?.tagline || '') as string,
            description: (ind.description || fallbackMeta?.description || '') as string,
            iconName: (ind.icon_name || fallbackMeta?.iconName || 'Building2') as string,
            overview: fallbackMeta?.overview || [(ind.description || '') as string],
            challenges:
              dbChallenges.length > 2
                ? dbChallenges
                : fallbackMeta?.challenges || dbChallenges,
            solutions:
              dbSolutions.length > 2
                ? dbSolutions
                : fallbackMeta?.solutions || dbSolutions,
            keyModules: fallbackMeta?.keyModules || [],
            benefits: fallbackMeta?.benefits || [],
            complianceNotes: fallbackMeta?.complianceNotes || [],
            recommendedProductSlugs: fallbackMeta?.recommendedProductSlugs || [],
            recommendedServiceSlugs: fallbackMeta?.recommendedServiceSlugs || [],
            metaTitle: fallbackMeta?.metaTitle,
            metaDescription: fallbackMeta?.metaDescription,
            seoKeywords: fallbackMeta?.seoKeywords || [],
            faqs: fallbackMeta?.faqs || [],
          };
        });
      }
    }
  } catch {
    // fallback
  }
  return VERIFIED_INDUSTRIES;
};

export const getPublishedIndustries = cachedCmsQuery(
  fetchPublishedIndustries,
  ['cms-industries']
);

const fetchPublishedClients = async () => {
  try {
    const supabase = createSupabasePublicClient();
    if (supabase) {
      const { data, error } = await withTimeout(
        supabase
          .from('clients')
          .select('name, industry, logo_url, website_url')
          .eq('is_published', true)
          .order('sort_order', { ascending: true })
      );
      if (!error && data && data.length > 0) {
        return data.map((c) => {
          const fallback = VERIFIED_CLIENTS.find(
            (vc) => vc.name.toLowerCase() === String(c.name).toLowerCase()
          );
          return {
            ...c,
            logo_url: (c.logo_url || fallback?.logo_url || null) as string | null,
          };
        });
      }
    }
  } catch {
    // fallback
  }
  return VERIFIED_CLIENTS.map((c) => ({ ...c, website_url: null }));
};

export const getPublishedClients = cachedCmsQuery(
  fetchPublishedClients,
  ['cms-clients']
);

export interface PublishedTestimonialItem {
  id: string;
  author_name: string;
  author_role: string | null;
  company_name: string | null;
  avatar_url: string | null;
  quote: string;
  rating: number;
  source: 'gmb' | 'cms';
  relative_time: string | null;
  review_url: string | null;
}

export interface GmbSummaryStats {
  businessName: string;
  placeId: string;
  mapsUrl: string;
  writeReviewUrl: string;
  locationLabel: string;
  averageRating: number | null;
  totalReviews: number;
  gmbCount: number;
  cmsCount: number;
}

const fetchTestimonialsWithGmb = async (): Promise<{
  gmb: GmbSummaryStats;
  testimonials: PublishedTestimonialItem[];
}> => {
  let cmsRows: PublishedTestimonialItem[] = [];
  try {
    const supabase = createSupabasePublicClient();
    if (supabase) {
      const { data, error } = await withTimeout(
        supabase
          .from('testimonials')
          .select('id, author_name, author_role, company_name, avatar_url, quote, rating')
          .eq('is_published', true)
          .eq('is_verified', true)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false })
      );
      if (!error && data) {
        cmsRows = data.map((row) => {
          const isGmb =
            row.company_name === 'Google Business Profile' ||
            (typeof row.author_role === 'string' &&
              row.author_role.toLowerCase().includes('google'));
          return {
            id: String(row.id),
            author_name: row.author_name as string,
            author_role: (row.author_role || null) as string | null,
            company_name: (row.company_name || null) as string | null,
            avatar_url: (row.avatar_url || null) as string | null,
            quote: row.quote as string,
            rating: typeof row.rating === 'number' ? row.rating : 5,
            source: isGmb ? 'gmb' : 'cms',
            relative_time:
              isGmb && row.author_role && row.author_role !== 'Google Review'
                ? row.author_role
                : null,
            review_url: isGmb ? GMB_PROFILE.mapsUrl : null,
          };
        });
      }
    }
  } catch {
    // fallback cleanly to local GMB dataset
  }

  const seenKeys = new Set(
    cmsRows.map(
      (c) =>
        `${c.author_name.trim().toLowerCase()}::${c.quote.trim().slice(0, 60).toLowerCase()}`
    )
  );

  const staticGmbRows: PublishedTestimonialItem[] = GMB_REVIEWS_DATA.filter((r) => {
    const key = `${r.authorName.trim().toLowerCase()}::${r.quote.trim().slice(0, 60).toLowerCase()}`;
    return !seenKeys.has(key);
  }).map((r) => ({
    id: r.id,
    author_name: r.authorName,
    author_role: 'Google Review',
    company_name: 'Google Business Profile',
    avatar_url: r.avatarUrl || null,
    quote: r.quote,
    rating: r.rating,
    source: 'gmb',
    relative_time: r.relativeTime || null,
    review_url: r.reviewUrl || GMB_PROFILE.mapsUrl,
  }));

  const testimonials = [...cmsRows, ...staticGmbRows];
  const gmbCount = testimonials.filter((t) => t.source === 'gmb').length;
  const cmsCount = testimonials.filter((t) => t.source === 'cms').length;
  const averageRating =
    testimonials.length > 0
      ? Number(
          (
            testimonials.reduce((acc, item) => acc + (item.rating || 5), 0) /
            testimonials.length
          ).toFixed(1)
        )
      : null;

  return {
    gmb: {
      businessName: GMB_PROFILE.businessName,
      placeId: GMB_PROFILE.placeId,
      mapsUrl: GMB_PROFILE.mapsUrl,
      writeReviewUrl: GMB_PROFILE.writeReviewUrl,
      locationLabel: GMB_PROFILE.locationLabel,
      averageRating,
      totalReviews: testimonials.length,
      gmbCount,
      cmsCount,
    },
    testimonials,
  };
};

export const getTestimonialsWithGmb = cachedCmsQuery(
  fetchTestimonialsWithGmb,
  ['cms-testimonials-gmb']
);

export async function getPublishedTestimonials() {
  // Strictly return ONLY verified + published testimonials (GMB data + CMS records); never fabricate!
  const { testimonials } = await getTestimonialsWithGmb();
  return testimonials;
}

const fetchPublishedFaqs = async (scope = 'home') => {
  try {
    const supabase = createSupabasePublicClient();
    if (supabase) {
      const { data, error } = await withTimeout(
        supabase
          .from('faqs')
          .select('question, answer, category')
          .eq('is_published', true)
          .eq('page_scope', scope)
          .order('sort_order', { ascending: true })
      );
      if (!error && data && data.length > 0) return data;
    }
  } catch {
    // fallback
  }
  return VERIFIED_FAQS.map((f) => ({ ...f, category: 'General' }));
};

export const getPublishedFaqs = cachedCmsQuery(
  fetchPublishedFaqs,
  ['cms-faqs']
);

const fetchPublishedBlogPosts = async () => {
  try {
    const supabase = createSupabasePublicClient();
    if (supabase) {
      const { data, error } = await withTimeout(
        supabase
          .from('blog_posts')
          .select('slug, title, excerpt, content_html, cover_image_url, tags, meta_title, meta_description, canonical_url, reading_time_minutes, published_at, blog_categories(name), authors(name, role)')
          .eq('is_published', true)
          .order('published_at', { ascending: false })
      );
      if (!error && data && data.length > 0) {
        return data.map((b) => {
          const slug = b.slug as string;
          const fallbackPost = VERIFIED_BLOG_POSTS.find((p) => p.slug === slug);
          const authorObj = b.authors as unknown as { name?: string; role?: string } | null;
          const dbTags = Array.isArray(b.tags) ? (b.tags as string[]) : [];
          return {
            slug,
            title: b.title as string,
            excerpt: b.excerpt as string,
            contentHtml: b.content_html as string,
            category: ((b.blog_categories as unknown as { name?: string })?.name || 'Engineering'),
            publishedAt: (b.published_at || '').slice(0, 10),
            readingTime: Number(b.reading_time_minutes || 5),
            coverImageUrl: (b.cover_image_url || fallbackPost?.coverImageUrl || null) as string | null,
            authorName: authorObj?.name || fallbackPost?.authorName || 'Unbroken Editorial Team',
            authorRole: authorObj?.role || fallbackPost?.authorRole || 'Engineering & Architecture',
            metaTitle: (b.meta_title || fallbackPost?.metaTitle || undefined) as string | undefined,
            metaDescription: (b.meta_description || fallbackPost?.metaDescription || undefined) as string | undefined,
            tags: dbTags.length > 0 ? dbTags : (fallbackPost?.tags || []),
            keyTakeaways: fallbackPost?.keyTakeaways || [],
            relatedServiceSlugs: fallbackPost?.relatedServiceSlugs || [],
            relatedProductSlugs: fallbackPost?.relatedProductSlugs || [],
            faqs: fallbackPost?.faqs || [],
          };
        });
      }
    }
  } catch {
    // fallback
  }
  return VERIFIED_BLOG_POSTS;
};

export const getPublishedBlogPosts = cachedCmsQuery(
  fetchPublishedBlogPosts,
  ['cms-blog-posts']
);

export interface SeoOverrideRow {
  route_path: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image_url: string | null;
  keywords: string[];
  noindex: boolean;
  nofollow: boolean;
}

const fetchAllSeoOverrides = async (): Promise<Record<string, SeoOverrideRow>> => {
  try {
    const supabase = createSupabasePublicClient();
    if (!supabase) return {};
    const { data, error } = await withTimeout(
      supabase
        .from('seo_metadata')
        .select('route_path, meta_title, meta_description, canonical_url, og_title, og_description, og_image_url, keywords, noindex, nofollow')
        .eq('is_active', true),
      1500
    );
    if (error || !data) return {};
    const map: Record<string, SeoOverrideRow> = {};
    for (const row of data) {
      map[row.route_path as string] = {
        route_path: row.route_path as string,
        meta_title: row.meta_title as string,
        meta_description: row.meta_description as string,
        canonical_url: (row.canonical_url || null) as string | null,
        og_title: (row.og_title || null) as string | null,
        og_description: (row.og_description || null) as string | null,
        og_image_url: (row.og_image_url || null) as string | null,
        keywords: Array.isArray(row.keywords) ? (row.keywords as string[]) : [],
        noindex: Boolean(row.noindex),
        nofollow: Boolean(row.nofollow),
      };
    }
    return map;
  } catch {
    return {};
  }
};

const getAllSeoOverridesCached = cachedCmsQuery(
  fetchAllSeoOverrides,
  ['cms-seo-metadata']
);

export async function getSeoOverride(routePath: string): Promise<SeoOverrideRow | null> {
  const all = await getAllSeoOverridesCached();
  return all[routePath] || null;
}

export interface PublishedCmsPage {
  slug: string;
  title: string;
  hero_eyebrow: string | null;
  hero_heading: string | null;
  hero_description: string | null;
  content_html: string | null;
}

const fetchPublishedCmsPageBySlug = async (slug: string): Promise<PublishedCmsPage | null> => {
  try {
    const supabase = createSupabasePublicClient();
    if (!supabase) return null;
    const { data, error } = await withTimeout(
      supabase
        .from('pages')
        .select('slug, title, hero_eyebrow, hero_heading, hero_description, content_html')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle(),
      1500
    );
    if (error || !data) return null;
    return data as PublishedCmsPage;
  } catch {
    return null;
  }
};

export const getPublishedCmsPageBySlug = cachedCmsQuery(
  fetchPublishedCmsPageBySlug,
  ['cms-page-by-slug']
);

export interface PublishedJobOpening {
  id: string;
  slug: string;
  title: string;
  department_name: string;
  location: string;
  employment_type: string;
  experience_range: string | null;
  salary_range: string | null;
  summary: string;
  responsibilities: string[] | null;
  requirements: string[] | null;
  benefits: string[] | null;
  created_at: string | null;
}

const fetchPublishedJobOpenings = async (): Promise<PublishedJobOpening[]> => {
  try {
    const supabase = createSupabasePublicClient();
    if (!supabase) return [];
    const { data, error } = await withTimeout(
      supabase
        .from('job_openings')
        .select(
          'id, slug, title, department_name, location, employment_type, experience_range, salary_range, summary, responsibilities, requirements, benefits, created_at'
        )
        .eq('is_published', true)
        .eq('status', 'open')
        .order('created_at', { ascending: false }),
      1500
    );
    if (error || !data) return [];
    return data as PublishedJobOpening[];
  } catch {
    return [];
  }
};

export const getPublishedJobOpenings = cachedCmsQuery(
  fetchPublishedJobOpenings,
  ['cms-job-openings']
);

export async function getPublishedJobOpeningBySlug(
  slug: string
): Promise<PublishedJobOpening | null> {
  const jobs = await getPublishedJobOpenings();
  return jobs.find((j) => j.slug === slug) || null;
}

export async function getPublishedJobSlugs(): Promise<string[]> {
  const jobs = await getPublishedJobOpenings();
  return jobs.map((j) => j.slug);
}
