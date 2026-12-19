'use server';

import { revalidatePath } from 'next/cache';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { customerSchema } from '@/lib/validations/schemas';
import { getStateNameByCode } from '@/lib/tax/indian-states';

export async function createLeadAction(formData: {
  fullName: string;
  companyName?: string;
  email?: string;
  phone: string;
  source: string;
  priority: string;
  serviceInterest?: string;
  requirements?: string;
}) {
  const session = await requireStaffSession('leads.create');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data: leadCode } = await admin.rpc('generate_document_number', {
    p_doc_type: 'lead',
    p_fy_code: null,
  });

  const { data, error } = await admin
    .from('leads')
    .insert({
      lead_code: (leadCode as string) || `UT/LEAD/${Date.now().toString().slice(-6)}`,
      full_name: formData.fullName.trim(),
      company_name: formData.companyName?.trim() || null,
      email: formData.email?.trim() || null,
      phone: formData.phone.trim(),
      source: formData.source || 'direct',
      priority: formData.priority || 'medium',
      service_interest: formData.serviceInterest?.trim() || null,
      requirements: formData.requirements?.trim() || null,
      created_by: session.userId,
      updated_by: session.userId,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  await admin.from('lead_activities').insert({
    lead_id: data.id,
    activity_type: 'created',
    title: 'Lead created manually in CRM',
    performed_by: session.userId,
  });

  revalidatePath('/admin/crm/leads');
  return data;
}

export async function updateLeadStatusAction(leadId: string, status: string) {
  const session = await requireStaffSession('leads.edit');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { error } = await admin
    .from('leads')
    .update({ status, updated_by: session.userId })
    .eq('id', leadId);

  if (error) throw new Error(error.message);

  await admin.from('lead_activities').insert({
    lead_id: leadId,
    activity_type: 'status_change',
    title: `Lead moved to ${status.replace(/_/g, ' ')}`,
    performed_by: session.userId,
  });

  revalidatePath('/admin/crm/leads');
}

export async function addLeadNoteAndFollowupAction(input: {
  leadId: string;
  note?: string;
  followupAt?: string;
  channel?: string;
  agenda?: string;
}) {
  const session = await requireStaffSession('leads.edit');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  if (input.note?.trim()) {
    await admin.from('lead_notes').insert({
      lead_id: input.leadId,
      content: input.note.trim(),
      created_by: session.userId,
    });
    await admin.from('lead_activities').insert({
      lead_id: input.leadId,
      activity_type: 'note',
      title: 'Note added',
      description: input.note.trim().slice(0, 160),
      performed_by: session.userId,
    });
  }

  if (input.followupAt && input.agenda?.trim()) {
    await admin.from('lead_followups').insert({
      lead_id: input.leadId,
      followup_at: input.followupAt,
      channel: input.channel || 'call',
      agenda: input.agenda.trim(),
      created_by: session.userId,
    });
    await admin
      .from('leads')
      .update({ next_followup_at: input.followupAt, updated_by: session.userId })
      .eq('id', input.leadId);
  }

  revalidatePath('/admin/crm/leads');
}

export async function convertLeadToCustomerAction(leadId: string) {
  const session = await requireStaffSession('customers.create');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data: lead, error: leadErr } = await admin
    .from('leads')
    .select('*')
    .eq('id', leadId)
    .single();
  if (leadErr || !lead) throw new Error('Lead not found');

  if (lead.converted_customer_id) {
    return { customerId: lead.converted_customer_id as string, alreadyConverted: true };
  }

  const { data: custCode } = await admin.rpc('generate_document_number', {
    p_doc_type: 'customer',
    p_fy_code: null,
  });

  const { data: customer, error: custErr } = await admin
    .from('customers')
    .insert({
      customer_code: (custCode as string) || `UT/CUST/${Date.now().toString().slice(-6)}`,
      customer_type: lead.company_name ? 'company' : 'individual',
      customer_name: lead.full_name,
      company_name: lead.company_name,
      contact_person: lead.full_name,
      mobile: lead.phone,
      whatsapp: lead.whatsapp || lead.phone,
      email: lead.email,
      source_lead_id: lead.id,
      created_by: session.userId,
      updated_by: session.userId,
    })
    .select('id')
    .single();

  if (custErr || !customer) throw new Error(custErr?.message || 'Failed to create customer');

  await admin
    .from('leads')
    .update({
      converted_customer_id: customer.id,
      converted_at: new Date().toISOString(),
      status: 'won',
      updated_by: session.userId,
    })
    .eq('id', lead.id);

  await admin.from('lead_activities').insert({
    lead_id: lead.id,
    activity_type: 'converted',
    title: 'Lead converted to Customer Master',
    performed_by: session.userId,
  });

  revalidatePath('/admin/crm/leads');
  revalidatePath('/admin/customers');
  return { customerId: customer.id as string, alreadyConverted: false };
}

