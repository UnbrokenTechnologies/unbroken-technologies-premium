'use server';

import { revalidatePath } from 'next/cache';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { calculateFinancialDocument, calculateMilestones } from '@/lib/finance/calculator';
import { quotationSchema, paymentRecordSchema, type lineItemSchema } from '@/lib/validations/schemas';
import { getIndianFinancialYearCode } from '@/lib/finance/fy';
import { renderFinancialPdfBuffer, generateUpiQrDataUrl } from '@/lib/pdf/render';
import { sendEmailWithLogging, wrapBrandedEmailHtml } from '@/lib/email/mailer';
import { formatINR, formatIndianDate, escapeHtml } from '@/lib/utils';
import type { DocumentTemplateCode } from '@/types/database';
import type { z } from 'zod';

type LineInput = z.infer<typeof lineItemSchema>;

export async function saveItemAction(input: {
  id?: string;
  itemCode: string;
  itemType: 'product' | 'service';
  name: string;
  description?: string;
  hsnSacCode?: string;
  unit: string;
  defaultRate: number;
  defaultTaxRate: number;
  isActive: boolean;
}) {
  const session = await requireStaffSession('quotations.create');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const payload = {
    item_code: input.itemCode.trim().toUpperCase(),
    item_type: input.itemType,
    name: input.name.trim(),
    description: input.description?.trim() || null,
    hsn_sac_code: input.hsnSacCode?.trim() || null,
    unit: input.unit,
    default_rate: Number(input.defaultRate || 0),
    default_tax_rate: Number(input.defaultTaxRate || 0),
    is_active: input.isActive,
    updated_by: session.userId,
  };

  if (input.id) {
    const { error } = await admin.from('items').update(payload).eq('id', input.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await admin.from('items').insert({ ...payload, created_by: session.userId });
    if (error) throw new Error(error.message);
  }
  revalidatePath('/admin/sales/items');
}

export async function saveQuotationAction(rawInput: unknown, existingId?: string) {
  const session = await requireStaffSession(existingId ? 'quotations.edit' : 'quotations.create');
  const parsed = quotationSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new Error(parsed.error.errors[0]?.message || 'Invalid quotation input');
  }
  const d = parsed.data;
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const [{ data: comp }, { data: cust }] = await Promise.all([
    admin.from('company_settings').select('*').limit(1).maybeSingle(),
    admin.from('customers').select('*').eq('id', d.customerId).single(),
  ]);
  if (!cust) throw new Error('Customer not found');

  const supplierCode = comp?.state_code || '19';
  const posCode = d.placeOfSupplyCode || cust.state_code || supplierCode;

  // Always recalculate totals on server using Decimal.js
  const calc = calculateFinancialDocument({
    items: d.items.map((it) => ({
      itemId: it.itemId || null,
      name: it.name,
      description: it.description || null,
      hsnSacCode: it.hsnSacCode || null,
      quantity: it.quantity,
      unit: it.unit,
      unitPrice: it.unitPrice,
      discountType: it.discountType,
      discountValue: it.discountValue,
      taxRate: it.taxRate,
    })),
    taxEnabled: d.taxEnabled,
    taxMode: d.taxMode,
    supplierStateCode: supplierCode,
    placeOfSupplyCode: posCode,
    overallDiscountType: d.overallDiscountType,
    overallDiscountValue: d.overallDiscountValue,
    additionalCharges: d.additionalCharges,
    roundingEnabled: d.roundingEnabled,
  });

  const qDate = new Date(d.quotationDate);
  const validUntilDate = new Date(qDate.getTime() + d.validityDays * 86_400_000);
  const validUntilStr = validUntilDate.toISOString().slice(0, 10);
  const fyCode = getIndianFinancialYearCode(qDate);

  const defaultMilestones =
    d.milestones && d.milestones.length > 0
      ? d.milestones
      : [
          { title: 'Advance Payment', percentage: 50, dueStage: 'On Quotation Acceptance' },
          { title: 'Second Milestone', percentage: 30, dueStage: 'On Development Review' },
          { title: 'Final Payment', percentage: 20, dueStage: 'On Delivery & Handover' },
        ];
  const calculatedMilestones = calculateMilestones(calc.grandTotal, defaultMilestones);

  let quotationId = existingId;
  let quotationNumber = '';
  let versionNumber = 1;

  if (existingId) {
    const { data: cur } = await admin.from('quotations').select('*').eq('id', existingId).single();
    if (!cur) throw new Error('Quotation not found');
    quotationNumber = cur.quotation_number;
    versionNumber = cur.version_number;

    const { error } = await admin
      .from('quotations')
      .update({
        customer_id: d.customerId,
        project_name: d.projectName,
        quotation_date: d.quotationDate,
        valid_until: validUntilStr,
        validity_days: d.validityDays,
        development_timeline_days: d.developmentTimelineDays,
        currency: d.currency,
        tax_enabled: d.taxEnabled,
        tax_mode: d.taxMode,
        place_of_supply_state: d.placeOfSupplyState,
        place_of_supply_code: posCode,
        overall_discount_type: d.overallDiscountType,
        overall_discount_value: d.overallDiscountValue,
        additional_charges: Number(calc.additionalCharges),
        rounding_enabled: d.roundingEnabled,
        subtotal: Number(calc.subtotal),
        item_discount_total: Number(calc.itemDiscountTotal),
        overall_discount_amount: Number(calc.overallDiscountAmount),
        taxable_amount: Number(calc.taxableAmount),
        cgst_amount: Number(calc.cgstAmount),
        sgst_amount: Number(calc.sgstAmount),
        igst_amount: Number(calc.igstAmount),
        tax_amount: Number(calc.taxAmount),
        round_off: Number(calc.roundOff),
        grand_total: Number(calc.grandTotal),
        project_overview: d.projectOverview || null,
        scope_of_work: d.scopeOfWork || null,
        key_deliverables: d.keyDeliverables || [],
        features_modules: d.featuresModules || [],
        technology_stack: d.technologyStack || [],
        maintenance_support: d.maintenanceSupport || null,
        exclusions: d.exclusions || null,
        terms_and_conditions: d.termsAndConditions || null,
        additional_notes: d.additionalNotes || null,
        template_code: d.templateCode,
        customer_snapshot: cust,
        company_snapshot: comp || {},
        updated_by: session.userId,
      })
      .eq('id', existingId);

    if (error) throw new Error(error.message);

    await admin.from('quotation_items').delete().eq('quotation_id', existingId);
    await admin.from('quotation_milestones').delete().eq('quotation_id', existingId);
  } else {
    const { data: qNum } = await admin.rpc('generate_document_number', {
      p_doc_type: 'quotation',
      p_fy_code: fyCode,
    });
    quotationNumber = (qNum as string) || `UT/QTN/${fyCode}/${Date.now().toString().slice(-4)}`;

    const { data: inserted, error } = await admin
      .from('quotations')
      .insert({
        quotation_number: quotationNumber,
        version_number: 1,
        customer_id: d.customerId,
        lead_id: d.leadId || null,
        financial_year_code: fyCode,
        project_name: d.projectName,
        quotation_date: d.quotationDate,
        valid_until: validUntilStr,
        validity_days: d.validityDays,
        development_timeline_days: d.developmentTimelineDays,
        currency: d.currency,
        tax_enabled: d.taxEnabled,
        tax_mode: d.taxMode,
        place_of_supply_state: d.placeOfSupplyState,
        place_of_supply_code: posCode,
        overall_discount_type: d.overallDiscountType,
        overall_discount_value: d.overallDiscountValue,
        additional_charges: Number(calc.additionalCharges),
        rounding_enabled: d.roundingEnabled,
        subtotal: Number(calc.subtotal),
        item_discount_total: Number(calc.itemDiscountTotal),
        overall_discount_amount: Number(calc.overallDiscountAmount),
        taxable_amount: Number(calc.taxableAmount),
        cgst_amount: Number(calc.cgstAmount),
        sgst_amount: Number(calc.sgstAmount),
        igst_amount: Number(calc.igstAmount),
        tax_amount: Number(calc.taxAmount),
        round_off: Number(calc.roundOff),
        grand_total: Number(calc.grandTotal),
        status: 'draft',
        project_overview: d.projectOverview || null,
        scope_of_work: d.scopeOfWork || null,
        key_deliverables: d.keyDeliverables || [],
        features_modules: d.featuresModules || [],
        technology_stack: d.technologyStack || [],
        maintenance_support: d.maintenanceSupport || null,
        exclusions: d.exclusions || null,
        terms_and_conditions: d.termsAndConditions || null,
        additional_notes: d.additionalNotes || null,
        prepared_by: session.userId,
        template_code: d.templateCode,
        customer_snapshot: cust,
        company_snapshot: comp || {},
        created_by: session.userId,
        updated_by: session.userId,
      })
      .select('id')
      .single();

    if (error || !inserted) throw new Error(error?.message || 'Failed to save quotation');
    quotationId = inserted.id;
  }

  await admin.from('quotation_items').insert(
    calc.items.map((it) => ({
      quotation_id: quotationId,
      item_id: it.itemId || null,
      sort_order: it.sortOrder,
      name: it.name,
      description: it.description || null,
      hsn_sac_code: it.hsnSacCode || null,
      quantity: Number(it.quantity),
      unit: it.unit,
      unit_price: Number(it.unitPrice),
      discount_type: it.discountType,
      discount_value: Number(it.discountValue),
      discount_amount: Number(it.discountAmount),
      tax_rate: Number(it.taxRate),
      taxable_value: Number(it.taxableValue),
      cgst_amount: Number(it.cgstAmount),
      sgst_amount: Number(it.sgstAmount),
      igst_amount: Number(it.igstAmount),
      tax_amount: Number(it.taxAmount),
      line_total: Number(it.lineTotal),
    }))
  );

  await admin.from('quotation_milestones').insert(
    calculatedMilestones.map((m) => ({
      quotation_id: quotationId,
      sort_order: m.sortOrder,
      title: m.title,
      percentage: Number(m.percentage),
      amount: Number(m.amount),
      due_stage: m.dueStage || null,
    }))
  );

  await admin.from('quotation_versions').upsert(
    {
      quotation_id: quotationId,
      version_number: versionNumber,
      snapshot: { ...d, totals: calc, milestones: calculatedMilestones },
      change_notes: existingId ? 'Updated draft' : 'Initial creation',
      created_by: session.userId,
    },
    { onConflict: 'quotation_id,version_number' }
  );

  revalidatePath('/admin/quotations');
  revalidatePath(`/admin/quotations/${quotationId}`);
  return { id: quotationId!, quotationNumber };
}

