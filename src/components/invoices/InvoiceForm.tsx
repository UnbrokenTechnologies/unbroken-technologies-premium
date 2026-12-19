'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { calculateFinancialDocument, type LineItemInput } from '@/lib/finance/calculator';
import { amountInWordsINR } from '@/lib/finance/amount-in-words';
import { INDIAN_STATES } from '@/lib/tax/indian-states';
import { formatINR } from '@/lib/utils';
import { saveInvoiceDraftAction } from '@/actions/sales';

export interface InvoiceInitialData {
  id?: string;
  customerId: string;
  documentType: 'tax_invoice' | 'non_gst_invoice' | 'proforma_invoice' | 'bill_of_supply';
  projectName: string;
  poReference: string;
  invoiceDate: string;
  dueDate: string;
  taxEnabled: boolean;
  taxMode: 'exclusive' | 'inclusive';
  reverseCharge: boolean;
  placeOfSupplyCode: string;
  placeOfSupplyState: string;
  overallDiscountType: 'fixed' | 'percent';
  overallDiscountValue: number;
  additionalCharges: number;
  roundingEnabled: boolean;
  bankAccountId: string;
  paymentTerms: string;
  termsAndConditions: string;
  notes: string;
  templateCode: 'premium_corporate' | 'modern_minimal' | 'classic_professional';
  items: LineItemInput[];
}

