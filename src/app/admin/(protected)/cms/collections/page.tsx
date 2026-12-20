import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { CmsCollectionsClient } from '@/components/admin/CmsCollectionsClient';
import { GMB_PROFILE } from '@/data/gmb-reviews';

export const dynamic = 'force-dynamic';

export default async function AdminCmsCollectionsPage() {
  await requireStaffSession('cms.view');
  const admin = createSupabaseAdminClient();
  const [testRes, faqRes, clientRes] = await Promise.all([
    admin
      ? admin.from('testimonials').select('*').order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
    admin ? admin.from('faqs').select('*').order('sort_order') : Promise.resolve({ data: [] }),
    admin ? admin.from('clients').select('*').order('sort_order') : Promise.resolve({ data: [] }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">CMS: Testimonials, FAQs &amp; Clients</h1>
        <p className="text-xs text-ink-body">Manage Google Business Profile review data and verified client testimonials stored in your database.</p>
      </div>
      <CmsCollectionsClient
        testimonials={testRes.data || []}
        faqs={faqRes.data || []}
        clients={clientRes.data || []}
        gmbProfile={{
          placeId: GMB_PROFILE.placeId,
          mapsUrl: GMB_PROFILE.mapsUrl,
          writeReviewUrl: GMB_PROFILE.writeReviewUrl,
        }}
      />
    </div>
  );
}
