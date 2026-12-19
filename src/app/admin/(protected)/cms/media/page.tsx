import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { MediaLibraryClient } from '@/components/admin/MediaLibraryClient';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  await requireStaffSession('cms.view');
  const admin = createSupabaseAdminClient();
  const { data } = admin ? await admin.from('media_library').select('*').order('created_at', { ascending: false }) : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Media Library</h1>
        <p className="text-xs text-ink-body">Direct-to-Supabase-Storage signed uploads avoiding serverless payload bottlenecks.</p>
      </div>
      <MediaLibraryClient items={data || []} />
    </div>
  );
}