export async function reviseQuotationAction(quotationId: string) {
  const session = await requireStaffSession('quotations.edit');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data: q } = await admin
    .from('quotations')
    .select('*, quotation_items(*), quotation_milestones(*)')
    .eq('id', quotationId)
    .single();
  if (!q) throw new Error('Quotation not found');

  const nextVer = (q.version_number || 1) + 1;

  // Save snapshot of old version
  await admin.from('quotation_versions').upsert(
    {
      quotation_id: q.id,
      version_number: q.version_number,
      snapshot: q,
      change_notes: `Revised to v${nextVer}`,
      created_by: session.userId,
    },
    { onConflict: 'quotation_id,version_number' }
  );

  // Create new draft revision preserving history
  const newNumber = `${q.quotation_number.split('-R')[0]}-R${nextVer}`;
  const { data: rev, error } = await admin
    .from('quotations')
    .insert({
      quotation_number: newNumber,
      version_number: nextVer,
      parent_quotation_id: q.id,
      customer_id: q.customer_id,
      lead_id: q.lead_id,
      financial_year_code: q.financial_year_code,
      project_name: q.project_name,
      quotation_date: new Date().toISOString().slice(0, 10),
      valid_until: new Date(Date.now() + q.validity_days * 86_400_000).toISOString().slice(0, 10),
      validity_days: q.validity_days,
      development_timeline_days: q.development_timeline_days,
      currency: q.currency,
      tax_enabled: q.tax_enabled,
      tax_mode: q.tax_mode,
      place_of_supply_state: q.place_of_supply_state,
      place_of_supply_code: q.place_of_supply_code,
      overall_discount_type: q.overall_discount_type,
      overall_discount_value: q.overall_discount_value,
      additional_charges: q.additional_charges,
      rounding_enabled: q.rounding_enabled,
      subtotal: q.subtotal,
      item_discount_total: q.item_discount_total,
      overall_discount_amount: q.overall_discount_amount,
      taxable_amount: q.taxable_amount,
      cgst_amount: q.cgst_amount,
      sgst_amount: q.sgst_amount,
      igst_amount: q.igst_amount,
      tax_amount: q.tax_amount,
      round_off: q.round_off,
      grand_total: q.grand_total,
      status: 'draft',
      project_overview: q.project_overview,
      scope_of_work: q.scope_of_work,
      key_deliverables: q.key_deliverables,
      features_modules: q.features_modules,
      technology_stack: q.technology_stack,
      maintenance_support: q.maintenance_support,
      exclusions: q.exclusions,
      terms_and_conditions: q.terms_and_conditions,
      additional_notes: q.additional_notes,
      prepared_by: session.userId,
      customer_snapshot: q.customer_snapshot,
      company_snapshot: q.company_snapshot,
      template_code: q.template_code,
      created_by: session.userId,
      updated_by: session.userId,
    })
    .select('id')
    .single();

  if (error || !rev) throw new Error(error?.message || 'Revision failed');

  const items = (q.quotation_items as Array<Record<string, unknown>>) || [];
  if (items.length) {
    await admin.from('quotation_items').insert(
      items.map((it) => ({
        quotation_id: rev.id,
        item_id: it.item_id,
        sort_order: it.sort_order,
        name: it.name,
        description: it.description,
        hsn_sac_code: it.hsn_sac_code,
        quantity: it.quantity,
        unit: it.unit,
        unit_price: it.unit_price,
        discount_type: it.discount_type,
        discount_value: it.discount_value,
        discount_amount: it.discount_amount,
        tax_rate: it.tax_rate,
        taxable_value: it.taxable_value,
        cgst_amount: it.cgst_amount,
        sgst_amount: it.sgst_amount,
        igst_amount: it.igst_amount,
        tax_amount: it.tax_amount,
        line_total: it.line_total,
      }))
    );
  }

  const milestones = (q.quotation_milestones as Array<Record<string, unknown>>) || [];
  if (milestones.length) {
    await admin.from('quotation_milestones').insert(
      milestones.map((m) => ({
        quotation_id: rev.id,
        sort_order: m.sort_order,
        title: m.title,
        percentage: m.percentage,
        amount: m.amount,
        due_stage: m.due_stage,
      }))
    );
  }

  await admin.from('quotations').update({ status: 'revised', updated_by: session.userId }).eq('id', quotationId);

  revalidatePath('/admin/quotations');
  return rev.id as string;
}

