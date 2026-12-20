import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import type { PermissionCode, StaffSession } from '@/lib/permissions/rbac';
import { assertPermission } from '@/lib/permissions/rbac';

export const getStaffSession = cache(async (): Promise<StaffSession | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const admin = createSupabaseAdminClient() || supabase;

  const [{ data: profile }, { data: userRoles }] = await Promise.all([
    admin
      .from('profiles')
      .select('id, full_name, email, is_active')
      .eq('id', user.id)
      .maybeSingle(),
    admin
      .from('user_roles')
      .select('roles ( id, slug, name )')
      .eq('user_id', user.id),
  ]);

  if (!profile || !profile.is_active) return null;

  const roleSlugs: string[] = [];
  const roleIds: string[] = [];

  for (const row of userRoles || []) {
    const r = (row as unknown as { roles?: { id: string; slug: string } }).roles;
    if (r) {
      roleSlugs.push(r.slug);
      roleIds.push(r.id);
    }
  }

  if (roleIds.length === 0) return null;

  const isSuperAdmin = roleSlugs.includes('super_admin');
  const perms = new Set<PermissionCode>();

  if (!isSuperAdmin) {
    const { data: rolePerms } = await admin
      .from('role_permissions')
      .select('permissions ( code )')
      .in('role_id', roleIds);

    for (const row of rolePerms || []) {
      const p = (row as unknown as { permissions?: { code: PermissionCode } }).permissions;
      if (p?.code) perms.add(p.code);
    }
  }

  return {
    userId: user.id,
    email: profile.email,
    fullName: profile.full_name,
    roles: roleSlugs,
    permissions: perms,
    isSuperAdmin,
  };
});

export async function requireStaffSession(permission?: PermissionCode): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) {
    redirect('/admin/login');
  }
  if (permission) {
    assertPermission(session, permission);
  }
  return session;
}
