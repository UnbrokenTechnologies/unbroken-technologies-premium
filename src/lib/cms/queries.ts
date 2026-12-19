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
    facebook_url: null,
    twitter_url: null,
    linkedin_url: null,
    instagram_url: null,
    youtube_url: null,
    github_url: null,
  };

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return fallback;
    const { data, error } = await withTimeout(
      supabase.from('company_settings').select('*').limit(1).maybeSingle()
    );
    if (error || !data) return fallback;
    return { ...fallback, ...(data as CompanySettings) };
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
          modules: ((p.product_modules as { title: string; description: string; capabilities: string[] }[]) || []),
          features: ((p.product_features as { title: string; description: string }[]) || []),
          benefits: (p.benefits || []) as string[],
          deploymentOptions: (p.deployment_options || []) as string[],
          integrations: (p.integrations || []) as string[],
          faqs: (p.faqs || []) as { question: string; answer: string }[],
          relatedSlugs: (p.related_slugs || []) as string[],
          isFeatured: Boolean(p.is_featured),
          isPublished: true,
        }));
      }
    }
  } catch {
    // fallback below
  }
  return VERIFIED_PRODUCTS.filter((p) => p.isPublished);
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
        return data.map((p) => ({
          slug: p.slug as string,
          title: p.title as string,
          subtitle: (p.subtitle || '') as string,
          clientName: (p.client_name || 'Enterprise Client') as string,
          industry: (p.industry || 'Technology') as string,
          serviceCategory: (p.service_category || 'Software Engineering') as string,
          summary: p.summary as string,
          challenge: (p.challenge || '') as string,
          solution: (p.solution || '') as string,
          techStack: (p.tech_stack || []) as string[],
          isFeatured: Boolean(p.is_featured),
        }));
      }
    }
  } catch {
    // fallback below
  }
  return VERIFIED_PORTFOLIO;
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
        return data;
      }
    }
  } catch {
    // fallback
  }
  return VERIFIED_CLIENTS.map((c) => ({ ...c, logo_url: null, website_url: null }));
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
          .select('slug, title, excerpt, content_html, reading_time_minutes, published_at, blog_categories(name)')
          .eq('is_published', true)
          .order('published_at', { ascending: false })
      );
      if (!error && data && data.length > 0) {
        return data.map((b) => ({
          slug: b.slug as string,
          title: b.title as string,
          excerpt: b.excerpt as string,
          contentHtml: b.content_html as string,
          category: ((b.blog_categories as unknown as { name?: string })?.name || 'Engineering'),
          publishedAt: (b.published_at || '').slice(0, 10),
          readingTime: Number(b.reading_time_minutes || 5),
        }));
      }
    }
  } catch {
    // fallback
  }
  return VERIFIED_BLOG_POSTS;
}
