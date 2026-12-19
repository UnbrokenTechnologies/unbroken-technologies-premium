import { NextRequest, NextResponse } from 'next/server';
import { getStaffSession } from '@/lib/auth/session';
import { checkPermission } from '@/lib/permissions/rbac';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { generateUpiQrDataUrl, renderFinancialPdfBuffer } from '@/lib/pdf/render';
import { formatIndianDate } from '@/lib/utils';
import type { DocumentTemplateCode } from '@/types/database';

export const runtime = 'nodejs';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const { type, id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  // Support public share token access ONLY for shared quotations when token matches and is not expired
  const shareToken = req.nextUrl.searchParams.get('token');
  const session = await getStaffSession();

  if (!session && !(type === 'quotation' && shareToken)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: comp } = await admin.from('company_settings').select('*').limit(1).maybeSingle();
  const company = {
    legalName: comp?.legal_name || 'Unbroken Technologies',
    address: comp?.corporate_address || 'Globsyn Crystal Building, EP Block, Salt Lake City, Kolkata, 700091, WB, INDIA',
    email: comp?.email || 'info@unbroken-tech.in',
    phone: comp?.phone || '+91 8918035775',
    website: comp?.website || 'https://www.unbroken-tech.in',
    gstin: comp?.gstin || null,
    pan: comp?.pan || null,
  };

  if (type === 'quotation') {
    const { data: q } = await admin
      .from('quotations')
      .select('*, customers(*), quotation_items(*), quotation_milestones(*)')
      .eq('id', id)
      .maybeSingle();

    if (!q) return NextResponse.json({ error: 'Quotation not found' }, { status: 404 });

    if (!session) {
      if (
        !shareToken ||
        q.share_token !== shareToken ||
        (q.share_token_expires_at && new Date(q.share_token_expires_at) < new Date())
      ) {
        return NextResponse.json({ error: 'Invalid or expired quotation link' }, { status: 403 });
      }
    } else if (!checkPermission(session, 'quotations.view')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const cust = (q.customers as Record<string, string>) || {};
    const items = ((q.quotation_items as Array<Record<string, unknown>>) || [])
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((item, idx) => ({
        slNo: idx + 1,
        name: String(item.name),
        description: item.description ? String(item.description) : null,
        hsnSacCode: item.hsn_sac_code ? String(item.hsn_sac_code) : null,
        quantity: Number(item.quantity),
        unit: String(item.unit),
        rate: Number(item.unit_price),
        discount: Number(item.discount_amount || 0),
        taxableValue: Number(item.taxable_value || 0),
        cgst: Number(item.cgst_amount || 0),
        sgst: Number(item.sgst_amount || 0),
        igst: Number(item.igst_amount || 0),
        lineTotal: Number(item.line_total || 0),
      }));

    const milestones = ((q.quotation_milestones as Array<Record<string, unknown>>) || [])
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((m) => ({
        title: String(m.title),
        percentage: Number(m.percentage),
        amount: Number(m.amount),
        dueStage: m.due_stage ? String(m.due_stage) : null,
      }));

    const narrativeSections: { title: string; body: string }[] = [];
    if (q.project_overview) narrativeSections.push({ title: 'Project Overview', body: q.project_overview });
    if (q.scope_of_work) narrativeSections.push({ title: 'Scope of Work', body: q.scope_of_work });
    if (q.exclusions) narrativeSections.push({ title: 'Exclusions', body: q.exclusions });

    const pdfBuf = await renderFinancialPdfBuffer({
      kind: 'QUOTATION',
      templateCode: (q.template_code || 'premium_corporate') as DocumentTemplateCode,
      company,
      document: {
        number: q.quotation_number,
        date: formatIndianDate(q.quotation_date),
        secondaryDateLabel: 'Valid Until',
        secondaryDateValue: formatIndianDate(q.valid_until),
        projectName: q.project_name,
        placeOfSupply: q.place_of_supply_state,
        validityNote: `Quotation Validity: ${q.validity_days} Days`,
        timelineNote: `Development Timeline: ${q.development_timeline_days} Days`,
      },
      customer: {
        name: cust.customer_name || 'Customer',
        companyName: cust.company_name,
        address: cust.billing_address,
        gstin: cust.gstin,
        phone: cust.mobile,
        email: cust.email,
      },
      taxEnabled: Boolean(q.tax_enabled),
      isInterstate: Number(q.igst_amount) > 0,
      items,
      milestones,
      totals: {
        subtotal: q.subtotal,
        discount: Number(q.item_discount_total) + Number(q.overall_discount_amount),
        taxableAmount: q.taxable_amount,
        cgstAmount: q.cgst_amount,
        sgstAmount: q.sgst_amount,
        igstAmount: q.igst_amount,
        additionalCharges: q.additional_charges,
        roundOff: q.round_off,
        grandTotal: q.grand_total,
      },
      narrativeSections,
      termsAndConditions: q.terms_and_conditions,
    });

    return new NextResponse(new Uint8Array(pdfBuf), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${q.quotation_number.replace(/\//g, '-')}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  if (type === 'invoice') {
    if (!session || !checkPermission(session, 'invoices.view')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const { data: inv } = await admin
      .from('invoices')
      .select('*, customers(*), invoice_items(*), bank_accounts(*)')
      .eq('id', id)
      .maybeSingle();

    if (!inv) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });

    const cust = (inv.customer_snapshot && Object.keys(inv.customer_snapshot).length > 0
      ? inv.customer_snapshot
      : inv.customers) as Record<string, string>;
    const bank = (inv.bank_snapshot && Object.keys(inv.bank_snapshot).length > 0
      ? inv.bank_snapshot
      : inv.bank_accounts) as Record<string, string> | null;

    const qrCodeDataUrl =
      bank?.upi_id && Number(inv.balance_due) > 0
        ? await generateUpiQrDataUrl({
            upiId: bank.upi_id,
            payeeName: company.legalName,
            amount: inv.balance_due,
            note: inv.invoice_number || inv.draft_reference,
          })
        : null;

    const kindMap: Record<string, 'TAX INVOICE' | 'INVOICE' | 'PROFORMA INVOICE' | 'BILL OF SUPPLY'> = {
      tax_invoice: inv.tax_enabled ? 'TAX INVOICE' : 'INVOICE',
      non_gst_invoice: 'INVOICE',
      proforma_invoice: 'PROFORMA INVOICE',
      bill_of_supply: 'BILL OF SUPPLY',
    };

    const items = ((inv.invoice_items as Array<Record<string, unknown>>) || [])
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((item, idx) => ({
        slNo: idx + 1,
        name: String(item.name),
        description: item.description ? String(item.description) : null,
        hsnSacCode: item.hsn_sac_code ? String(item.hsn_sac_code) : null,
        quantity: Number(item.quantity),
        unit: String(item.unit),
        rate: Number(item.unit_price),
        discount: Number(item.discount_amount || 0),
        taxableValue: Number(item.taxable_value || 0),
        cgst: Number(item.cgst_amount || 0),
        sgst: Number(item.sgst_amount || 0),
        igst: Number(item.igst_amount || 0),
        lineTotal: Number(item.line_total || 0),
      }));

    const pdfBuf = await renderFinancialPdfBuffer({
      kind: kindMap[inv.document_type] || 'INVOICE',
      templateCode: (inv.template_code || 'premium_corporate') as DocumentTemplateCode,
      company,
      qrCodeDataUrl,
      document: {
        number: inv.invoice_number || inv.draft_reference,
        date: formatIndianDate(inv.invoice_date),
        secondaryDateLabel: 'Due Date',
        secondaryDateValue: formatIndianDate(inv.due_date),
        referenceLabel: inv.po_reference ? 'PO Ref' : undefined,
        referenceValue: inv.po_reference || undefined,
        projectName: inv.project_name,
        placeOfSupply: inv.place_of_supply_state,
      },
      customer: {
        name: cust?.customer_name || 'Customer',
        companyName: cust?.company_name,
        address: cust?.billing_address,
        gstin: cust?.gstin,
        phone: cust?.mobile,
        email: cust?.email,
      },
      taxEnabled: Boolean(inv.tax_enabled),
      isInterstate: Boolean(inv.is_interstate),
      items,
      totals: {
        subtotal: inv.subtotal,
        discount: Number(inv.item_discount_total) + Number(inv.overall_discount_amount),
        taxableAmount: inv.taxable_amount,
        cgstAmount: inv.cgst_amount,
        sgstAmount: inv.sgst_amount,
        igstAmount: inv.igst_amount,
        additionalCharges: inv.additional_charges,
        roundOff: inv.round_off,
        grandTotal: inv.grand_total,
        amountPaid: Number(inv.amount_paid) + Number(inv.advance_applied),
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

    const docLabel = (inv.invoice_number || inv.draft_reference).replace(/\//g, '-');
    return new NextResponse(new Uint8Array(pdfBuf), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${docLabel}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  if (type === 'receipt') {
    if (!session || !checkPermission(session, 'payments.view')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const { data: pay } = await admin
      .from('payments')
      .select('*, customers(*), payment_allocations(*, invoices(invoice_number, project_name))')
      .eq('id', id)
      .maybeSingle();
    if (!pay) return NextResponse.json({ error: 'Receipt not found' }, { status: 404 });

    const cust = (pay.customers as Record<string, string>) || {};
    const allocs = (pay.payment_allocations as Array<Record<string, unknown>>) || [];
    const items =
      allocs.length > 0
        ? allocs.map((a, idx) => {
            const invRef = (a.invoices as { invoice_number?: string; project_name?: string }) || {};
            return {
              slNo: idx + 1,
              name: `Payment against Invoice ${invRef.invoice_number || ''}`,
              description: invRef.project_name || `Method: ${pay.payment_method_code}`,
              quantity: 1,
              unit: 'Receipt',
              rate: Number(a.allocated_amount),
              discount: 0,
              taxableValue: Number(a.allocated_amount),
              cgst: 0,
              sgst: 0,
              igst: 0,
              lineTotal: Number(a.allocated_amount),
            };
          })
        : [
            {
              slNo: 1,
              name: 'Advance / On-Account Payment Received',
              description: `Method: ${pay.payment_method_code}${pay.transaction_reference ? ` • Ref: ${pay.transaction_reference}` : ''}`,
              quantity: 1,
              unit: 'Receipt',
              rate: Number(pay.amount),
              discount: 0,
              taxableValue: Number(pay.amount),
              cgst: 0,
              sgst: 0,
              igst: 0,
              lineTotal: Number(pay.amount),
            },
          ];

    const pdfBuf = await renderFinancialPdfBuffer({
      kind: 'PAYMENT RECEIPT',
      templateCode: 'premium_corporate',
      company,
      document: {
        number: pay.receipt_number,
        date: formatIndianDate(pay.payment_date),
        referenceLabel: 'Method',
        referenceValue: `${pay.payment_method_code}${pay.transaction_reference ? ` (${pay.transaction_reference})` : ''}`,
      },
      customer: {
        name: cust.customer_name || 'Customer',
        companyName: cust.company_name,
        address: cust.billing_address,
        phone: cust.mobile,
        email: cust.email,
      },
      taxEnabled: false,
      isInterstate: false,
      items,
      totals: {
        subtotal: pay.amount,
        discount: 0,
        taxableAmount: pay.amount,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 0,
        grandTotal: pay.amount,
      },
      termsAndConditions: pay.notes || 'Thank you for your payment.',
    });

    return new NextResponse(new Uint8Array(pdfBuf), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${pay.receipt_number.replace(/\//g, '-')}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  return NextResponse.json({ error: 'Unsupported document type' }, { status: 400 });
}
