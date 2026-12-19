import React from 'react';
import { notFound } from 'next/navigation';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { QuotationForm } from '@/components/quotations/QuotationForm';

export const dynamic = 'force-dynamic';

export default async function EditQuotationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffSession('quotations.edit');
  const { id } = await params;
  const admin = createSupabaseAdminClient();
  if (!admin) notFound();

  const [qRes, custRes, itemsRes, compRes] = await Promise.all([
    admin.from('quotations').select('*, quotation_items(*), quotation_milestones(*)').eq('id', id).maybeSingle(),
    admin.from('customers').select('id, customer_code, customer_name, company_name, state_code, state').order('customer_name'),
    admin.from('items').select('id, item_code, name, description, hsn_sac_code, unit, default_rate, default_tax_rate').eq('is_active', true),
    admin.from('company_settings').select('state_code').limit(1).maybeSingle(),
  ]);

  const q = qRes.data;
  if (!q) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
          Edit Quotation {q.quotation_number}
        </h1>
      </div>
      <QuotationForm
        customers={custRes.data || []}
        masterItems={itemsRes.data || []}
        supplierStateCode={compRes.data?.state_code || '19'}
        initial={{
          id: q.id,
          customerId: q.customer_id,
          leadId: q.lead_id,
          projectName: q.project_name,
          quotationDate: q.quotation_date,
          validityDays: q.validity_days,
          developmentTimelineDays: q.development_timeline_days,
          taxEnabled: q.tax_enabled,
          taxMode: q.tax_mode,
          placeOfSupplyCode: q.place_of_supply_code || '19',
          placeOfSupplyState: q.place_of_supply_state || 'West Bengal',
          overallDiscountType: q.overall_discount_type,
          overallDiscountValue: Number(q.overall_discount_value),
          additionalCharges: Number(q.additional_charges),
          roundingEnabled: q.rounding_enabled,
          templateCode: q.template_code,
          projectOverview: q.project_overview || '',
          scopeOfWork: q.scope_of_work || '',
          exclusions: q.exclusions || '',
          termsAndConditions: q.terms_and_conditions || '',
          additionalNotes: q.additional_notes || '',
          items: ((q.quotation_items as Array<Record<string, unknown>>) || [])
            .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
            .map((it) => ({
              itemId: (it.item_id as string) || null,
              name: String(it.name),
              description: String(it.description || ''),
              hsnSacCode: String(it.hsn_sac_code || ''),
              quantity: Number(it.quantity),
              unit: String(it.unit),
              unitPrice: Number(it.unit_price),
              discountType: (it.discount_type as 'fixed' | 'percent') || 'fixed',
              discountValue: Number(it.discount_value || 0),
              taxRate: Number(it.tax_rate || 0),
            })),
          milestones: ((q.quotation_milestones as Array<Record<string, unknown>>) || [])
            .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
            .map((m) => ({
              title: String(m.title),
              percentage: Number(m.percentage),
              dueStage: String(m.due_stage || ''),
            })),
        }}
      />
    </div>
  );
}
