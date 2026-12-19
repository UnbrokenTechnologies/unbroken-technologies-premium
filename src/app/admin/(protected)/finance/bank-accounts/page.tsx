import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { BankAccountsClient } from '@/components/admin/BankAccountsClient';

export const dynamic = 'force-dynamic';

export default async function AdminBankAccountsPage() {
  await requireStaffSession('settings.manage');
  const admin = createSupabaseAdminClient();
  const { data } = admin ? await admin.from('bank_accounts').select('*').order('is_default', { ascending: false }) : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Bank Accounts &amp; UPI Settings</h1>
        <p className="text-xs text-ink-body">Authorized bank accounts and UPI IDs rendered on invoice PDFs.</p>
      </div>
      <BankAccountsClient accounts={data || []} />
    </div>
  );
}
