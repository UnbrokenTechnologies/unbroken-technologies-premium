import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { LeadsManager, type LeadRow } from '@/components/admin/LeadsManager';

export const dynamic = 'force-dynamic';

export default async function AdminLeadsPage() {
  await requireStaffSession('leads.view');
  const admin = createSupabaseAdminClient();
  const { data } = admin
    ? await admin.from('leads').select('*').order('created_at', { ascending: false }).limit(200)
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
          Lead Management CRM
        </h1>
        <p className="text-xs text-ink-body">
          Automatically captures website contact, quote, consultation, and demo enquiries. Convert qualified leads directly to customers or quotations.
        </p>
      </div>
      <LeadsManager initialLeads={(data as LeadRow[]) || []} />
    </div>
  );
}
