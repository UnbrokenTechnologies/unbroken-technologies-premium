import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { SettingsClient } from '@/components/admin/SettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  await requireStaffSession('settings.manage');
  const admin = createSupabaseAdminClient();

  const [compRes, siteRes, auditRes, backupRes] = admin
    ? await Promise.all([
        admin.from('company_settings').select('*').limit(1).maybeSingle(),
        admin.from('site_settings').select('*').limit(1).maybeSingle(),
        admin.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(25),
        admin.from('backup_logs').select('*').order('created_at', { ascending: false }).limit(15),
      ])
    : [{ data: null }, { data: null }, { data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
          Company, Tax, Document, Backup &amp; Audit Settings
        </h1>
        <p className="text-xs text-ink-body">
          All edits to sensitive tax, numbering, and company profile fields are recorded in audit logs.
        </p>
      </div>
      <SettingsClient
        company={compRes.data}
        site={siteRes.data}
        auditLogs={auditRes.data || []}
        backupLogs={backupRes.data || []}
      />
    </div>
  );
}