export async function updateQuotationStatusAction(quotationId: string, status: string, reason?: string) {
  const session = await requireStaffSession('quotations.approve');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const patch: Record<string, unknown> = { status, updated_by: session.userId };
  if (status === 'sent') patch.sent_at = new Date().toISOString();
  if (status === 'accepted') patch.accepted_at = new Date().toISOString();
  if (status === 'rejected') {
    patch.rejected_at = new Date().toISOString();
    patch.rejection_reason = reason || null;
  }

  const { error } = await admin.from('quotations').update(patch).eq('id', quotationId);
  if (error) throw new Error(error.message);

  revalidatePath('/admin/quotations');
  revalidatePath(`/admin/quotations/${quotationId}`);
}

export async function generateQuotationShareLinkAction(quotationId: string) {
  const session = await requireStaffSession('quotations.edit');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  const expiresAt = new Date(Date.now() + 14 * 86_400_000).toISOString();

  const { error } = await admin
    .from('quotations')
    .update({
      share_token: token,
      share_token_expires_at: expiresAt,
      status: 'sent',
      sent_at: new Date().toISOString(),
      updated_by: session.userId,
    })
    .eq('id', quotationId);

  if (error) throw new Error(error.message);
  revalidatePath(`/admin/quotations/${quotationId}`);
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
  return `${siteUrl}/documents/quotation/${token}`;
}

