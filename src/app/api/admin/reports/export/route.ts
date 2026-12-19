import { NextRequest, NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { getStaffSession } from '@/lib/auth/session';
import { checkPermission } from '@/lib/permissions/rbac';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const session = await getStaffSession();
  if (!session || !checkPermission(session, 'reports.export')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const reportType = req.nextUrl.searchParams.get('report') || 'invoice_register';
  const format = req.nextUrl.searchParams.get('format') || 'xlsx';
  const from = req.nextUrl.searchParams.get('from') || '2020-01-01';
  const to = req.nextUrl.searchParams.get('to') || '2099-12-31';

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: 'Database not configured' }, { status: 503 });

  let headers: string[] = [];
  let rows: Array<Array<string | number>> = [];

  if (reportType === 'quotation_register') {
    const { data } = await admin
      .from('quotations')
      .select('quotation_number, quotation_date, valid_until, project_name, taxable_amount, tax_amount, grand_total, status, customers(customer_name, company_name)')
      .gte('quotation_date', from)
      .lte('quotation_date', to)
      .order('quotation_date', { ascending: false });
    headers = ['Quotation #', 'Date', 'Valid Until', 'Customer', 'Project', 'Taxable', 'Tax', 'Grand Total', 'Status'];
    rows = (data || []).map((q) => {
      const c = q.customers as { customer_name?: string; company_name?: string } | null;
      return [
        q.quotation_number,
        q.quotation_date,
        q.valid_until,
        c?.company_name || c?.customer_name || '',
        q.project_name,
        Number(q.taxable_amount),
        Number(q.tax_amount),
        Number(q.grand_total),
        q.status,
      ];
    });
  } else if (reportType === 'collection_report') {
    const { data } = await admin
      .from('payments')
      .select('receipt_number, payment_date, payment_method_code, transaction_reference, amount, allocated_amount, status, customers(customer_name, company_name)')
      .gte('payment_date', from)
      .lte('payment_date', to)
      .order('payment_date', { ascending: false });
    headers = ['Receipt #', 'Date', 'Customer', 'Method', 'Reference', 'Amount', 'Allocated', 'Status'];
    rows = (data || []).map((p) => {
      const c = p.customers as { customer_name?: string; company_name?: string } | null;
      return [
        p.receipt_number,
        p.payment_date,
        c?.company_name || c?.customer_name || '',
        p.payment_method_code,
        p.transaction_reference || '',
        Number(p.amount),
        Number(p.allocated_amount),
        p.status,
      ];
    });
  } else if (reportType === 'outstanding_report') {
    const { data } = await admin.from('v_outstanding_ageing').select('*').order('days_overdue', { ascending: false });
    headers = ['Invoice #', 'Customer', 'Invoice Date', 'Due Date', 'Grand Total', 'Paid', 'Balance Due', 'Days Overdue', 'Ageing Bucket'];
    rows = (data || []).map((r) => [
      r.invoice_number,
      r.company_name || r.customer_name,
      r.invoice_date,
      r.due_date,
      Number(r.grand_total),
      Number(r.amount_paid),
      Number(r.balance_due),
      Number(r.days_overdue),
      r.ageing_bucket,
    ]);
  } else if (reportType === 'expense_report') {
    const { data } = await admin
      .from('expenses')
      .select('expense_number, expense_date, vendor_name, description, amount, tax_amount, total_amount, approval_status, expense_categories(name)')
      .gte('expense_date', from)
      .lte('expense_date', to)
      .order('expense_date', { ascending: false });
    headers = ['Expense #', 'Date', 'Category', 'Vendor', 'Description', 'Amount', 'Tax', 'Total', 'Status'];
    rows = (data || []).map((e) => {
      const cat = e.expense_categories as { name?: string } | null;
      return [
        e.expense_number,
        e.expense_date,
        cat?.name || '',
        e.vendor_name,
        e.description,
        Number(e.amount),
        Number(e.tax_amount),
        Number(e.total_amount),
        e.approval_status,
      ];
    });
  } else {
    // invoice_register or tax_summary
    const { data } = await admin
      .from('invoices')
      .select('invoice_number, draft_reference, document_type, invoice_date, due_date, taxable_amount, cgst_amount, sgst_amount, igst_amount, grand_total, amount_paid, balance_due, status, customers(customer_name, company_name, gstin)')
      .neq('document_type', 'proforma_invoice')
      .gte('invoice_date', from)
      .lte('invoice_date', to)
      .order('invoice_date', { ascending: false });
    headers = ['Invoice #', 'Type', 'Date', 'Customer', 'Customer GSTIN', 'Taxable', 'CGST', 'SGST', 'IGST', 'Grand Total', 'Paid', 'Balance Due', 'Status'];
    rows = (data || []).map((i) => {
      const c = i.customers as { customer_name?: string; company_name?: string; gstin?: string } | null;
      return [
        i.invoice_number || i.draft_reference,
        i.document_type,
        i.invoice_date,
        c?.company_name || c?.customer_name || '',
        c?.gstin || '',
        Number(i.taxable_amount),
        Number(i.cgst_amount),
        Number(i.sgst_amount),
        Number(i.igst_amount),
        Number(i.grand_total),
        Number(i.amount_paid),
        Number(i.balance_due),
        i.status,
      ];
    });
  }

  if (format === 'csv') {
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${reportType}-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(reportType.slice(0, 31));
  ws.addRow(headers);
  ws.getRow(1).font = { bold: true };
  rows.forEach((r) => ws.addRow(r));
  const buf = await wb.xlsx.writeBuffer();

  return new NextResponse(new Uint8Array(buf as ArrayBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${reportType}-${new Date().toISOString().slice(0, 10)}.xlsx"`,
    },
  });
}
