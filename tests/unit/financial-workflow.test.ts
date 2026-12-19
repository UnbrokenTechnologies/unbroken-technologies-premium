import { describe, it, expect } from 'vitest';
import Decimal from 'decimal.js';
import {
  calculateFinancialDocument,
  calculateMilestones,
  calculateOutstandingBalance,
} from '@/lib/finance/calculator';
import { amountInWordsINR } from '@/lib/finance/amount-in-words';
import { getIndianFinancialYearCode } from '@/lib/finance/fy';

/**
 * In-memory deterministic ledger & workflow engine mirroring our PostgreSQL RPCs
 * to validate the full ₹70,000 quotation -> invoice -> 3 milestone payments -> receipts -> ledger flow.
 */
class LedgerWorkflowHarness {
  private seq = { qtn: 0, inv: 0, rcpt: 0, cn: 0 };
  public quotations = new Map<string, { number: string; total: string; status: string; invoiced: string }>();
  public invoices = new Map<string, { number: string; total: string; paid: string; credited: string; status: string; due: string }>();
  public receipts: Array<{ number: string; invoiceNumber: string; amount: string; status: string }> = [];
  public ledger: Array<{ doc: string; debit: string; credit: string; balance: string }> = [];
  public idempotencyKeys = new Set<string>();

  createQuotation(total: string) {
    this.seq.qtn += 1;
    const number = `UT/QTN/26-27/${String(this.seq.qtn).padStart(4, '0')}`;
    this.quotations.set(number, { number, total, status: 'sent', invoiced: '0.00' });
    return number;
  }

  acceptQuotation(number: string) {
    const q = this.quotations.get(number)!;
    q.status = 'accepted';
  }

  convertToInvoice(qtnNumber: string, amount?: string, idempotencyKey?: string) {
    if (idempotencyKey && this.idempotencyKeys.has(idempotencyKey)) {
      throw new Error('Duplicate conversion prevented');
    }
    const q = this.quotations.get(qtnNumber)!;
    if (q.status !== 'accepted' && q.status !== 'converted') throw new Error('Quotation not accepted');

    const target = new Decimal(amount || q.total);
    const already = new Decimal(q.invoiced);
    if (already.plus(target).gt(new Decimal(q.total))) {
      throw new Error('Exceeds authorized quotation total');
    }

    if (idempotencyKey) this.idempotencyKeys.add(idempotencyKey);
    this.seq.inv += 1;
    const invNo = `UT/26-27/${String(this.seq.inv).padStart(4, '0')}`;
    this.invoices.set(invNo, {
      number: invNo,
      total: target.toFixed(2),
      paid: '0.00',
      credited: '0.00',
      status: 'issued',
      due: target.toFixed(2),
    });

    q.invoiced = already.plus(target).toFixed(2);
    if (new Decimal(q.invoiced).eq(new Decimal(q.total))) q.status = 'converted';

    this.postLedger(invNo, target.toFixed(2), '0.00');
    return invNo;
  }

  recordPayment(invNumber: string, amount: string, idempotencyKey?: string) {
    if (idempotencyKey && this.idempotencyKeys.has(idempotencyKey)) {
      throw new Error('Duplicate payment prevented');
    }
    const inv = this.invoices.get(invNumber)!;
    if (inv.status === 'cancelled') throw new Error('Cannot pay cancelled invoice');
    const payAmt = new Decimal(amount);
    if (payAmt.gt(new Decimal(inv.due))) throw new Error('Over-allocation rejected');

    if (idempotencyKey) this.idempotencyKeys.add(idempotencyKey);
    this.seq.rcpt += 1;
    const rcptNo = `UT/RCPT/26-27/${String(this.seq.rcpt).padStart(4, '0')}`;
    this.receipts.push({ number: rcptNo, invoiceNumber: invNumber, amount: payAmt.toFixed(2), status: 'posted' });

    inv.paid = new Decimal(inv.paid).plus(payAmt).toFixed(2);
    inv.due = calculateOutstandingBalance(inv.total, [inv.paid], 0, inv.credited);
    inv.status = new Decimal(inv.due).eq(0) ? 'paid' : 'partially_paid';

    this.postLedger(rcptNo, '0.00', payAmt.toFixed(2));
    return rcptNo;
  }

  reversePayment(rcptNumber: string) {
    const rec = this.receipts.find((r) => r.number === rcptNumber)!;
    rec.status = 'reversed';
    const inv = this.invoices.get(rec.invoiceNumber)!;
    inv.paid = new Decimal(inv.paid).minus(rec.amount).toFixed(2);
    inv.due = calculateOutstandingBalance(inv.total, [inv.paid], 0, inv.credited);
    inv.status = new Decimal(inv.paid).eq(0) ? 'issued' : 'partially_paid';
    this.postLedger(`REV-${rcptNumber}`, rec.amount, '0.00');
  }

