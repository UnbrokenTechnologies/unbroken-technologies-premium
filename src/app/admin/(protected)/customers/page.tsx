import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { CustomersManager, type CustomerListRow } from '@/components/admin/CustomersManager';

export const dynamic = 'force-dynamic';

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireStaffSession('customers.view');
  const sp = await searchParams;
  const admin = createSupabaseAdminClient();

  const [custRes, outRes] = admin
    ? await Promise.all([
        admin.from('customers').select('*').order('created_at', { ascending: false }),
        admin.rpc('calculate_outstanding'),
      ])
    : [{ data: [] }, { data: [] }];

  const outMap = new Map<string, number>();
  for (const row of (outRes.data as Array<{ customer_id: string; total_outstanding: number }>) || []) {
    outMap.set(row.customer_id, Number(row.total_outstanding || 0));
  }

  const rows: CustomerListRow[] = ((custRes.data as CustomerListRow[]) || []).map((c) => ({
    ...c,
    outstanding: outMap.get(c.id) || 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
          Customer Master
        </h1>
        <p className="text-xs text-ink-body">
          Complete customer directory with GSTIN/State details, duplicate protection, and real-time outstanding balances.
        </p>
      </div>
      <CustomersManager initialCustomers={rows} initialQuery={sp.q || ''} />
    </div>
  );
}
