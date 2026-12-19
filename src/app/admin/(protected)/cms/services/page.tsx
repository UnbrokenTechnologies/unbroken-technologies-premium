import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { CmsServicesClient } from '@/components/admin/CmsServicesClient';

export const dynamic = 'force-dynamic';

export default async function AdminCmsServicesPage() {
  await requireStaffSession('cms.view');
  const admin = createSupabaseAdminClient();
  const { data } = admin ? await admin.from('services').select('*').order('sort_order') : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">CMS: Services</h1>
        <p className="text-xs text-ink-body">Create, edit, publish, or keep unverified service offerings in draft mode.</p>
      </div>
      <CmsServicesClient services={data || []} />
    </div>
  );
}