export async function convertQuotationToInvoiceAction(
  quotationId: string,
  mode: 'full' | 'milestone' | 'partial' | 'remaining' = 'full',
  milestoneId?: string,
  percentage?: number
) {
  const session = await requireStaffSession('invoices.create');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data, error } = await admin.rpc('convert_quotation_to_invoice', {
    p_quotation_id: quotationId,
    p_actor_id: session.userId,
    p_mode: mode,
    p_milestone_id: milestoneId || null,
    p_percentage: percentage || null,
    p_idempotency_key: `conv-${quotationId}-${mode}-${milestoneId || percentage || 'all'}-${Date.now()}`,
  });

  if (error) throw new Error(error.message);
  revalidatePath('/admin/quotations');
  revalidatePath(`/admin/quotations/${quotationId}`);
  revalidatePath('/admin/invoices');
  return (data as { id: string }).id;
}

export async function convertQuotationToProjectAction(quotationId: string) {
  const session = await requireStaffSession('projects.manage');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data: q } = await admin
    .from('quotations')
    .select('*, quotation_milestones(*)')
    .eq('id', quotationId)
    .single();
  if (!q) throw new Error('Quotation not found');

  const { data: projCode } = await admin.rpc('generate_document_number', {
    p_doc_type: 'project',
    p_fy_code: null,
  });

  const startDate = new Date().toISOString().slice(0, 10);
  const expectedDate = new Date(Date.now() + (q.development_timeline_days || 45) * 86_400_000)
    .toISOString()
    .slice(0, 10);

  const { data: proj, error } = await admin
    .from('projects')
    .insert({
      project_code: (projCode as string) || `UT/PRJ/${Date.now().toString().slice(-4)}`,
      customer_id: q.customer_id,
      quotation_id: q.id,
      project_name: q.project_name,
      description: q.project_overview || q.scope_of_work,
      project_value: q.grand_total,
      start_date: startDate,
      expected_delivery_date: expectedDate,
      technology_stack: q.technology_stack || [],
      status: 'planning',
      created_by: session.userId,
      updated_by: session.userId,
    })
    .select('id')
    .single();

  if (error || !proj) throw new Error(error?.message || 'Failed to create project');

  await admin.from('project_milestones').insert([
    { project_id: proj.id, title: 'Discovery & Architecture Sign-off', sort_order: 1, status: 'pending' },
    { project_id: proj.id, title: 'Core Build & Staging Review', sort_order: 2, status: 'pending' },
    { project_id: proj.id, title: 'UAT, Deployment & Handover', sort_order: 3, status: 'pending' },
  ]);

  revalidatePath('/admin/projects');
  return proj.id as string;
}

