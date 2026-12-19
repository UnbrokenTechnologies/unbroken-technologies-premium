import { createSupabaseServerClient } from '@/lib/supabase/server';
import { BRAND } from '@/config/brand';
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

export async function getPublicCompanySettings(): Promise<CompanySettings> {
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
    const supabase = await createSupabaseServerClient();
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
}

export async function getPublishedServices() {
  try {
    const supabase = await createSupabaseServerClient();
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
}

export async function getPublishedProducts() {
  try {
    const supabase = await createSupabaseServerClient();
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
}

export async function getPublishedPortfolio() {
  try {
    const supabase = await createSupabaseServerClient();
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
            techStack: (p.tech_stack || fallbackMeta?.techStack || []) as string[],
            isFeatured: Boolean(p.is_featured),
            deliverables: fallbackMeta?.deliverables,
            architectureOverview: fallbackMeta?.architectureOverview,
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
}

export async function getPublishedIndustries() {
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await withTimeout(
        supabase
          .from('industries')
          .select('*')
          .eq('is_published', true)
          .order('sort_order', { ascending: true })
      );
      if (!error && data && data.length > 0) {
        return data.map((ind) => ({
          slug: ind.slug as string,
          name: ind.name as string,
          tagline: (ind.tagline || '') as string,
          description: ind.description as string,
          iconName: (ind.icon_name || 'Building2') as string,
          challenges: (ind.challenges || []) as string[],
          solutions: (ind.solutions || []) as string[],
        }));
      }
    }
  } catch {
    // fallback
  }
  return VERIFIED_INDUSTRIES.map((i) => ({ ...i, challenges: [], solutions: [] }));
}

export async function getPublishedClients() {
  try {
    const supabase = await createSupabaseServerClient();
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
}

export async function getPublishedTestimonials() {
  // Strictly return ONLY verified + published testimonials from database; never fabricate!
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await withTimeout(
      supabase
        .from('testimonials')
        .select('id, author_name, author_role, company_name, quote, rating')
        .eq('is_published', true)
        .eq('is_verified', true)
        .order('sort_order', { ascending: true })
    );
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getPublishedFaqs(scope = 'home') {
  try {
    const supabase = await createSupabaseServerClient();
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
}

export async function getPublishedBlogPosts() {
  try {
    const supabase = await createSupabaseServerClient();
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
}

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

export async function getSeoOverride(routePath: string): Promise<SeoOverrideRow | null> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const { data, error } = await withTimeout(
      supabase
        .from('seo_metadata')
        .select('route_path, meta_title, meta_description, canonical_url, og_title, og_description, og_image_url, keywords, noindex, nofollow')
        .eq('route_path', routePath)
        .eq('is_active', true)
        .maybeSingle(),
      1500
    );
    if (error || !data) return null;
    return {
      route_path: data.route_path as string,
      meta_title: data.meta_title as string,
      meta_description: data.meta_description as string,
      canonical_url: (data.canonical_url || null) as string | null,
      og_title: (data.og_title || null) as string | null,
      og_description: (data.og_description || null) as string | null,
      og_image_url: (data.og_image_url || null) as string | null,
      keywords: Array.isArray(data.keywords) ? (data.keywords as string[]) : [],
      noindex: Boolean(data.noindex),
      nofollow: Boolean(data.nofollow),
    };
  } catch {
    return null;
  }
}

export async function getPublishedJobSlugs(): Promise<string[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await withTimeout(
      supabase
        .from('job_openings')
        .select('slug')
        .eq('is_published', true)
        .eq('status', 'open'),
      1500
    );
    if (error || !data) return [];
    return data.map((j) => j.slug as string);
  } catch {
    return [];
  }
}
