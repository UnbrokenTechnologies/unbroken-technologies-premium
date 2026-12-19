import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { SeoMarketingClient } from '@/components/admin/SeoMarketingClient';

export const dynamic = 'force-dynamic';

export default async function AdminSeoMarketingPage() {
  await requireStaffSession('seo.view');
  const admin = createSupabaseAdminClient();
  const [redRes, subRes] = admin
    ? await Promise.all([
        admin.from('redirects').select('*').order('created_at', { ascending: false }),
        admin.from('newsletter_subscribers').select('*').order('subscribed_at', { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Marketing, SEO &amp; 301 Redirects</h1>
        <p className="text-xs text-ink-body">Preserve legacy SEO equity, manage redirects, and review newsletter subscribers.</p>
      </div>
      <SeoMarketingClient redirects={redRes.data || []} subscribers={subRes.data || []} />
    </div>
  );
}
