import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { ItemsManager, type ItemRow } from '@/components/admin/ItemsManager';

export const dynamic = 'force-dynamic';

export default async function AdminItemsPage() {
  await requireStaffSession('quotations.view');
  const admin = createSupabaseAdminClient();
  const { data } = admin
    ? await admin.from('items').select('*').order('item_code', { ascending: true })
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
          Item &amp; Service Master
        </h1>
        <p className="text-xs text-ink-body">
          Reusable billable services and products with HSN/SAC codes and default rates. Changes never alter previously issued documents.
        </p>
      </div>
      <ItemsManager initialItems={(data as ItemRow[]) || []} />
    </div>
  );
}