  issueCreditNote(invNumber: string, amount: string) {
    const inv = this.invoices.get(invNumber)!;
    const cnAmt = new Decimal(amount);
    if (new Decimal(inv.credited).plus(cnAmt).gt(inv.total)) throw new Error('Exceeds invoice total');
    this.seq.cn += 1;
    const cnNo = `UT/CN/26-27/${String(this.seq.cn).padStart(4, '0')}`;
    inv.credited = new Decimal(inv.credited).plus(cnAmt).toFixed(2);
    inv.due = calculateOutstandingBalance(inv.total, [inv.paid], 0, inv.credited);
    if (new Decimal(inv.due).eq(0)) inv.status = new Decimal(inv.paid).gt(0) ? 'paid' : 'credited';
    this.postLedger(cnNo, '0.00', cnAmt.toFixed(2));
    return cnNo;
  }

  private postLedger(doc: string, debit: string, credit: string) {
    const prev = this.ledger.length > 0 ? new Decimal(this.ledger[this.ledger.length - 1].balance) : new Decimal(0);
    const next = prev.plus(debit).minus(credit);
    this.ledger.push({ doc, debit, credit, balance: next.toFixed(2) });
  }
}

describe('Section 32: ₹70,000 Quotation -> Invoice -> 3 Payments -> Receipts -> Ledger', () => {
  it('completes the exact ₹70,000 milestone payment lifecycle with zero drift', () => {
    // 1. Calculate ₹70,000 quotation with tax disabled
    const calc = calculateFinancialDocument({
      items: [
        {
          name: 'Enterprise Web & CRM Implementation',
          quantity: 1,
          unit: 'Project',
          unitPrice: 70000,
          discountType: 'fixed',
          discountValue: 0,
          taxRate: 18,
        },
      ],
      taxEnabled: false,
      taxMode: 'exclusive',
      overallDiscountType: 'fixed',
      overallDiscountValue: 0,
      roundingEnabled: true,
    });

    expect(calc.grandTotal).toBe('70000.00');
    expect(calc.taxAmount).toBe('0.00');
    expect(amountInWordsINR(calc.grandTotal)).toBe('Rupees Seventy Thousand Only');

    // 2. Verify 50% / 30% / 20% milestones
    const milestones = calculateMilestones(calc.grandTotal, [
      { title: 'Advance Payment', percentage: 50 },
      { title: 'Second Payment', percentage: 30 },
      { title: 'Final Payment', percentage: 20 },
    ]);
    expect(milestones[0].amount).toBe('35000.00');
    expect(milestones[1].amount).toBe('21000.00');
    expect(milestones[2].amount).toBe('14000.00');

    // 3. Execute lifecycle
    const sys = new LedgerWorkflowHarness();
    const qtnNo = sys.createQuotation(calc.grandTotal);
    expect(qtnNo).toBe('UT/QTN/26-27/0001');

    sys.acceptQuotation(qtnNo);
    const invNo = sys.convertToInvoice(qtnNo, undefined, 'conv-1');
    expect(invNo).toBe('UT/26-27/0001');

    // 4. Advance ₹35,000 -> ₹35,000 outstanding
    const r1 = sys.recordPayment(invNo, '35000.00', 'pay-1');
    expect(r1).toBe('UT/RCPT/26-27/0001');
    expect(sys.invoices.get(invNo)!.due).toBe('35000.00');
    expect(sys.invoices.get(invNo)!.status).toBe('partially_paid');

    // 5. Second ₹21,000 -> ₹14,000 outstanding
    const r2 = sys.recordPayment(invNo, '21000.00', 'pay-2');
    expect(r2).toBe('UT/RCPT/26-27/0002');
    expect(sys.invoices.get(invNo)!.due).toBe('14000.00');

    // 6. Final ₹14,000 -> ₹0.00 outstanding & Paid
    const r3 = sys.recordPayment(invNo, '14000.00', 'pay-3');
    expect(r3).toBe('UT/RCPT/26-27/0003');
    expect(sys.invoices.get(invNo)!.due).toBe('0.00');
    expect(sys.invoices.get(invNo)!.status).toBe('paid');

    // 7. Receipts & Customer Ledger verification
    expect(sys.receipts).toHaveLength(3);
    expect(sys.ledger).toHaveLength(4);
    expect(sys.ledger[3].balance).toBe('0.00');

    // 8. Duplicate submission prevention
    expect(() => sys.convertToInvoice(qtnNo, undefined, 'conv-1')).toThrow('Duplicate');
    expect(() => sys.recordPayment(invNo, '100.00', 'pay-1')).toThrow('Duplicate');
  });

  it('prevents over-invoicing on partial quotation conversions and handles reversals & credit notes', () => {
    const sys = new LedgerWorkflowHarness();
    const q = sys.createQuotation('100000.00');
    sys.acceptQuotation(q);

    const inv1 = sys.convertToInvoice(q, '60000.00');
    expect(() => sys.convertToInvoice(q, '50000.00')).toThrow('Exceeds authorized quotation total');
    const inv2 = sys.convertToInvoice(q, '40000.00');
    expect(sys.quotations.get(q)!.status).toBe('converted');

    const rcpt = sys.recordPayment(inv1, '25000.00');
    expect(sys.invoices.get(inv1)!.due).toBe('35000.00');

    // Reverse payment restores balance
    sys.reversePayment(rcpt);
    expect(sys.invoices.get(inv1)!.due).toBe('60000.00');
    expect(sys.invoices.get(inv1)!.status).toBe('issued');

    // Credit note reduces balance due
    sys.issueCreditNote(inv2, '40000.00');
    expect(sys.invoices.get(inv2)!.due).toBe('0.00');
    expect(sys.invoices.get(inv2)!.status).toBe('credited');
  });
});

