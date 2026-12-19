import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { CmsPortfolioClient } from '@/components/admin/CmsPortfolioClient';

export const dynamic = 'force-dynamic';

export default async function AdminCmsPortfolioPage() {
  await requireStaffSession('cms.view');
  const admin = createSupabaseAdminClient();
  const { data } = admin ? await admin.from('portfolio').select('*').order('sort_order') : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">CMS: Portfolio &amp; Case Studies</h1>
        <p className="text-xs text-ink-body">Manage client implementations and preserve verified SEO project slugs.</p>
      </div>
      <CmsPortfolioClient items={data || []} />
    </div>
  );
}