export async function saveInvoiceDraftAction(
  input: {
    customerId: string;
    documentType: 'tax_invoice' | 'non_gst_invoice' | 'proforma_invoice' | 'bill_of_supply';
    projectName?: string;
    poReference?: string;
    invoiceDate: string;
    dueDate: string;
    taxEnabled: boolean;
    taxMode: 'exclusive' | 'inclusive';
    reverseCharge?: boolean;
    placeOfSupplyState: string;
    placeOfSupplyCode: string;
    overallDiscountType: 'fixed' | 'percent';
    overallDiscountValue: number;
    additionalCharges: number;
    roundingEnabled: boolean;
    bankAccountId?: string | null;
    paymentTerms?: string;
    termsAndConditions?: string;
    notes?: string;
    templateCode: DocumentTemplateCode;
    items: LineInput[];
  },
  existingId?: string
) {
  const session = await requireStaffSession(existingId ? 'invoices.edit' : 'invoices.create');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const [{ data: comp }, { data: cust }] = await Promise.all([
    admin.from('company_settings').select('*').limit(1).maybeSingle(),
    admin.from('customers').select('*').eq('id', input.customerId).single(),
  ]);
  if (!cust) throw new Error('Customer not found');

  const supplierCode = comp?.state_code || '19';
  const posCode = input.placeOfSupplyCode || cust.state_code || supplierCode;

  const calc = calculateFinancialDocument({
    items: input.items.map((it) => ({
      itemId: it.itemId || null,
      name: it.name,
      description: it.description || null,
      hsnSacCode: it.hsnSacCode || null,
      quantity: it.quantity,
      unit: it.unit,
      unitPrice: it.unitPrice,
      discountType: it.discountType,
      discountValue: it.discountValue,
      taxRate: it.taxRate,
    })),
    taxEnabled: input.taxEnabled,
    taxMode: input.taxMode,
    supplierStateCode: supplierCode,
    placeOfSupplyCode: posCode,
    overallDiscountType: input.overallDiscountType,
    overallDiscountValue: input.overallDiscountValue,
    additionalCharges: input.additionalCharges,
    roundingEnabled: input.roundingEnabled,
  });

  const fyCode = getIndianFinancialYearCode(new Date(input.invoiceDate));
  let invoiceId = existingId;

  const payload = {
    document_type: input.documentType,
    customer_id: input.customerId,
    financial_year_code: fyCode,
    po_reference: input.poReference || null,
    project_name: input.projectName || null,
    invoice_date: input.invoiceDate,
    due_date: input.dueDate,
    tax_enabled: input.taxEnabled,
    tax_mode: input.taxMode,
    reverse_charge: Boolean(input.reverseCharge),
    supplier_state: comp?.state || 'West Bengal',
    supplier_state_code: supplierCode,
    place_of_supply_state: input.placeOfSupplyState,
    place_of_supply_code: posCode,
    is_interstate: calc.isInterstate,
    overall_discount_type: input.overallDiscountType,
    overall_discount_value: input.overallDiscountValue,
    additional_charges: Number(calc.additionalCharges),
    rounding_enabled: input.roundingEnabled,
    subtotal: Number(calc.subtotal),
    item_discount_total: Number(calc.itemDiscountTotal),
    overall_discount_amount: Number(calc.overallDiscountAmount),
    taxable_amount: Number(calc.taxableAmount),
    cgst_amount: Number(calc.cgstAmount),
    sgst_amount: Number(calc.sgstAmount),
    igst_amount: Number(calc.igstAmount),
    utgst_amount: Number(calc.utgstAmount),
    tax_amount: Number(calc.taxAmount),
    round_off: Number(calc.roundOff),
    grand_total: Number(calc.grandTotal),
    bank_account_id: input.bankAccountId || null,
    payment_terms: input.paymentTerms || null,
    terms_and_conditions: input.termsAndConditions || null,
    notes: input.notes || null,
    template_code: input.templateCode,
    updated_by: session.userId,
  };

  if (existingId) {
    const { data: cur } = await admin.from('invoices').select('status').eq('id', existingId).single();
    if (!cur || cur.status !== 'draft') {
      throw new Error('Only draft invoices can be edited. Use Credit Note or Cancel for issued invoices.');
    }
    const { error } = await admin.from('invoices').update(payload).eq('id', existingId);
    if (error) throw new Error(error.message);
    await admin.from('invoice_items').delete().eq('invoice_id', existingId);
  } else {
    const { data: ins, error } = await admin
      .from('invoices')
      .insert({
        ...payload,
        draft_reference: `DRAFT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        status: 'draft',
        created_by: session.userId,
      })
      .select('id')
      .single();
    if (error || !ins) throw new Error(error?.message || 'Failed to save invoice draft');
    invoiceId = ins.id;
  }

  await admin.from('invoice_items').insert(
    calc.items.map((it) => ({
      invoice_id: invoiceId,
      item_id: it.itemId || null,
      sort_order: it.sortOrder,
      name: it.name,
      description: it.description || null,
      hsn_sac_code: it.hsnSacCode || null,
      quantity: Number(it.quantity),
      unit: it.unit,
      unit_price: Number(it.unitPrice),
      discount_type: it.discountType,
      discount_value: Number(it.discountValue),
      discount_amount: Number(it.discountAmount),
      tax_rate: Number(it.taxRate),
      taxable_value: Number(it.taxableValue),
      cgst_amount: Number(it.cgstAmount),
      sgst_amount: Number(it.sgstAmount),
      igst_amount: Number(it.igstAmount),
      utgst_amount: Number(it.utgstAmount),
      tax_amount: Number(it.taxAmount),
      line_total: Number(it.lineTotal),
    }))
  );

  revalidatePath('/admin/invoices');
  revalidatePath(`/admin/invoices/${invoiceId}`);
  return invoiceId!;
}

export async function issueInvoiceAction(invoiceId: string) {
  const session = await requireStaffSession('invoices.issue');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data, error } = await admin.rpc('issue_invoice', {
    p_invoice_id: invoiceId,
    p_actor_id: session.userId,
  });
  if (error) throw new Error(error.message);

  revalidatePath('/admin/invoices');
  revalidatePath(`/admin/invoices/${invoiceId}`);
  revalidatePath('/admin/dashboard');
  return data;
}

export async function cancelInvoiceAction(invoiceId: string, reason: string) {
  const session = await requireStaffSession('invoices.cancel');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');
  if (!reason.trim()) throw new Error('Cancellation reason is required');

  const { data: inv } = await admin.from('invoices').select('*').eq('id', invoiceId).single();
  if (!inv) throw new Error('Invoice not found');
  if (Number(inv.amount_paid) > 0) {
    throw new Error('Reverse allocated payments before cancelling this invoice.');
  }

  const { error } = await admin
    .from('invoices')
    .update({
      status: 'cancelled',
      cancelled_at: new Date().toISOString(),
      cancelled_by: session.userId,
      cancellation_reason: reason.trim(),
      updated_by: session.userId,
    })
    .eq('id', invoiceId);
  if (error) throw new Error(error.message);

  if (inv.document_type !== 'proforma_invoice' && inv.invoice_number) {
    await admin.from('ledger_entries').insert({
      entry_date: new Date().toISOString().slice(0, 10),
      customer_id: inv.customer_id,
      reference_type: 'credit_note',
      reference_id: inv.id,
      document_number: `CAN-${inv.invoice_number}`,
      description: `Invoice Cancelled: ${reason.trim()}`,
      debit_amount: 0,
      credit_amount: inv.grand_total,
      created_by: session.userId,
    });
  }

  await admin.from('audit_logs').insert({
    actor_user_id: session.userId,
    action: 'cancel_invoice',
    entity_type: 'invoice',
    entity_id: invoiceId,
    new_values: { reason },
  });

  revalidatePath('/admin/invoices');
  revalidatePath(`/admin/invoices/${invoiceId}`);
}

export async function createCreditNoteAction(
  invoiceId: string,
  reason: string,
  items: { description: string; hsn_sac_code?: string; quantity: number; unit_price: number; tax_rate: number }[]
) {
  const session = await requireStaffSession('invoices.issue');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data, error } = await admin.rpc('create_credit_note', {
    p_invoice_id: invoiceId,
    p_reason: reason,
    p_items: items,
    p_actor_id: session.userId,
  });
  if (error) throw new Error(error.message);

  revalidatePath('/admin/invoices');
  revalidatePath(`/admin/invoices/${invoiceId}`);
  return data;
}

export async function recordPaymentAction(rawInput: unknown) {
  const session = await requireStaffSession('payments.record');
  const parsed = paymentRecordSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new Error(parsed.error.errors[0]?.message || 'Invalid payment input');
  }
  const d = parsed.data;
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data, error } = await admin.rpc('record_payment', {
    p_customer_id: d.customerId,
    p_amount: d.amount,
    p_payment_date: d.paymentDate,
    p_method_code: d.methodCode,
    p_bank_account_id: d.bankAccountId || null,
    p_allocations: d.allocations.map((a) => ({ invoice_id: a.invoiceId, amount: a.amount })),
    p_actor_id: session.userId,
    p_transaction_ref: d.transactionReference || null,
    p_notes: d.notes || null,
    p_payment_proof_path: d.paymentProofPath || null,
    p_idempotency_key: d.idempotencyKey || `pay-${crypto.randomUUID()}`,
  });

  if (error) throw new Error(error.message);

  revalidatePath('/admin/payments');
  revalidatePath('/admin/receipts');
  revalidatePath('/admin/invoices');
  revalidatePath('/admin/dashboard');
  return data;
}

export async function reversePaymentAction(paymentId: string, reason: string) {
  const session = await requireStaffSession('payments.reverse');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');
  if (!reason.trim()) throw new Error('Reversal reason is required');

  const { data, error } = await admin.rpc('reverse_payment', {
    p_payment_id: paymentId,
    p_reason: reason.trim(),
    p_actor_id: session.userId,
  });
  if (error) throw new Error(error.message);

  revalidatePath('/admin/payments');
  revalidatePath('/admin/receipts');
  revalidatePath('/admin/invoices');
  revalidatePath('/admin/dashboard');
  return data;
}

export async function sendQuotationEmailAction(quotationId: string) {
  const session = await requireStaffSession('quotations.approve');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data: q } = await admin
    .from('quotations')
    .select('*, customers(*), quotation_items(*), quotation_milestones(*)')
    .eq('id', quotationId)
    .single();
  if (!q) throw new Error('Quotation not found');
  const cust = q.customers as { customer_name?: string; email?: string };
  if (!cust?.email) throw new Error('Customer has no email address configured');

  const shareUrl = await generateQuotationShareLinkAction(quotationId);
  const { data: comp } = await admin.from('company_settings').select('*').limit(1).maybeSingle();

  const pdfBuf = await renderFinancialPdfBuffer({
    kind: 'QUOTATION',
    templateCode: (q.template_code || 'premium_corporate') as DocumentTemplateCode,
    company: {
      legalName: comp?.legal_name || 'Unbroken Technologies',
      address: comp?.corporate_address || 'Kolkata, India',
      email: comp?.email || 'info@unbroken-tech.in',
      phone: comp?.phone || '+91 8918035775',
      website: comp?.website || 'https://www.unbroken-tech.in',
      gstin: comp?.gstin || null,
      pan: comp?.pan || null,
    },
    document: {
      number: q.quotation_number,
      date: formatIndianDate(q.quotation_date),
      secondaryDateLabel: 'Valid Until',
      secondaryDateValue: formatIndianDate(q.valid_until),
      projectName: q.project_name,
    },
    customer: {
      name: cust.customer_name || 'Customer',
      email: cust.email,
    },
    taxEnabled: Boolean(q.tax_enabled),
    isInterstate: Number(q.igst_amount) > 0,
    items: ((q.quotation_items as Array<Record<string, unknown>>) || []).map((it, idx) => ({
      slNo: idx + 1,
      name: String(it.name),
      description: it.description ? String(it.description) : null,
      hsnSacCode: it.hsn_sac_code ? String(it.hsn_sac_code) : null,
      quantity: Number(it.quantity),
      unit: String(it.unit),
      rate: Number(it.unit_price),
      discount: Number(it.discount_amount || 0),
      taxableValue: Number(it.taxable_value || 0),
      cgst: Number(it.cgst_amount || 0),
      sgst: Number(it.sgst_amount || 0),
      igst: Number(it.igst_amount || 0),
      lineTotal: Number(it.line_total || 0),
    })),
    milestones: ((q.quotation_milestones as Array<Record<string, unknown>>) || []).map((m) => ({
      title: String(m.title),
      percentage: Number(m.percentage),
      amount: Number(m.amount),
      dueStage: m.due_stage ? String(m.due_stage) : null,
    })),
    totals: {
      subtotal: q.subtotal,
      discount: Number(q.item_discount_total) + Number(q.overall_discount_amount),
      taxableAmount: q.taxable_amount,
      cgstAmount: q.cgst_amount,
      sgstAmount: q.sgst_amount,
      igstAmount: q.igst_amount,
      grandTotal: q.grand_total,
    },
    termsAndConditions: q.terms_and_conditions,
  });

  const result = await sendEmailWithLogging({
    to: cust.email,
    subject: `Quotation ${q.quotation_number} — ${q.project_name} | Unbroken Technologies`,
    html: wrapBrandedEmailHtml(
      `Quotation ${escapeHtml(q.quotation_number)}`,
      `<p>Dear ${escapeHtml(cust.customer_name || 'Client')},</p>
       <p>Please find attached quotation <strong>${escapeHtml(q.quotation_number)}</strong> for <strong>${escapeHtml(q.project_name)}</strong> totaling <strong>${formatINR(q.grand_total)}</strong>.</p>
       <p>You can also review and confirm this quotation online via your secure link:<br/>
       <a href="${shareUrl}" style="display:inline-block;margin-top:10px;padding:10px 18px;background:#08A9DB;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">Review &amp; Accept Quotation</a></p>`
    ),
    templateCode: 'quotation_sent',
    entityType: 'quotation',
    entityId: q.id,
    attachments: [{ filename: `${q.quotation_number.replace(/\//g, '-')}.pdf`, content: pdfBuf }],
  });

  await admin.from('audit_logs').insert({
    actor_user_id: session.userId,
    action: 'send_quotation_email',
    entity_type: 'quotation',
    entity_id: quotationId,
    new_values: result,
  });

  return result;
}

export async function sendInvoiceEmailAction(invoiceId: string) {
  const session = await requireStaffSession('invoices.issue');
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error('Database not configured');

  const { data: inv } = await admin
    .from('invoices')
    .select('*, customers(*), invoice_items(*), bank_accounts(*)')
    .eq('id', invoiceId)
    .single();
  if (!inv) throw new Error('Invoice not found');
  const cust = inv.customers as { customer_name?: string; email?: string };
  if (!cust?.email) throw new Error('Customer has no email address configured');

  const { data: comp } = await admin.from('company_settings').select('*').limit(1).maybeSingle();
  const bank = (inv.bank_snapshot && Object.keys(inv.bank_snapshot).length > 0
    ? inv.bank_snapshot
    : inv.bank_accounts) as Record<string, string> | null;

  const qrData = bank?.upi_id
    ? await generateUpiQrDataUrl({
        upiId: bank.upi_id,
        payeeName: comp?.legal_name || 'Unbroken Technologies',
        amount: inv.balance_due,
        note: inv.invoice_number || inv.draft_reference,
      })
    : null;

  const pdfBuf = await renderFinancialPdfBuffer({
    kind: inv.tax_enabled ? 'TAX INVOICE' : 'INVOICE',
    templateCode: (inv.template_code || 'premium_corporate') as DocumentTemplateCode,
    qrCodeDataUrl: qrData,
    company: {
      legalName: comp?.legal_name || 'Unbroken Technologies',
      address: comp?.corporate_address || 'Kolkata, India',
      email: comp?.email || 'info@unbroken-tech.in',
      phone: comp?.phone || '+91 8918035775',
      website: comp?.website || 'https://www.unbroken-tech.in',
      gstin: comp?.gstin || null,
      pan: comp?.pan || null,
    },
    document: {
      number: inv.invoice_number || inv.draft_reference,
      date: formatIndianDate(inv.invoice_date),
      secondaryDateLabel: 'Due Date',
      secondaryDateValue: formatIndianDate(inv.due_date),
      projectName: inv.project_name,
    },
    customer: {
      name: cust.customer_name || 'Customer',
      email: cust.email,
    },
    taxEnabled: Boolean(inv.tax_enabled),
    isInterstate: Boolean(inv.is_interstate),
    items: ((inv.invoice_items as Array<Record<string, unknown>>) || []).map((it, idx) => ({
      slNo: idx + 1,
      name: String(it.name),
      description: it.description ? String(it.description) : null,
      hsnSacCode: it.hsn_sac_code ? String(it.hsn_sac_code) : null,
      quantity: Number(it.quantity),
      unit: String(it.unit),
      rate: Number(it.unit_price),
      discount: Number(it.discount_amount || 0),
      taxableValue: Number(it.taxable_value || 0),
      cgst: Number(it.cgst_amount || 0),
      sgst: Number(it.sgst_amount || 0),
      igst: Number(it.igst_amount || 0),
      lineTotal: Number(it.line_total || 0),
    })),
    totals: {
      subtotal: inv.subtotal,
      discount: Number(inv.item_discount_total) + Number(inv.overall_discount_amount),
      taxableAmount: inv.taxable_amount,
      cgstAmount: inv.cgst_amount,
      sgstAmount: inv.sgst_amount,
      igstAmount: inv.igst_amount,
      grandTotal: inv.grand_total,
      amountPaid: inv.amount_paid,
      balanceDue: inv.balance_due,
    },
    bank: bank?.account_number
      ? {
          accountName: bank.account_name,
          bankName: bank.bank_name,
          accountNumber: bank.account_number,
          ifscCode: bank.ifsc_code,
          branch: bank.branch,
          upiId: bank.upi_id,
        }
      : null,
    termsAndConditions: inv.terms_and_conditions,
  });

  const docNo = inv.invoice_number || inv.draft_reference;
  const result = await sendEmailWithLogging({
    to: cust.email,
    subject: `Invoice ${docNo} from Unbroken Technologies`,
    html: wrapBrandedEmailHtml(
      `Invoice ${escapeHtml(docNo)}`,
      `<p>Dear ${escapeHtml(cust.customer_name || 'Client')},</p>
       <p>Please find attached invoice <strong>${escapeHtml(docNo)}</strong> dated ${formatIndianDate(inv.invoice_date)} for <strong>${formatINR(inv.grand_total)}</strong> (Balance Due: ${formatINR(inv.balance_due)}).</p>`
    ),
    templateCode: 'invoice_issued',
    entityType: 'invoice',
    entityId: inv.id,
    attachments: [{ filename: `${docNo.replace(/\//g, '-')}.pdf`, content: pdfBuf }],
  });

  if (result.sent && inv.status === 'issued') {
    await admin.from('invoices').update({ status: 'sent', updated_by: session.userId }).eq('id', invoiceId);
  }
  revalidatePath(`/admin/invoices/${invoiceId}`);
  return result;
}
