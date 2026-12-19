import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireStaffSession('dashboard.view');
  const admin = createSupabaseAdminClient();

  let unreadCount = 0;
  if (admin) {
    const { count } = await admin
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('recipient_user_id', session.userId)
      .eq('is_read', false);
    unreadCount = count || 0;
  }

  return (
    <AdminShell
      user={{
        fullName: session.fullName,
        email: session.email,
        roles: session.roles,
        permissions: Array.from(session.permissions),
        isSuperAdmin: session.isSuperAdmin,
      }}
      unreadNotifications={unreadCount}
    >
      {children}
    </AdminShell>
  );
}
