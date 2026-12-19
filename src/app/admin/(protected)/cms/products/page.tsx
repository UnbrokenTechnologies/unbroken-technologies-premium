import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { CmsProductsClient } from '@/components/admin/CmsProductsClient';

export const dynamic = 'force-dynamic';

export default async function AdminCmsProductsPage() {
  await requireStaffSession('cms.view');
  const admin = createSupabaseAdminClient();
  const { data } = admin ? await admin.from('products').select('*').order('sort_order') : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">CMS: Software Products</h1>
        <p className="text-xs text-ink-body">Publish or draft software product pages (ERP, CRM, Retail, POS, Inventory, HRMS, Payroll, School, LMS, Travel, Hospital).</p>
      </div>
      <CmsProductsClient products={data || []} />
    </div>
  );
}
