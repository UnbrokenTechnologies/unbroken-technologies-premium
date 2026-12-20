'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { getIndianFinancialYearCode } from '@/lib/finance/fy';

export async function saveExpenseAction(input: {
  expenseDate: string;
  categoryId: string;
  vendorName: string;
  description: string;
  amount: number;
  taxAmount: number;
  paymentMethodCode: string;
  referenceNumber?: string;
  receiptPath?: string;
  employeeId?: string;
}) {
  const session = await requireStaffSession('expenses.create');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const fyCode = getIndianFinancialYearCode(new Date(input.expenseDate));
  const { data: expNo } = await admin.rpc('generate_document_number', {
    p_doc_type: 'expense',
    p_fy_code: fyCode,
  });

  const { error } = await admin.from('expenses').insert({
    expense_number: (expNo as string) || `UT/EXP/${fyCode}/${Date.now().toString().slice(-4)}`,
    financial_year_code: fyCode,
    expense_date: input.expenseDate,
    category_id: input.categoryId,
    vendor_name: input.vendorName.trim(),
    description: input.description.trim(),
    amount: Number(input.amount),
    tax_amount: Number(input.taxAmount || 0),
    payment_method_code: input.paymentMethodCode || null,
    reference_number: input.referenceNumber?.trim() || null,
    receipt_path: input.receiptPath || null,
    employee_id: input.employeeId || null,
    approval_status: 'submitted',
    created_by: session.userId,
    updated_by: session.userId,
  });

  if (error) throw new Error(error.message);
  revalidatePath('/admin/finance/expenses');
  revalidatePath('/admin/dashboard');
}

export async function approveExpenseAction(expenseId: string, status: 'approved' | 'rejected') {
  const session = await requireStaffSession('expenses.approve');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin
    .from('expenses')
    .update({
      approval_status: status,
      approved_by: session.userId,
      approved_at: new Date().toISOString(),
      updated_by: session.userId,
    })
    .eq('id', expenseId);

  if (error) throw new Error(error.message);
  revalidatePath('/admin/finance/expenses');
  revalidatePath('/admin/dashboard');
}

