import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Badge } from '@/components/ui/badge';
import { CareersAdminClient } from '@/components/admin/CareersAdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminCareersPage() {
  await requireStaffSession('hr.view');
  const admin = createSupabaseAdminClient();
  const [jobsRes, appsRes] = admin
    ? await Promise.all([
        admin.from('job_openings').select('*').order('created_at', { ascending: false }),
        admin.from('job_applications').select('*, job_openings(title)').order('created_at', { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Careers &amp; Job Applications</h1>
        <p className="text-xs text-ink-body">Publish job openings and review candidate applications.</p>
      </div>

      <CareersAdminClient jobs={jobsRes.data || []} />

      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold">Candidate Applications ({(appsRes.data || []).length})</h2>
        <table className="w-full text-sm">
          <thead className="bg-surface-light text-xs uppercase text-ink-body">
            <tr>
              <th className="px-4 py-2.5 text-left">Candidate</th>
              <th className="px-4 py-2.5 text-left">Role</th>
              <th className="px-4 py-2.5 text-left">Experience</th>
              <th className="px-4 py-2.5 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {(appsRes.data || []).map((a) => {
              const job = a.job_openings as { title?: string } | null;
              return (
                <tr key={a.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{a.full_name}</div>
                    <div className="text-xs text-ink-body">{a.email} • {a.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{job?.title || '—'}</td>
                  <td className="px-4 py-3 text-xs">{a.experience_years || '—'}</td>
                  <td className="px-4 py-3"><Badge variant="brand">{a.status}</Badge></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
