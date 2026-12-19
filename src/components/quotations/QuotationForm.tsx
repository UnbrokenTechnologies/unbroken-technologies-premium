'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Copy, ArrowUp, ArrowDown, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { calculateFinancialDocument, calculateMilestones, type LineItemInput } from '@/lib/finance/calculator';
import { amountInWordsINR } from '@/lib/finance/amount-in-words';
import { INDIAN_STATES } from '@/lib/tax/indian-states';
import { formatINR } from '@/lib/utils';
import { saveQuotationAction } from '@/actions/sales';

interface CustomerOption {
  id: string;
  customer_code: string;
  customer_name: string;
  company_name: string | null;
  state_code: string;
  state: string;
}

interface MasterItemOption {
  id: string;
  item_code: string;
  name: string;
  description: string | null;
  hsn_sac_code: string | null;
  unit: string;
  default_rate: number;
  default_tax_rate: number;
}

export interface QuotationInitialData {
  id?: string;
  customerId: string;
  leadId?: string | null;
  projectName: string;
  quotationDate: string;
  validityDays: number;
  developmentTimelineDays: number;
  taxEnabled: boolean;
  taxMode: 'exclusive' | 'inclusive';
  placeOfSupplyCode: string;
  placeOfSupplyState: string;
  overallDiscountType: 'fixed' | 'percent';
  overallDiscountValue: number;
  additionalCharges: number;
  roundingEnabled: boolean;
  templateCode: 'premium_corporate' | 'modern_minimal' | 'classic_professional';
  projectOverview: string;
  scopeOfWork: string;
  exclusions: string;
  termsAndConditions: string;
  additionalNotes: string;
  items: LineItemInput[];
  milestones: { title: string; percentage: number; dueStage: string }[];
}

