import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { CmsBlogClient } from '@/components/admin/CmsBlogClient';

export const dynamic = 'force-dynamic';

export default async function AdminCmsBlogPage() {
  await requireStaffSession('cms.view');
  const admin = createSupabaseAdminClient();
  const { data } = admin ? await admin.from('blog_posts').select('*').order('created_at', { ascending: false }) : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">CMS: Blog &amp; Insights</h1>
        <p className="text-xs text-ink-body">Author and publish SEO-structured articles.</p>
      </div>
      <CmsBlogClient posts={data || []} />
    </div>
  );
}
