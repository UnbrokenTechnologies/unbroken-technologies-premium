import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { CmsCollectionsClient } from '@/components/admin/CmsCollectionsClient';

export const dynamic = 'force-dynamic';

export default async function AdminCmsCollectionsPage() {
  await requireStaffSession('cms.view');
  const admin = createSupabaseAdminClient();
  const [testRes, faqRes, clientRes] = admin
    ? await Promise.all([
        admin.from('testimonials').select('*').order('created_at', { ascending: false }),
        admin.from('faqs').select('*').order('sort_order'),
        admin.from('clients').select('*').order('sort_order'),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">CMS: Testimonials, FAQs &amp; Clients</h1>
        <p className="text-xs text-ink-body">Only verified and published testimonials appear on the public website.</p>
      </div>
      <CmsCollectionsClient
        testimonials={testRes.data || []}
        faqs={faqRes.data || []}
        clients={clientRes.data || []}
      />
    </div>
  );
}
