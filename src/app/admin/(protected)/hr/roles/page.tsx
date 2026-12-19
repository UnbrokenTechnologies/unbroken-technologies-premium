import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { RolesMatrixClient } from '@/components/admin/RolesMatrixClient';

export const dynamic = 'force-dynamic';

export default async function AdminRolesPage() {
  await requireStaffSession('permissions.manage');
  const admin = createSupabaseAdminClient();

  const [rolesRes, permsRes, rpRes, usersRes] = admin
    ? await Promise.all([
        admin.from('roles').select('*').order('hierarchy_level'),
        admin.from('permissions').select('*').order('code'),
        admin.from('role_permissions').select('role_id, permission_id'),
        admin.from('profiles').select('id, full_name, email, user_roles(role_id)').order('full_name'),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Roles &amp; Permissions (RBAC)</h1>
        <p className="text-xs text-ink-body">Enforced across UI navigation, Next.js Server Actions, API routes, and PostgreSQL Row Level Security.</p>
      </div>
      <RolesMatrixClient
        roles={rolesRes.data || []}
        permissions={permsRes.data || []}
        rolePermissions={rpRes.data || []}
        users={(usersRes.data as unknown as Parameters<typeof RolesMatrixClient>[0]['users']) || []}
      />
    </div>
  );
}
