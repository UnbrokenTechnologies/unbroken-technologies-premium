import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { QuotationForm } from '@/components/quotations/QuotationForm';

export const dynamic = 'force-dynamic';

export default async function NewQuotationPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string; leadId?: string }>;
}) {
  await requireStaffSession('quotations.create');
  const sp = await searchParams;
  const admin = createSupabaseAdminClient();

  const [custRes, itemsRes, siteRes, compRes] = admin
    ? await Promise.all([
        admin.from('customers').select('id, customer_code, customer_name, company_name, state_code, state').eq('status', 'active').order('customer_name'),
        admin.from('items').select('id, item_code, name, description, hsn_sac_code, unit, default_rate, default_tax_rate').eq('is_active', true).order('name'),
        admin.from('site_settings').select('*').limit(1).maybeSingle(),
        admin.from('company_settings').select('state_code').limit(1).maybeSingle(),
      ])
    : [{ data: [] }, { data: [] }, { data: null }, { data: null }];

  const site = siteRes.data;
  const customers = custRes.data || [];
  const selectedCust = customers.find((c) => c.id === sp.customerId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Create Quotation</h1>
        <p className="text-xs text-ink-body">
          Configure line items, tax settings, milestones (default 50% / 30% / 20%), and deliverables.
        </p>
      </div>
      <QuotationForm
        customers={customers}
        masterItems={itemsRes.data || []}
        supplierStateCode={compRes.data?.state_code || '19'}
        initial={{
          customerId: sp.customerId || '',
          leadId: sp.leadId || null,
          projectName: '',
          quotationDate: new Date().toISOString().slice(0, 10),
          validityDays: site?.default_quotation_validity_days || 7,
          developmentTimelineDays: site?.default_development_timeline_days || 45,
          taxEnabled: Boolean(site?.default_tax_enabled),
          taxMode: 'exclusive',
          placeOfSupplyCode: selectedCust?.state_code || '19',
          placeOfSupplyState: selectedCust?.state || 'West Bengal',
          overallDiscountType: 'fixed',
          overallDiscountValue: 0,
          additionalCharges: 0,
          roundingEnabled: true,
          templateCode: site?.default_pdf_template || 'premium_corporate',
          projectOverview: '',
          scopeOfWork: '',
          exclusions: 'Third-party domain, cloud hosting, SSL, and paid API subscriptions unless explicitly listed.',
          termsAndConditions: site?.default_quotation_terms || '',
          additionalNotes: '',
          items: [
            {
              itemId: null,
              name: '',
              description: '',
              hsnSacCode: '998314',
              quantity: 1,
              unit: 'Project',
              unitPrice: 0,
              discountType: 'fixed',
              discountValue: 0,
              taxRate: 18,
            },
          ],
          milestones: [
            { title: 'Advance Payment', percentage: Number(site?.default_advance_pct || 50), dueStage: 'On Acceptance' },
            { title: 'Second Payment', percentage: Number(site?.default_second_pct || 30), dueStage: 'On Milestone Review' },
            { title: 'Final Payment', percentage: Number(site?.default_final_pct || 20), dueStage: 'On Final Delivery' },
          ],
        }}
      />
    </div>
  );
}