describe('Tax, Discount, Decimal Rounding & Financial Year Tests', () => {
  it('computes intrastate CGST+SGST, interstate IGST, and UT UTGST accurately', () => {
    // Intrastate WB (19 -> 19) @ 18%
    const intra = calculateFinancialDocument({
      items: [{ name: 'ERP', quantity: 1, unit: 'Project', unitPrice: 10000, discountType: 'fixed', discountValue: 0, taxRate: 18 }],
      taxEnabled: true,
      taxMode: 'exclusive',
      supplierStateCode: '19',
      placeOfSupplyCode: '19',
      overallDiscountType: 'fixed',
      overallDiscountValue: 0,
    });
    expect(intra.cgstAmount).toBe('900.00');
    expect(intra.sgstAmount).toBe('900.00');
    expect(intra.igstAmount).toBe('0.00');
    expect(intra.grandTotal).toBe('11800.00');

    // Interstate WB (19 -> 27 Maharashtra) @ 18%
    const inter = calculateFinancialDocument({
      items: [{ name: 'ERP', quantity: 1, unit: 'Project', unitPrice: 10000, discountType: 'fixed', discountValue: 0, taxRate: 18 }],
      taxEnabled: true,
      taxMode: 'exclusive',
      supplierStateCode: '19',
      placeOfSupplyCode: '27',
      overallDiscountType: 'fixed',
      overallDiscountValue: 0,
    });
    expect(inter.isInterstate).toBe(true);
    expect(inter.igstAmount).toBe('1800.00');
    expect(inter.cgstAmount).toBe('0.00');

    // Union Territory without legislature (04 Chandigarh -> 04 Chandigarh)
    const ut = calculateFinancialDocument({
      items: [{ name: 'ERP', quantity: 1, unit: 'Project', unitPrice: 1000, discountType: 'fixed', discountValue: 0, taxRate: 18 }],
      taxEnabled: true,
      taxMode: 'exclusive',
      supplierStateCode: '04',
      placeOfSupplyCode: '04',
      overallDiscountType: 'fixed',
      overallDiscountValue: 0,
    });
    expect(ut.isUtgst).toBe(true);
    expect(ut.cgstAmount).toBe('90.00');
    expect(ut.utgstAmount).toBe('90.00');
  });

  it('computes tax-inclusive invoices and discounts without floating-point error', () => {
    const inc = calculateFinancialDocument({
      items: [
        { name: 'Service A', quantity: 1, unit: 'Service', unitPrice: 11800, discountType: 'fixed', discountValue: 0, taxRate: 18 },
      ],
      taxEnabled: true,
      taxMode: 'inclusive',
      supplierStateCode: '19',
      placeOfSupplyCode: '19',
      overallDiscountType: 'fixed',
      overallDiscountValue: 0,
      roundingEnabled: false,
    });
    expect(inc.taxableAmount).toBe('10000.00');
    expect(inc.taxAmount).toBe('1800.00');
    expect(inc.grandTotal).toBe('11800.00');

    // Discount + classic JS float trap (0.1 + 0.2)
    const disc = calculateFinancialDocument({
      items: [
        { name: 'Item 1', quantity: 1, unit: 'Qty', unitPrice: '0.10', discountType: 'fixed', discountValue: 0, taxRate: 0 },
        { name: 'Item 2', quantity: 1, unit: 'Qty', unitPrice: '0.20', discountType: 'fixed', discountValue: 0, taxRate: 0 },
      ],
      taxEnabled: false,
      taxMode: 'exclusive',
      overallDiscountType: 'percent',
      overallDiscountValue: 10,
      roundingEnabled: false,
    });
    expect(disc.subtotal).toBe('0.30');
    expect(disc.overallDiscountAmount).toBe('0.03');
    expect(disc.grandTotal).toBe('0.27');
  });

  it('formats Indian amounts in words and handles April 1st Financial Year rollover', () => {
    expect(amountInWordsINR('123456.50')).toBe(
      'Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six and Fifty Paise Only'
    );
    expect(getIndianFinancialYearCode(new Date('2026-03-31T10:00:00+05:30'))).toBe('25-26');
    expect(getIndianFinancialYearCode(new Date('2026-04-01T10:00:00+05:30'))).toBe('26-27');
  });
});
