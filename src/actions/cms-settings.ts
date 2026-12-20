'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { slugify } from '@/lib/utils';

export async function toggleServicePublishAction(id: string, isPublished: boolean) {
  const session = await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');
  await admin.from('services').update({ is_published: isPublished, updated_by: session.userId }).eq('id', id);
  revalidateTag('cms');
  revalidatePath('/admin/cms/services');
  revalidatePath('/services');
  revalidatePath('/');
}

export async function saveServiceCmsAction(input: {
  id?: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  category: string;
  isPublished: boolean;
  metaTitle?: string;
  metaDescription?: string;
}) {
  const session = await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const payload = {
    title: input.title.trim(),
    slug: slugify(input.slug || input.title),
    tagline: input.tagline.trim(),
    description: input.description.trim(),
    category: input.category.trim(),
    is_published: input.isPublished,
    meta_title: input.metaTitle?.trim() || null,
    meta_description: input.metaDescription?.trim() || null,
    updated_by: session.userId,
  };

  if (input.id) {
    const { error } = await admin.from('services').update(payload).eq('id', input.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await admin.from('services').insert({ ...payload, created_by: session.userId });
    if (error) throw new Error(error.message);
  }
  revalidateTag('cms');
  revalidatePath('/admin/cms/services');
  revalidatePath('/services');
  revalidatePath('/');
}

export async function toggleProductPublishAction(id: string, isPublished: boolean) {
  const session = await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');
  await admin.from('products').update({ is_published: isPublished, updated_by: session.userId }).eq('id', id);
  revalidateTag('cms');
  revalidatePath('/admin/cms/products');
  revalidatePath('/products');
  revalidatePath('/');
}

export async function saveBlogPostAction(input: {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  isPublished: boolean;
}) {
  const session = await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const payload = {
    title: input.title.trim(),
    slug: slugify(input.slug || input.title),
    excerpt: input.excerpt.trim(),
    content_html: input.contentHtml,
    is_published: input.isPublished,
    published_at: input.isPublished ? new Date().toISOString() : null,
    updated_by: session.userId,
  };

  if (input.id) {
    const { error } = await admin.from('blog_posts').update(payload).eq('id', input.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await admin.from('blog_posts').insert({ ...payload, created_by: session.userId });
    if (error) throw new Error(error.message);
  }
  revalidateTag('cms');
  revalidatePath('/admin/cms/blog');
  revalidatePath('/blog');
  revalidatePath('/');
}

export async function savePortfolioAction(input: {
  id?: string;
  title: string;
  slug: string;
  subtitle?: string;
  clientName: string;
  industry: string;
  serviceCategory?: string;
  summary: string;
  challenge?: string;
  solution?: string;
  architectureNotes?: string;
  deliverables?: string[];
  techStack?: string[];
  coverImageUrl?: string;
  liveUrl?: string;
  sortOrder?: number;
  isFeatured?: boolean;
  isPublished: boolean;
  metaTitle?: string;
  metaDescription?: string;
}) {
  const session = await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const cleanSlug = slugify(input.slug || input.title);
  const payload = {
    title: input.title.trim(),
    slug: cleanSlug,
    subtitle: input.subtitle?.trim() || null,
    client_name: input.clientName.trim(),
    industry: input.industry.trim(),
    service_category: input.serviceCategory?.trim() || null,
    summary: input.summary.trim(),
    challenge: input.challenge?.trim() || null,
    solution: input.solution?.trim() || null,
    architecture_notes: input.architectureNotes?.trim() || null,
    deliverables: Array.isArray(input.deliverables) ? input.deliverables.filter(Boolean) : [],
    tech_stack: Array.isArray(input.techStack) ? input.techStack.filter(Boolean) : [],
    cover_image_url: input.coverImageUrl?.trim() || null,
    live_url: input.liveUrl?.trim() || null,
    sort_order: typeof input.sortOrder === 'number' ? input.sortOrder : 0,
    is_featured: Boolean(input.isFeatured),
    is_published: input.isPublished,
    meta_title: input.metaTitle?.trim() || null,
    meta_description: input.metaDescription?.trim() || null,
    updated_by: session.userId,
  };

  if (input.id) {
    const { error } = await admin.from('portfolio').update(payload).eq('id', input.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await admin.from('portfolio').insert({
      ...payload,
      created_by: session.userId,
    });
    if (error) throw new Error(error.message);
  }

  revalidateTag('cms');
  revalidatePath('/admin/cms/portfolio');
  revalidatePath('/portfolio');
  revalidatePath('/case-studies');
  revalidatePath(`/projects/${cleanSlug}`);
  revalidatePath('/');
}

export async function togglePortfolioPublishAction(id: string, isPublished: boolean) {
  const session = await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin
    .from('portfolio')
    .update({ is_published: isPublished, updated_by: session.userId })
    .eq('id', id);
  if (error) throw new Error(error.message);

  revalidateTag('cms');
  revalidatePath('/admin/cms/portfolio');
  revalidatePath('/portfolio');
  revalidatePath('/case-studies');
  revalidatePath('/');
}

export async function deletePortfolioAction(id: string) {
  await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin.from('portfolio').delete().eq('id', id);
  if (error) throw new Error(error.message);

  revalidateTag('cms');
  revalidatePath('/admin/cms/portfolio');
  revalidatePath('/portfolio');
  revalidatePath('/case-studies');
  revalidatePath('/');
}

export async function saveTestimonialAction(input: {
  authorName: string;
  authorRole: string;
  companyName: string;
  quote: string;
  rating: number;
  isVerified: boolean;
  isPublished: boolean;
}) {
  await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin.from('testimonials').insert({
    author_name: input.authorName.trim(),
    author_role: input.authorRole.trim(),
    company_name: input.companyName.trim(),
    quote: input.quote.trim(),
    rating: input.rating,
    is_verified: input.isVerified,
    is_published: input.isPublished,
  });
  if (error) throw new Error(error.message);
  revalidateTag('cms');
  revalidatePath('/admin/cms/collections');
  revalidatePath('/testimonials');
  revalidatePath('/');
}

export async function importGmbReviewsAction(
  entries: Array<{
    authorName: string;
    rating?: number;
    quote: string;
    relativeTime?: string;
  }>
): Promise<{ imported: number; skipped: number }> {
  await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data: existing } = await admin.from('testimonials').select('author_name, quote');
  const seen = new Set(
    (existing || []).map(
      (r) =>
        `${String(r.author_name).trim().toLowerCase()}::${String(r.quote).trim().slice(0, 60).toLowerCase()}`
    )
  );

  let imported = 0;
  let skipped = 0;

  for (const item of entries) {
    const authorName = (item.authorName || '').trim();
    const quote = (item.quote || '').trim();
    if (!authorName || !quote) {
      skipped += 1;
      continue;
    }
    const key = `${authorName.toLowerCase()}::${quote.slice(0, 60).toLowerCase()}`;
    if (seen.has(key)) {
      skipped += 1;
      continue;
    }
    const rating =
      typeof item.rating === 'number' && !Number.isNaN(item.rating)
        ? Math.max(1, Math.min(5, Math.round(item.rating)))
        : 5;

    const { error } = await admin.from('testimonials').insert({
      author_name: authorName,
      author_role: (item.relativeTime || 'Google Review').trim(),
      company_name: 'Google Business Profile',
      quote,
      rating,
      is_verified: true,
      is_published: true,
    });
    if (!error) {
      seen.add(key);
      imported += 1;
    }
  }

  revalidateTag('cms');
  revalidatePath('/admin/cms/collections');
  revalidatePath('/testimonials');
  revalidatePath('/');

  return { imported, skipped };
}

export async function toggleTestimonialPublishAction(id: string, isPublished: boolean) {
  await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin
    .from('testimonials')
    .update({ is_published: isPublished })
    .eq('id', id);
  if (error) throw new Error(error.message);

  revalidateTag('cms');
  revalidatePath('/admin/cms/collections');
  revalidatePath('/testimonials');
  revalidatePath('/');
}

export async function deleteTestimonialAction(id: string) {
  await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin.from('testimonials').delete().eq('id', id);
  if (error) throw new Error(error.message);

  revalidateTag('cms');
  revalidatePath('/admin/cms/collections');
  revalidatePath('/testimonials');
  revalidatePath('/');
}

export async function saveFaqAction(input: {
  question: string;
  answer: string;
  category: string;
  isPublished: boolean;
}) {
  await requireStaffSession('cms.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin.from('faqs').insert({
    question: input.question.trim(),
    answer: input.answer.trim(),
    category: input.category || 'General',
    is_published: input.isPublished,
  });
  if (error) throw new Error(error.message);
  revalidateTag('cms');
  revalidatePath('/admin/cms/collections');
  revalidatePath('/faq');
  revalidatePath('/');
}

export async function saveRedirectAction(input: {
  sourcePath: string;
  destinationPath: string;
  statusCode: number;
  notes?: string;
}) {
  const session = await requireStaffSession('seo.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin.from('redirects').upsert(
    {
      source_path: input.sourcePath.trim(),
      destination_path: input.destinationPath.trim(),
      status_code: input.statusCode || 301,
      notes: input.notes?.trim() || null,
      is_active: true,
      created_by: session.userId,
    },
    { onConflict: 'source_path' }
  );
  if (error) throw new Error(error.message);
  revalidatePath('/admin/marketing/seo');
}

export async function saveCompanyAndSiteSettingsAction(input: {
  companyName: string;
  legalName: string;
  email: string;
  phone: string;
  whatsapp: string;
  registeredAddress: string;
  corporateAddress: string;
  gstRegistered: boolean;
  gstin: string;
  pan: string;
  stateCode: string;
  quotationPrefix: string;
  invoicePrefix: string;
  receiptPrefix: string;
  defaultQuotationValidityDays: number;
  defaultDevelopmentTimelineDays: number;
  defaultPdfTemplate: string;
  defaultQuotationTerms: string;
  defaultInvoiceTerms: string;
}) {
  const session = await requireStaffSession('settings.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data: comp } = await admin.from('company_settings').select('id').limit(1).maybeSingle();
  if (comp) {
    await admin
      .from('company_settings')
      .update({
        company_name: input.companyName,
        legal_name: input.legalName,
        email: input.email,
        phone: input.phone,
        whatsapp: input.whatsapp,
        registered_address: input.registeredAddress,
        corporate_address: input.corporateAddress,
        gst_registered: input.gstRegistered,
        gstin: input.gstin || null,
        pan: input.pan || null,
        state_code: input.stateCode,
        updated_by: session.userId,
      })
      .eq('id', comp.id);
  }

  const { data: site } = await admin.from('site_settings').select('id').limit(1).maybeSingle();
  if (site) {
    await admin
      .from('site_settings')
      .update({
        quotation_prefix: input.quotationPrefix,
        invoice_prefix: input.invoicePrefix,
        receipt_prefix: input.receiptPrefix,
        default_quotation_validity_days: input.defaultQuotationValidityDays,
        default_development_timeline_days: input.defaultDevelopmentTimelineDays,
        default_pdf_template: input.defaultPdfTemplate,
        default_quotation_terms: input.defaultQuotationTerms,
        default_invoice_terms: input.defaultInvoiceTerms,
        updated_by: session.userId,
      })
      .eq('id', site.id);
  }

  await admin.from('audit_logs').insert({
    actor_user_id: session.userId,
    action: 'update_company_settings',
    entity_type: 'company_settings',
    new_values: { gstRegistered: input.gstRegistered, gstin: input.gstin, defaultPdfTemplate: input.defaultPdfTemplate },
  });

  revalidateTag('cms');
  revalidatePath('/admin/settings');
  revalidatePath('/');
}

export async function triggerManualBackupAction() {
  const session = await requireStaffSession('settings.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const tables = ['customers', 'leads', 'quotations', 'invoices', 'payments', 'expenses', 'projects'];
  const snapshot: Record<string, unknown> = { exportedAt: new Date().toISOString(), tables: {} };

  for (const t of tables) {
    const { data } = await admin.from(t).select('*');
    (snapshot.tables as Record<string, unknown>)[t] = data || [];
  }

  const jsonStr = JSON.stringify(snapshot, null, 2);
  const path = `manual/${new Date().toISOString().replace(/[:.]/g, '-')}-backup.json`;

  const { error: upErr } = await admin.storage
    .from('business-exports')
    .upload(path, Buffer.from(jsonStr, 'utf-8'), { contentType: 'application/json' });

  await admin.from('backup_logs').insert({
    backup_type: 'manual_json',
    storage_path: upErr ? null : path,
    file_size_bytes: Buffer.byteLength(jsonStr, 'utf-8'),
    tables_included: tables,
    status: upErr ? 'failed' : 'completed',
    notes: upErr ? upErr.message : 'Manual snapshot exported to private business-exports bucket',
    triggered_by: session.userId,
  });

  revalidatePath('/admin/settings');
  return { ok: !upErr, path, error: upErr?.message };
}
