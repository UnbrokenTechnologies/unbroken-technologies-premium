import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { ExpensesManager } from '@/components/admin/ExpensesManager';

export const dynamic = 'force-dynamic';

export default async function AdminExpensesPage() {
  await requireStaffSession('expenses.view');
  const admin = createSupabaseAdminClient();

  const [expRes, catRes, methRes] = admin
    ? await Promise.all([
        admin.from('expenses').select('*, expense_categories(name)').order('expense_date', { ascending: false }).limit(100),
        admin.from('expense_categories').select('id, name').eq('is_active', true).order('name'),
        admin.from('payment_methods').select('code, name').eq('is_active', true).order('sort_order'),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Expense Management</h1>
        <p className="text-xs text-ink-body">Track hosting, software licenses, salaries, rent, and operational expenses with approvals.</p>
      </div>
      <ExpensesManager
        expenses={(expRes.data as unknown as Parameters<typeof ExpensesManager>[0]['expenses']) || []}
        categories={catRes.data || []}
        paymentMethods={methRes.data || []}
      />
    </div>
  );
}