export async function saveBankAccountAction(input: {
  id?: string;
  accountName: string;
  bankName: string;
  branch?: string;
  accountNumber: string;
  ifscCode: string;
  upiId?: string;
  isDefault: boolean;
}) {
  const session = await requireStaffSession('settings.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  if (input.isDefault) {
    await admin.from('bank_accounts').update({ is_default: false }).neq('id', '00000000-0000-0000-0000-000000000000');
  }

  const payload = {
    account_name: input.accountName.trim(),
    bank_name: input.bankName.trim(),
    branch: input.branch?.trim() || null,
    account_number: input.accountNumber.trim(),
    ifsc_code: input.ifscCode.trim().toUpperCase(),
    upi_id: input.upiId?.trim() || null,
    is_default: input.isDefault,
    updated_by: session.userId,
  };

  if (input.id) {
    const { error } = await admin.from('bank_accounts').update(payload).eq('id', input.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await admin.from('bank_accounts').insert(payload);
    if (error) throw new Error(error.message);
  }

  await admin.from('audit_logs').insert({
    actor_user_id: session.userId,
    action: 'save_bank_account',
    entity_type: 'bank_account',
    new_values: { bankName: payload.bank_name, isDefault: payload.is_default },
  });

  revalidatePath('/admin/finance/bank-accounts');
}

export async function saveProjectAction(input: {
  customerId: string;
  projectName: string;
  projectValue: number;
  startDate?: string;
  expectedDeliveryDate?: string;
  description?: string;
  technologyStack?: string;
}) {
  const session = await requireStaffSession('projects.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data: code } = await admin.rpc('generate_document_number', {
    p_doc_type: 'project',
    p_fy_code: null,
  });

  const stack = (input.technologyStack || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const { data, error } = await admin
    .from('projects')
    .insert({
      project_code: (code as string) || `UT/PRJ/${Date.now().toString().slice(-4)}`,
      customer_id: input.customerId,
      project_name: input.projectName.trim(),
      project_value: Number(input.projectValue || 0),
      start_date: input.startDate || null,
      expected_delivery_date: input.expectedDeliveryDate || null,
      description: input.description?.trim() || null,
      technology_stack: stack,
      status: 'planning',
      created_by: session.userId,
      updated_by: session.userId,
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  revalidatePath('/admin/projects');
  return data.id as string;
}

export async function updateProjectStatusAction(
  projectId: string,
  status: string,
  progressPercentage: number
) {
  const session = await requireStaffSession('projects.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin
    .from('projects')
    .update({
      status,
      progress_percentage: Math.min(100, Math.max(0, progressPercentage)),
      actual_delivery_date: status === 'delivered' ? new Date().toISOString().slice(0, 10) : null,
      updated_by: session.userId,
    })
    .eq('id', projectId);

  if (error) throw new Error(error.message);
  revalidatePath('/admin/projects');
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath('/admin/dashboard');
}

export async function addProjectTaskAction(input: {
  projectId: string;
  title: string;
  priority: string;
  dueDate?: string;
}) {
  const session = await requireStaffSession('projects.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin.from('project_tasks').insert({
    project_id: input.projectId,
    title: input.title.trim(),
    priority: input.priority || 'medium',
    due_date: input.dueDate || null,
    created_by: session.userId,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/projects/${input.projectId}`);
}

export async function updateProjectTaskStatusAction(taskId: string, projectId: string, status: string) {
  await requireStaffSession('projects.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  await admin
    .from('project_tasks')
    .update({
      status,
      completed_at: status === 'done' ? new Date().toISOString() : null,
    })
    .eq('id', taskId);
  revalidatePath(`/admin/projects/${projectId}`);
}

export async function saveEmployeeAction(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  departmentId?: string;
  designation: string;
  employmentType: string;
  joiningDate: string;
}) {
  const session = await requireStaffSession('hr.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data: code } = await admin.rpc('generate_document_number', {
    p_doc_type: 'employee',
    p_fy_code: null,
  });

  const { error } = await admin.from('employees').insert({
    employee_code: (code as string) || `UT/EMP/${Date.now().toString().slice(-4)}`,
    first_name: input.firstName.trim(),
    last_name: input.lastName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || null,
    department_id: input.departmentId || null,
    designation: input.designation.trim(),
    employment_type: input.employmentType || 'full_time',
    joining_date: input.joiningDate,
    created_by: session.userId,
    updated_by: session.userId,
  });
  if (error) throw new Error(error.message);
  revalidatePath('/admin/hr/employees');
}

export async function toggleRolePermissionAction(roleId: string, permissionId: string, enable: boolean) {
  const session = await requireStaffSession('permissions.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  if (enable) {
    await admin.from('role_permissions').upsert({ role_id: roleId, permission_id: permissionId }, { onConflict: 'role_id,permission_id' });
  } else {
    await admin.from('role_permissions').delete().eq('role_id', roleId).eq('permission_id', permissionId);
  }

  await admin.from('audit_logs').insert({
    actor_user_id: session.userId,
    action: enable ? 'grant_permission' : 'revoke_permission',
    entity_type: 'role_permission',
    new_values: { roleId, permissionId, enable },
  });

  revalidatePath('/admin/hr/roles');
}

export async function assignUserRoleAction(userId: string, roleId: string) {
  const session = await requireStaffSession('users.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  await admin.from('user_roles').delete().eq('user_id', userId);
  const { error } = await admin.from('user_roles').insert({
    user_id: userId,
    role_id: roleId,
    assigned_by: session.userId,
  });
  if (error) throw new Error(error.message);

  await admin.from('audit_logs').insert({
    actor_user_id: session.userId,
    action: 'assign_user_role',
    entity_type: 'user_role',
    entity_id: userId,
    new_values: { roleId },
  });

  revalidatePath('/admin/hr/roles');
}

export async function saveJobOpeningAction(input: {
  title: string;
  slug: string;
  departmentName: string;
  location: string;
  employmentType: string;
  summary: string;
  isPublished: boolean;
}) {
  const session = await requireStaffSession('hr.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin.from('job_openings').insert({
    title: input.title.trim(),
    slug: input.slug.trim(),
    department_name: input.departmentName.trim(),
    location: input.location.trim(),
    employment_type: input.employmentType,
    summary: input.summary.trim(),
    is_published: input.isPublished,
    status: input.isPublished ? 'open' : 'draft',
    created_by: session.userId,
  });
  if (error) throw new Error(error.message);
  revalidateTag('cms');
  revalidatePath('/admin/hr/careers');
  revalidatePath('/careers');
}
