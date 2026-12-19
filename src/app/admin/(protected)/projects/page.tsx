import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { ProjectsManager } from '@/components/admin/ProjectsManager';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  await requireStaffSession('projects.view');
  const admin = createSupabaseAdminClient();
  const [projRes, custRes] = admin
    ? await Promise.all([
        admin.from('projects').select('*, customers(customer_name, company_name)').order('created_at', { ascending: false }),
        admin.from('customers').select('id, customer_code, customer_name, company_name').order('customer_name'),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Project Management</h1>
        <p className="text-xs text-ink-body">Track delivery milestones, tasks, progress, and quotation references separately from payment milestones.</p>
      </div>
      <ProjectsManager
        projects={(projRes.data as unknown as Parameters<typeof ProjectsManager>[0]['projects']) || []}
        customers={custRes.data || []}
      />
    </div>
  );
}
