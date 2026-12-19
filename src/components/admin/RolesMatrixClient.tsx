'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { assignUserRoleAction, toggleRolePermissionAction } from '@/actions/operations';

export function RolesMatrixClient({
  roles,
  permissions,
  rolePermissions,
  users,
}: {
  roles: Array<{ id: string; name: string; slug: string; description: string | null }>;
  permissions: Array<{ id: string; module: string; action: string; code: string }>;
  rolePermissions: Array<{ role_id: string; permission_id: string }>;
  users: Array<{ id: string; full_name: string; email: string; user_roles: Array<{ role_id: string }> }>;
}) {
  const router = useRouter();
  const rpSet = new Set(rolePermissions.map((rp) => `${rp.role_id}:${rp.permission_id}`));

  return (
    <div className="space-y-8">
      {/* Staff User Role Assignment */}
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold">Staff Users &amp; Role Assignment</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-4 py-2.5 text-left">User</th>
                <th className="px-4 py-2.5 text-left">Email</th>
                <th className="px-4 py-2.5 text-left">Assigned Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {users.map((u) => {
                const currentRoleId = u.user_roles?.[0]?.role_id || '';
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-semibold">{u.full_name}</td>
                    <td className="px-4 py-3 text-xs text-ink-body">{u.email}</td>
                    <td className="px-4 py-3">
                      <select
                        value={currentRoleId}
                        onChange={async (e) => {
                          try {
                            await assignUserRoleAction(u.id, e.target.value);
                            toast.success('Role updated');
                            router.refresh();
                          } catch (err) {
                            toast.error(err instanceof Error ? err.message : 'Failed');
                          }
                        }}
                        className="rounded-lg border border-surface-border bg-white px-3 py-1.5 text-xs font-semibold"
                      >
                        <option value="">No role assigned</option>
                        {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Granular Permission Matrix */}
      <div className="enterprise-card p-6 space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold">Role Permission Matrix</h2>
          <p className="text-xs text-ink-body">Super Admin retains unrestricted access across all permissions automatically.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-surface-light uppercase text-ink-body border-b border-surface-border">
              <tr>
                <th className="px-3 py-2.5 text-left sticky left-0 bg-surface-light">Permission</th>
                {roles.map((r) => (
                  <th key={r.id} className="px-2.5 py-2.5 text-center whitespace-nowrap">
                    {r.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {permissions.map((perm) => (
                <tr key={perm.id} className="hover:bg-surface-light/40">
                  <td className="px-3 py-2 font-mono font-semibold sticky left-0 bg-white">
                    {perm.code}
                  </td>
                  {roles.map((role) => {
                    const isSuper = role.slug === 'super_admin';
                    const checked = isSuper || rpSet.has(`${role.id}:${perm.id}`);
                    return (
                      <td key={role.id} className="px-2.5 py-2 text-center">
                        {isSuper ? (
                          <Badge variant="brand">ALL</Badge>
                        ) : (
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={async (e) => {
                              try {
                                await toggleRolePermissionAction(role.id, perm.id, e.target.checked);
                                router.refresh();
                              } catch (err) {
                                toast.error(err instanceof Error ? err.message : 'Failed');
                              }
                            }}
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
