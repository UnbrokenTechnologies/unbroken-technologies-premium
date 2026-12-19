import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { EmployeesClient } from '@/components/admin/EmployeesClient';

export const dynamic = 'force-dynamic';

export default async function AdminEmployeesPage() {
  await requireStaffSession('hr.view');
  const admin = createSupabaseAdminClient();
  const [empRes, deptRes] = admin
    ? await Promise.all([
        admin.from('employees').select('*, departments!employees_department_id_fkey(name)').order('employee_code'),
        admin.from('departments').select('id, name').order('name'),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Employees &amp; Departments</h1>
        <p className="text-xs text-ink-body">Staff directory, designations, and department structure.</p>
      </div>
      <EmployeesClient
        employees={(empRes.data as unknown as Parameters<typeof EmployeesClient>[0]['employees']) || []}
        departments={deptRes.data || []}
      />
    </div>
  );
}
