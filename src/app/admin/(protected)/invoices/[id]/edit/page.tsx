import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { InvoiceForm } from '@/components/invoices/InvoiceForm';

export const dynamic = 'force-dynamic';

export default async function EditInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffSession('invoices.edit');
  const { id } = await params;
  const admin = createSupabaseAdminClient();
  if (!admin) notFound();

  const [invRes, custRes, itemsRes, bankRes, compRes] = await Promise.all([
    admin.from('invoices').select('*, invoice_items(*)').eq('id', id).maybeSingle(),
    admin.from('customers').select('id, customer_code, customer_name, company_name, state_code, state').order('customer_name'),
    admin.from('items').select('id, item_code, name, description, hsn_sac_code, unit, default_rate, default_tax_rate').eq('is_active', true),
    admin.from('bank_accounts').select('id, account_name, bank_name, account_number, is_default').eq('is_active', true),
    admin.from('company_settings').select('state_code, gst_registered').limit(1).maybeSingle(),
  ]);

  const inv = invRes.data;
  if (!inv) notFound();
  if (inv.status !== 'draft') redirect(`/admin/invoices/${id}`);

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
        Edit Invoice Draft ({inv.draft_reference})
      </h1>
      <InvoiceForm
        customers={custRes.data || []}
        masterItems={itemsRes.data || []}
        bankAccounts={bankRes.data || []}
        supplierStateCode={compRes.data?.state_code || '19'}
        gstRegistered={Boolean(compRes.data?.gst_registered)}
        initial={{
          id: inv.id,
          customerId: inv.customer_id,
          documentType: inv.document_type,
          projectName: inv.project_name || '',
          poReference: inv.po_reference || '',
          invoiceDate: inv.invoice_date,
          dueDate: inv.due_date,
          taxEnabled: inv.tax_enabled,
          taxMode: inv.tax_mode,
          reverseCharge: inv.reverse_charge,
          placeOfSupplyCode: inv.place_of_supply_code || '19',
          placeOfSupplyState: inv.place_of_supply_state || 'West Bengal',
          overallDiscountType: inv.overall_discount_type,
          overallDiscountValue: Number(inv.overall_discount_value),
          additionalCharges: Number(inv.additional_charges),
          roundingEnabled: inv.rounding_enabled,
          bankAccountId: inv.bank_account_id || '',
          paymentTerms: inv.payment_terms || '',
          termsAndConditions: inv.terms_and_conditions || '',
          notes: inv.notes || '',
          templateCode: inv.template_code,
          items: ((inv.invoice_items as Array<Record<string, unknown>>) || [])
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
        }}
      />
    </div>
  );
}