export function QuotationForm({
  customers,
  masterItems,
  supplierStateCode = '19',
  initial,
}: {
  customers: CustomerOption[];
  masterItems: MasterItemOption[];
  supplierStateCode?: string;
  initial: QuotationInitialData;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [customerId, setCustomerId] = useState(initial.customerId);
  const [projectName, setProjectName] = useState(initial.projectName);
  const [quotationDate, setQuotationDate] = useState(initial.quotationDate);
  const [validityDays, setValidityDays] = useState(initial.validityDays);
  const [timelineDays, setTimelineDays] = useState(initial.developmentTimelineDays);
  const [taxEnabled, setTaxEnabled] = useState(initial.taxEnabled);
  const [taxMode, setTaxMode] = useState<'exclusive' | 'inclusive'>(initial.taxMode);
  const [posCode, setPosCode] = useState(initial.placeOfSupplyCode);
  const [posState, setPosState] = useState(initial.placeOfSupplyState);
  const [overallDiscType, setOverallDiscType] = useState<'fixed' | 'percent'>(initial.overallDiscountType);
  const [overallDiscVal, setOverallDiscVal] = useState(initial.overallDiscountValue);
  const [additionalCharges, setAdditionalCharges] = useState(initial.additionalCharges);
  const [roundingEnabled, setRoundingEnabled] = useState(initial.roundingEnabled);
  const [templateCode, setTemplateCode] = useState(initial.templateCode);
  const [projectOverview, setProjectOverview] = useState(initial.projectOverview);
  const [scopeOfWork, setScopeOfWork] = useState(initial.scopeOfWork);
  const [exclusions, setExclusions] = useState(initial.exclusions);
  const [terms, setTerms] = useState(initial.termsAndConditions);
  const [notes, setNotes] = useState(initial.additionalNotes);

  const [items, setItems] = useState<LineItemInput[]>(initial.items);
  const [milestones, setMilestones] = useState(initial.milestones);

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

  const milestoneRows = useMemo(() => {
    try {
      return calculateMilestones(calc.grandTotal, milestones);
    } catch {
      return milestones.map((m, i) => ({ ...m, sortOrder: i + 1, amount: '0.00' }));
    }
  }, [calc.grandTotal, milestones]);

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

  const addCustomRow = () => {
    setItems((prev) => [
      ...prev,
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
    ]);
  };

  const moveRow = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setItems(copy);
  };

  const duplicateRow = (idx: number) => {
    const copy = [...items];
    copy.splice(idx + 1, 0, { ...copy[idx] });
    setItems(copy);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const pctSum = milestones.reduce((s, m) => s + Number(m.percentage || 0), 0);
    if (Math.abs(pctSum - 100) > 0.01) {
      toast.error(`Milestone percentages must total 100% (currently ${pctSum}%)`);
      return;
    }

    setSaving(true);
    try {
      const res = await saveQuotationAction(
        {
          customerId,
          leadId: initial.leadId || null,
          projectName,
          quotationDate,
          validityDays,
          developmentTimelineDays: timelineDays,
          currency: 'INR',
          taxEnabled,
          taxMode,
          placeOfSupplyCode: posCode,
          placeOfSupplyState: posState,
          overallDiscountType: overallDiscType,
          overallDiscountValue: overallDiscVal,
          additionalCharges,
          roundingEnabled,
          templateCode,
          projectOverview,
          scopeOfWork,
          exclusions,
          termsAndConditions: terms,
          additionalNotes: notes,
          items,
          milestones,
        },
        initial.id
      );
      toast.success(`Quotation ${res.quotationNumber} saved`);
      router.push(`/admin/quotations/${res.id}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save quotation');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header Metadata */}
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

        <div className="md:col-span-2 space-y-1.5">
          <Label>Project / Proposal Name *</Label>
          <Input
            required
            placeholder="e.g. Custom Enterprise Web & Billing Portal"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Quotation Date</Label>
          <Input type="date" required value={quotationDate} onChange={(e) => setQuotationDate(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Validity (Days)</Label>
          <Input type="number" min={1} value={validityDays} onChange={(e) => setValidityDays(Number(e.target.value))} />
        </div>
        <div className="space-y-1.5">
          <Label>Development Timeline (Days)</Label>
          <Input type="number" min={1} value={timelineDays} onChange={(e) => setTimelineDays(Number(e.target.value))} />
        </div>
        <div className="space-y-1.5">
          <Label>PDF Template</Label>
          <select
            value={templateCode}
            onChange={(e) => setTemplateCode(e.target.value as 'premium_corporate' | 'modern_minimal' | 'classic_professional')}
            className="flex h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm"
          >
            <option value="premium_corporate">Premium Corporate</option>
            <option value="modern_minimal">Modern Minimal</option>
            <option value="classic_professional">Classic Professional</option>
          </select>
        </div>
      </div>

      {/* Tax & Place of Supply Controls */}
      <div className="enterprise-card p-6 grid gap-4 md:grid-cols-4 items-end">
        <div className="flex items-center gap-2.5 h-10">
          <input
            id="q-tax-en"
            type="checkbox"
            checked={taxEnabled}
            onChange={(e) => setTaxEnabled(e.target.checked)}
            className="h-4 w-4 rounded border-surface-border"
          />
          <Label htmlFor="q-tax-en">Enable GST / Tax Calculation</Label>
        </div>

        <div className="space-y-1.5">
          <Label>Tax Mode</Label>
          <select
            disabled={!taxEnabled}
            value={taxMode}
            onChange={(e) => setTaxMode(e.target.value as 'exclusive' | 'inclusive')}
            className="flex h-10 w-full rounded-xl border border-surface-border bg-white px-3 text-sm disabled:opacity-50"
          >
            <option value="exclusive">Tax Exclusive</option>
            <option value="inclusive">Tax Inclusive</option>
          </select>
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

        <div className="flex items-center gap-2.5 h-10">
          <input
            id="q-round"
            type="checkbox"
            checked={roundingEnabled}
            onChange={(e) => setRoundingEnabled(e.target.checked)}
            className="h-4 w-4 rounded border-surface-border"
          />
          <Label htmlFor="q-round">Auto Round Off Total</Label>
        </div>
      </div>

      {/* Line Items */}
      <div className="enterprise-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-bold">Line Items</h2>
          <div className="flex flex-wrap gap-2">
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
              <option value="">+ Insert from Service Master...</option>
              {masterItems.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.item_code} — {m.name} ({formatINR(m.default_rate)})
                </option>
              ))}
            </select>
            <Button type="button" size="sm" variant="outline" onClick={addCustomRow}>
              <Plus className="h-3.5 w-3.5" /> Add Custom Line
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const calcLine = calc.items[idx];
            return (
              <div key={idx} className="rounded-xl border border-surface-border bg-surface-light/60 p-4 space-y-3">
                <div className="grid gap-3 md:grid-cols-12 items-start">
                  <div className="md:col-span-4 space-y-1">
                    <Label className="text-xs">Item / Service Name *</Label>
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
                      min="0.01"
                      value={item.quantity}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx] = { ...copy[idx], quantity: e.target.value };
                        setItems(copy);
                      }}
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <Label className="text-xs">Unit Price (₹)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.unitPrice}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx] = { ...copy[idx], unitPrice: e.target.value };
                        setItems(copy);
                      }}
                    />
                  </div>
                  <div className="md:col-span-1 space-y-1">
                    <Label className="text-xs">Disc</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.discountValue}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx] = { ...copy[idx], discountValue: e.target.value };
                        setItems(copy);
                      }}
                    />
                  </div>
                  <div className="md:col-span-1 space-y-1">
                    <Label className="text-xs">Tax %</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      disabled={!taxEnabled}
                      value={taxEnabled ? item.taxRate : 0}
                      onChange={(e) => {
                        const copy = [...items];
                        copy[idx] = { ...copy[idx], taxRate: e.target.value };
                        setItems(copy);
                      }}
                    />
                  </div>
                  <div className="md:col-span-1 text-right pt-6 font-bold text-sm">
                    {formatINR(calcLine?.lineTotal || 0)}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Input
                    placeholder="Detailed deliverable description..."
                    className="flex-1 text-xs h-8"
                    value={item.description || ''}
                    onChange={(e) => {
                      const copy = [...items];
                      copy[idx] = { ...copy[idx], description: e.target.value };
                      setItems(copy);
                    }}
                  />
                  <div className="flex items-center gap-1">
                    <Button type="button" size="icon" variant="ghost" onClick={() => moveRow(idx, -1)} title="Move Up">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" size="icon" variant="ghost" onClick={() => moveRow(idx, 1)} title="Move Down">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" size="icon" variant="ghost" onClick={() => duplicateRow(idx)} title="Duplicate">
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    {items.length > 1 && (
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => setItems(items.filter((_, i) => i !== idx))}
                        title="Remove"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary & Overall Discount */}
        <div className="grid gap-6 md:grid-cols-2 pt-4 border-t border-surface-border">
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Overall Discount Type</Label>
                <select
                  value={overallDiscType}
                  onChange={(e) => setOverallDiscType(e.target.value as 'fixed' | 'percent')}
                  className="flex h-9 w-full rounded-xl border border-surface-border px-2.5 text-xs"
                >
                  <option value="fixed">Fixed (₹)</option>
                  <option value="percent">Percent (%)</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Discount Value</Label>
                <Input type="number" step="0.01" className="h-9" value={overallDiscVal} onChange={(e) => setOverallDiscVal(Number(e.target.value))} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Additional Charges (₹)</Label>
                <Input type="number" step="0.01" className="h-9" value={additionalCharges} onChange={(e) => setAdditionalCharges(Number(e.target.value))} />
              </div>
            </div>
            <div className="rounded-xl bg-surface-light p-3 text-xs">
              <span className="font-semibold text-ink-body">Amount in Words: </span>
              <span className="font-bold text-ink-heading">{amountInWordsINR(calc.grandTotal)}</span>
            </div>
          </div>

          <div className="rounded-xl border border-surface-border p-4 space-y-1.5 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(calc.subtotal)}</span></div>
            <div className="flex justify-between text-ink-body"><span>Discounts</span><span>-{formatINR(Number(calc.itemDiscountTotal) + Number(calc.overallDiscountAmount))}</span></div>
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
            <div className="flex justify-between text-xs"><span>Round Off</span><span>{formatINR(calc.roundOff)}</span></div>
            <div className="flex justify-between pt-2 border-t border-surface-border text-lg font-extrabold text-navy-deep">
              <span>Grand Total</span>
              <span>{formatINR(calc.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Milestones (Default 50 / 30 / 20) */}
      <div className="enterprise-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold">Payment Schedule (Milestones)</h2>
            <p className="text-xs text-ink-body">Must sum to 100%. Amounts auto-adjust to match quotation total exactly.</p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setMilestones([...milestones, { title: 'Milestone', percentage: 0, dueStage: '' }])}
          >
            <Plus className="h-3.5 w-3.5" /> Add Milestone
          </Button>
        </div>

        <div className="space-y-2.5">
          {milestoneRows.map((m, i) => (
            <div key={i} className="grid gap-3 sm:grid-cols-12 items-center">
              <div className="sm:col-span-4">
                <Input
                  value={milestones[i].title}
                  onChange={(e) => {
                    const copy = [...milestones];
                    copy[i] = { ...copy[i], title: e.target.value };
                    setMilestones(copy);
                  }}
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  placeholder="Due stage..."
                  value={milestones[i].dueStage}
                  onChange={(e) => {
                    const copy = [...milestones];
                    copy[i] = { ...copy[i], dueStage: e.target.value };
                    setMilestones(copy);
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  type="number"
                  step="0.01"
                  value={milestones[i].percentage}
                  onChange={(e) => {
                    const copy = [...milestones];
                    copy[i] = { ...copy[i], percentage: Number(e.target.value) };
                    setMilestones(copy);
                  }}
                />
              </div>
              <div className="sm:col-span-2 flex items-center justify-between font-bold text-sm">
                <span>{formatINR(m.amount)}</span>
                {milestones.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setMilestones(milestones.filter((_, idx) => idx !== i))}
                    className="text-rose-600 p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Narrative & Terms */}
      <div className="enterprise-card p-6 grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Project Overview</Label>
          <Textarea rows={3} value={projectOverview} onChange={(e) => setProjectOverview(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Scope of Work &amp; Deliverables</Label>
          <Textarea rows={3} value={scopeOfWork} onChange={(e) => setScopeOfWork(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Exclusions</Label>
          <Textarea rows={3} value={exclusions} onChange={(e) => setExclusions(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Terms &amp; Conditions</Label>
          <Textarea rows={3} value={terms} onChange={(e) => setTerms(e.target.value)} />
        </div>
        <div className="md:col-span-2 space-y-1.5">
          <Label>Additional Notes</Label>
          <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Internal or client-facing remarks..." />
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" variant="brand" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving Quotation...' : initial.id ? 'Update Quotation' : 'Save Quotation'}
        </Button>
      </div>
    </form>
  );
}
