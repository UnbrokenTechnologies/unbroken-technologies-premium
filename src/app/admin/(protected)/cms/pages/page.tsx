import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

export default async function AdminCmsPagesPage() {
  await requireStaffSession('cms.view');
  const admin = createSupabaseAdminClient();
  const { data } = admin ? await admin.from('pages').select('*').order('page_type') : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">CMS: Pages &amp; City Landing Pages</h1>
        <p className="text-xs text-ink-body">Legal pages, city SEO landing pages, and dynamic CMS routes.</p>
      </div>
      <div className="enterprise-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
            <tr>
              <th className="px-4 py-3 text-left">Title</th>
              <th className="px-4 py-3 text-left">Route</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {(data || []).map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-semibold">{p.title}</td>
                <td className="px-4 py-3 font-mono text-xs">/{p.slug}</td>
                <td className="px-4 py-3 text-xs uppercase">{p.page_type}</td>
                <td className="px-4 py-3"><Badge variant={p.is_published ? 'success' : 'outline'}>{p.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