export function InvoiceForm({
  customers,
  masterItems,
  bankAccounts,
  supplierStateCode = '19',
  gstRegistered = false,
  initial,
}: {
  customers: Array<{ id: string; customer_code: string; customer_name: string; company_name: string | null; state_code: string; state: string }>;
  masterItems: Array<{ id: string; item_code: string; name: string; description: string | null; hsn_sac_code: string | null; unit: string; default_rate: number; default_tax_rate: number }>;
  bankAccounts: Array<{ id: string; account_name: string; bank_name: string; account_number: string; is_default: boolean }>;
  supplierStateCode?: string;
  gstRegistered?: boolean;
  initial: InvoiceInitialData;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [customerId, setCustomerId] = useState(initial.customerId);
  const [documentType, setDocumentType] = useState(initial.documentType);
  const [projectName, setProjectName] = useState(initial.projectName);
  const [poReference, setPoReference] = useState(initial.poReference);
  const [invoiceDate, setInvoiceDate] = useState(initial.invoiceDate);
  const [dueDate, setDueDate] = useState(initial.dueDate);
  const [taxEnabled, setTaxEnabled] = useState(initial.taxEnabled);
  const [taxMode, setTaxMode] = useState(initial.taxMode);
  const [reverseCharge, setReverseCharge] = useState(initial.reverseCharge);
  const [posCode, setPosCode] = useState(initial.placeOfSupplyCode);
  const [posState, setPosState] = useState(initial.placeOfSupplyState);
  const [overallDiscType, setOverallDiscType] = useState(initial.overallDiscountType);
  const [overallDiscVal, setOverallDiscVal] = useState(initial.overallDiscountValue);
  const [additionalCharges, setAdditionalCharges] = useState(initial.additionalCharges);
  const [roundingEnabled, setRoundingEnabled] = useState(initial.roundingEnabled);
  const [bankAccountId, setBankAccountId] = useState(initial.bankAccountId);
  const [paymentTerms, setPaymentTerms] = useState(initial.paymentTerms);
  const [terms, setTerms] = useState(initial.termsAndConditions);
  const [notes, setNotes] = useState(initial.notes);
  const [templateCode, setTemplateCode] = useState(initial.templateCode);
  const [items, setItems] = useState<LineItemInput[]>(initial.items);

  const calc = useMemo(
    () =>
      calculateFinancialDocument({
        items,
        taxEnabled,
        taxMode,
        supplierStateCode,
        placeOfSupplyCode: posCode,
        overallDiscountType: overallDiscType,
        overallDiscountValue: overallDiscVal,
        additionalCharges,
        roundingEnabled,
      }),
    [items, taxEnabled, taxMode, supplierStateCode, posCode, overallDiscType, overallDiscVal, additionalCharges, roundingEnabled]
  );

  const addMasterItem = (itemId: string) => {
    const m = masterItems.find((x) => x.id === itemId);
    if (!m) return;
    setItems((prev) => [
      ...prev,
      {
        itemId: m.id,
        name: m.name,
        description: m.description || '',
        hsnSacCode: m.hsn_sac_code || '998314',
        quantity: 1,
        unit: m.unit,
        unitPrice: m.default_rate,
        discountType: 'fixed',
        discountValue: 0,
        taxRate: m.default_tax_rate,
      },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (documentType === 'tax_invoice' && taxEnabled && !gstRegistered) {
      toast.warning('Note: Company GSTIN must be enabled in Settings before issuing a GST Tax Invoice.');
    }
    setSaving(true);
    try {
      const id = await saveInvoiceDraftAction(
        {
          customerId,
          documentType,
          projectName,
          poReference,
          invoiceDate,
          dueDate,
          taxEnabled,
          taxMode,
          reverseCharge,
          placeOfSupplyCode: posCode,
          placeOfSupplyState: posState,
          overallDiscountType: overallDiscType,
          overallDiscountValue: overallDiscVal,
          additionalCharges,
          roundingEnabled,
          bankAccountId: bankAccountId || null,
          paymentTerms,
          termsAndConditions: terms,
          notes,
          templateCode,
          items: items.map((it) => ({
            ...it,
            description: it.description || undefined,
            hsnSacCode: it.hsnSacCode || undefined,
            quantity: Number(it.quantity),
            unitPrice: Number(it.unitPrice),
            discountValue: Number(it.discountValue),
            taxRate: Number(it.taxRate),
          })),
        },
        initial.id
      );
      toast.success('Invoice draft saved');
      router.push(`/admin/invoices/${id}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save invoice');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="enterprise-card p-6 grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2 space-y-1.5">
          <Label>Customer *</Label>
          <select
            required
            value={customerId}
            onChange={(e) => {
              const cid = e.target.value;
              setCustomerId(cid);
              const c = customers.find((x) => x.id === cid);
              if (c) {
                setPosCode(c.state_code || '19');
                setPosState(c.state || 'West Bengal');
              }
            }}
            className="flex h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm"
          >
            <option value="">Select customer...</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.customer_code} — {c.company_name || c.customer_name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label>Document Type</Label>
          <select
            value={documentType}
            onChange={(e) => {
              const val = e.target.value as InvoiceInitialData['documentType'];
              setDocumentType(val);
              if (val === 'non_gst_invoice' || val === 'bill_of_supply') setTaxEnabled(false);
            }}
            className="flex h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm"
          >
            <option value="non_gst_invoice">Non-GST Invoice</option>
            <option value="tax_invoice">Tax Invoice (GST)</option>
            <option value="proforma_invoice">Proforma Invoice</option>
            <option value="bill_of_supply">Bill of Supply</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label>PDF Template</Label>
          <select
            value={templateCode}
            onChange={(e) => setTemplateCode(e.target.value as InvoiceInitialData['templateCode'])}
            className="flex h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm"
          >
            <option value="premium_corporate">Premium Corporate</option>
            <option value="modern_minimal">Modern Minimal</option>
            <option value="classic_professional">Classic Professional</option>
          </select>
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <Label>Project Name</Label>
          <Input value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="Project reference" />
        </div>
        <div className="space-y-1.5">
          <Label>Invoice Date</Label>
          <Input type="date" required value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Due Date</Label>
          <Input type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label>PO Reference</Label>
          <Input value={poReference} onChange={(e) => setPoReference(e.target.value)} placeholder="Optional PO #" />
        </div>
        <div className="space-y-1.5">
          <Label>Place of Supply</Label>
          <select
            value={posCode}
            onChange={(e) => {
              const st = INDIAN_STATES.find((s) => s.code === e.target.value);
              setPosCode(e.target.value);
              setPosState(st?.name || 'West Bengal');
            }}
            className="flex h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm"
          >
            {INDIAN_STATES.map((s) => (
              <option key={s.code} value={s.code}>{s.code} — {s.name}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Bank Account</Label>
          <select
            value={bankAccountId}
            onChange={(e) => setBankAccountId(e.target.value)}
            className="flex h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm"
          >
            <option value="">Default Bank Account</option>
            {bankAccounts.map((b) => (
              <option key={b.id} value={b.id}>{b.bank_name} — {b.account_number}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-4 pt-6">
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={taxEnabled} onChange={(e) => setTaxEnabled(e.target.checked)} />
            GST Enabled
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={reverseCharge} onChange={(e) => setReverseCharge(e.target.checked)} />
            Reverse Charge
          </label>
        </div>
      </div>

      {/* Line Items */}
      <div className="enterprise-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-bold">Invoice Line Items</h2>
          <div className="flex gap-2">
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  addMasterItem(e.target.value);
                  e.target.value = '';
                }
              }}
              className="h-9 rounded-xl border border-surface-border bg-surface-light px-3 text-xs font-semibold"
            >
              <option value="">+ Add from Service Master...</option>
              {masterItems.map((m) => (
                <option key={m.id} value={m.id}>{m.item_code} — {m.name}</option>
              ))}
            </select>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                setItems([
                  ...items,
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
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Row
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={idx} className="rounded-xl border border-surface-border bg-surface-light/60 p-4 grid gap-3 md:grid-cols-12 items-end">
              <div className="md:col-span-4 space-y-1">
                <Label className="text-xs">Description *</Label>
                <Input
                  required
                  value={item.name}
                  onChange={(e) => {
                    const copy = [...items];
                    copy[idx] = { ...copy[idx], name: e.target.value };
                    setItems(copy);
                  }}
                />
              </div>
              <div className="md:col-span-2 space-y-1">
                <Label className="text-xs">HSN/SAC</Label>
                <Input
                  value={item.hsnSacCode || ''}
                  onChange={(e) => {
                    const copy = [...items];
                    copy[idx] = { ...copy[idx], hsnSacCode: e.target.value };
                    setItems(copy);
                  }}
                />
              </div>
              <div className="md:col-span-1 space-y-1">
                <Label className="text-xs">Qty</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={item.quantity}
                  onChange={(e) => {
                    const copy = [...items];
                    copy[idx] = { ...copy[idx], quantity: e.target.value };
                    setItems(copy);
                  }}
                />
              </div>
              <div className="md:col-span-2 space-y-1">
                <Label className="text-xs">Rate (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) => {
                    const copy = [...items];
                    copy[idx] = { ...copy[idx], unitPrice: e.target.value };
                    setItems(copy);
                  }}
                />
              </div>
              <div className="md:col-span-1 space-y-1">
                <Label className="text-xs">Tax %</Label>
                <Input
                  type="number"
                  step="0.01"
                  disabled={!taxEnabled}
                  value={taxEnabled ? item.taxRate : 0}
                  onChange={(e) => {
                    const copy = [...items];
                    copy[idx] = { ...copy[idx], taxRate: e.target.value };
                    setItems(copy);
                  }}
                />
              </div>
              <div className="md:col-span-1 text-right font-bold text-sm">
                {formatINR(calc.items[idx]?.lineTotal || 0)}
              </div>
              <div className="md:col-span-1 text-right">
                {items.length > 1 && (
                  <Button type="button" size="icon" variant="ghost" onClick={() => setItems(items.filter((_, i) => i !== idx))}>
                    <Trash2 className="h-4 w-4 text-rose-600" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="grid gap-6 md:grid-cols-2 pt-4 border-t border-surface-border">
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Tax Mode</Label>
                <select
                  disabled={!taxEnabled}
                  value={taxMode}
                  onChange={(e) => setTaxMode(e.target.value as 'exclusive' | 'inclusive')}
                  className="flex h-9 w-full rounded-xl border border-surface-border px-2.5 text-xs"
                >
                  <option value="exclusive">Exclusive</option>
                  <option value="inclusive">Inclusive</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Overall Discount</Label>
                <Input type="number" step="0.01" className="h-9" value={overallDiscVal} onChange={(e) => setOverallDiscVal(Number(e.target.value))} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Discount Type</Label>
                <select
                  value={overallDiscType}
                  onChange={(e) => setOverallDiscType(e.target.value as 'fixed' | 'percent')}
                  className="flex h-9 w-full rounded-xl border border-surface-border px-2.5 text-xs"
                >
                  <option value="fixed">Fixed (₹)</option>
                  <option value="percent">Percent (%)</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Additional Charges (₹)</Label>
                <Input type="number" step="0.01" className="h-9" value={additionalCharges} onChange={(e) => setAdditionalCharges(Number(e.target.value))} />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold pt-6">
                <input type="checkbox" checked={roundingEnabled} onChange={(e) => setRoundingEnabled(e.target.checked)} />
                Round Off Total
              </label>
            </div>
            <div className="rounded-xl bg-surface-light p-3 text-xs">
              <strong>Amount in Words:</strong> {amountInWordsINR(calc.grandTotal)}
            </div>
          </div>

          <div className="rounded-xl border border-surface-border p-4 space-y-1.5 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(calc.subtotal)}</span></div>
            <div className="flex justify-between"><span>Taxable Value</span><span>{formatINR(calc.taxableAmount)}</span></div>
            {taxEnabled && !calc.isInterstate && (
              <>
                <div className="flex justify-between text-xs"><span>CGST</span><span>{formatINR(calc.cgstAmount)}</span></div>
                <div className="flex justify-between text-xs"><span>{calc.isUtgst ? 'UTGST' : 'SGST'}</span><span>{formatINR(calc.isUtgst ? calc.utgstAmount : calc.sgstAmount)}</span></div>
              </>
            )}
            {taxEnabled && calc.isInterstate && (
              <div className="flex justify-between text-xs"><span>IGST</span><span>{formatINR(calc.igstAmount)}</span></div>
            )}
            <div className="flex justify-between text-lg font-extrabold text-navy-deep pt-2 border-t border-surface-border">
              <span>Grand Total</span><span>{formatINR(calc.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="enterprise-card p-6 grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Payment Terms</Label>
          <Input value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Internal / Customer Notes</Label>
          <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="md:col-span-2 space-y-1.5">
          <Label>Terms &amp; Conditions</Label>
          <Textarea rows={3} value={terms} onChange={(e) => setTerms(e.target.value)} />
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" variant="brand" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving Draft...' : 'Save Invoice Draft'}
        </Button>
      </div>
    </form>
  );
}
