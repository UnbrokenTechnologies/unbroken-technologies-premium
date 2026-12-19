export type PermissionCode =
  | 'dashboard.view'
  | 'cms.view'
  | 'cms.manage'
  | 'seo.view'
  | 'seo.manage'
  | 'leads.view'
  | 'leads.create'
  | 'leads.edit'
  | 'customers.view'
  | 'customers.create'
  | 'customers.edit'
  | 'quotations.view'
  | 'quotations.create'
  | 'quotations.edit'
  | 'quotations.approve'
  | 'invoices.view'
  | 'invoices.create'
  | 'invoices.edit'
  | 'invoices.issue'
  | 'invoices.cancel'
  | 'payments.view'
  | 'payments.record'
  | 'payments.reverse'
  | 'expenses.view'
  | 'expenses.create'
  | 'expenses.edit'
  | 'expenses.approve'
  | 'projects.view'
  | 'projects.manage'
  | 'hr.view'
  | 'hr.manage'
  | 'reports.view'
  | 'reports.export'
  | 'settings.manage'
  | 'users.view'
  | 'users.manage'
  | 'permissions.manage'
  | 'audit.view';

export interface StaffSession {
  userId: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: Set<PermissionCode>;
  isSuperAdmin: boolean;
}

export function checkPermission(session: StaffSession | null, code: PermissionCode): boolean {
  if (!session) return false;
  if (session.isSuperAdmin) return true;
  return session.permissions.has(code);
}

export function assertPermission(session: StaffSession | null, code: PermissionCode): asserts session is StaffSession {
  if (!checkPermission(session, code)) {
    throw new Error(`Forbidden: missing required permission "${code}"`);
  }
}