export async function saveCustomerAction(rawInput: unknown, customerId?: string) {
  const session = await requireStaffSession(customerId ? 'customers.edit' : 'customers.create');
  const parsed = customerSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new Error(parsed.error.errors[0]?.message || 'Validation failed');
  }
  const d = parsed.data;
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const stateName = d.state || getStateNameByCode(d.stateCode);

  if (customerId) {
    const { data, error } = await admin
      .from('customers')
      .update({
        customer_type: d.customerType,
        customer_name: d.customerName,
        company_name: d.companyName || null,
        contact_person: d.contactPerson || null,
        designation: d.designation || null,
        mobile: d.mobile,
        whatsapp: d.whatsapp || null,
        email: d.email || null,
        gstin: d.gstin || null,
        pan: d.pan || null,
        billing_address: d.billingAddress || null,
        shipping_address: d.shippingAddress || null,
        country: d.country,
        state: stateName,
        state_code: d.stateCode,
        city: d.city || null,
        pin_code: d.pinCode || null,
        payment_terms: d.paymentTerms || null,
        opening_balance: d.openingBalance,
        internal_notes: d.internalNotes || null,
        status: d.status,
        updated_by: session.userId,
      })
      .eq('id', customerId)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    revalidatePath('/admin/customers');
    revalidatePath(`/admin/customers/${customerId}`);
    return data;
  }

  // Duplicate detection check by mobile/email
  const { data: dupes } = await admin
    .from('customers')
    .select('id, customer_name, mobile, email')
    .or(`mobile.eq.${d.mobile}${d.email ? `,email.eq.${d.email}` : ''}`)
    .limit(1);

  if (dupes && dupes.length > 0) {
    throw new Error(
      `Duplicate customer detected: ${dupes[0].customer_name} (${dupes[0].mobile}). Please edit the existing record instead.`
    );
  }

  const { data: custCode } = await admin.rpc('generate_document_number', {
    p_doc_type: 'customer',
    p_fy_code: null,
  });

  const { data, error } = await admin
    .from('customers')
    .insert({
      customer_code: (custCode as string) || `UT/CUST/${Date.now().toString().slice(-6)}`,
      customer_type: d.customerType,
      customer_name: d.customerName,
      company_name: d.companyName || null,
      contact_person: d.contactPerson || null,
      designation: d.designation || null,
      mobile: d.mobile,
      whatsapp: d.whatsapp || null,
      email: d.email || null,
      gstin: d.gstin || null,
      pan: d.pan || null,
      billing_address: d.billingAddress || null,
      shipping_address: d.shippingAddress || null,
      country: d.country,
      state: stateName,
      state_code: d.stateCode,
      city: d.city || null,
      pin_code: d.pinCode || null,
      payment_terms: d.paymentTerms || 'Net 15 Days',
      opening_balance: d.openingBalance,
      internal_notes: d.internalNotes || null,
      status: d.status,
      created_by: session.userId,
      updated_by: session.userId,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  revalidatePath('/admin/customers');
  return data;
}
