import Decimal from 'decimal.js';
import { isUnionTerritoryWithoutLegislature } from '@/lib/tax/indian-states';

Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export type DiscountType = 'fixed' | 'percent';
export type TaxMode = 'exclusive' | 'inclusive';

export interface LineItemInput {
  itemId?: string | null;
  name: string;
  description?: string | null;
  hsnSacCode?: string | null;
  quantity: number | string;
  unit: string;
  unitPrice: number | string;
  discountType: DiscountType;
  discountValue: number | string;
  taxRate: number | string;
}

export interface DocumentCalculationInput {
  items: LineItemInput[];
  taxEnabled: boolean;
  taxMode: TaxMode;
  supplierStateCode?: string;
  placeOfSupplyCode?: string;
  overallDiscountType: DiscountType;
  overallDiscountValue: number | string;
  additionalCharges?: number | string;
  roundingEnabled?: boolean;
}

export interface CalculatedLineItem extends LineItemInput {
  sortOrder: number;
  grossAmount: string;
  discountAmount: string;
  taxableValue: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  utgstAmount: string;
  taxAmount: string;
  lineTotal: string;
}

export interface CalculatedDocumentTotals {
  items: CalculatedLineItem[];
  isInterstate: boolean;
  isUtgst: boolean;
  subtotal: string;
  itemDiscountTotal: string;
  overallDiscountAmount: string;
  taxableAmount: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  utgstAmount: string;
  taxAmount: string;
  additionalCharges: string;
  roundOff: string;
  grandTotal: string;
}

function toDec(value: number | string | undefined | null): Decimal {
  if (value === undefined || value === null || value === '') return new Decimal(0);
  const str = String(value).trim();
  if (!str) return new Decimal(0);
  return new Decimal(str);
}

function round2(d: Decimal): Decimal {
  return d.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

export function calculateFinancialDocument(input: DocumentCalculationInput): CalculatedDocumentTotals {
  const supplierCode = (input.supplierStateCode || '19').trim().padStart(2, '0');
  const posCode = (input.placeOfSupplyCode || supplierCode).trim().padStart(2, '0');
  const isInterstate = supplierCode !== posCode;
  const isUtgst = !isInterstate && isUnionTerritoryWithoutLegislature(posCode);

  const rawLines = input.items.map((item, idx) => {
    const qty = Decimal.max(toDec(item.quantity), 0);
    const price = Decimal.max(toDec(item.unitPrice), 0);
    const gross = round2(qty.mul(price));

    const discVal = Decimal.max(toDec(item.discountValue), 0);
    let itemDiscount =
      item.discountType === 'percent'
        ? round2(gross.mul(Decimal.min(discVal, 100)).div(100))
        : round2(Decimal.min(discVal, gross));

    itemDiscount = Decimal.min(itemDiscount, gross);
    const netAfterItemDiscount = gross.minus(itemDiscount);
    const effectiveTaxRate = input.taxEnabled ? Decimal.max(toDec(item.taxRate), 0) : new Decimal(0);

    return {
      idx,
      item,
      gross,
      itemDiscount,
      netAfterItemDiscount,
      effectiveTaxRate,
    };
  });

  const subtotal = round2(rawLines.reduce((acc, l) => acc.plus(l.gross), new Decimal(0)));
  const itemDiscountTotal = round2(rawLines.reduce((acc, l) => acc.plus(l.itemDiscount), new Decimal(0)));
  const netSum = rawLines.reduce((acc, l) => acc.plus(l.netAfterItemDiscount), new Decimal(0));

  const overallDiscInput = Decimal.max(toDec(input.overallDiscountValue), 0);
  let overallDiscountAmount =
    input.overallDiscountType === 'percent'
      ? round2(netSum.mul(Decimal.min(overallDiscInput, 100)).div(100))
      : round2(Decimal.min(overallDiscInput, netSum));
  overallDiscountAmount = Decimal.min(overallDiscountAmount, netSum);

  let remainingOverallDiscount = overallDiscountAmount;

  let totalTaxable = new Decimal(0);
  let totalCgst = new Decimal(0);
  let totalSgst = new Decimal(0);
  let totalIgst = new Decimal(0);
  let totalUtgst = new Decimal(0);

  const calculatedItems: CalculatedLineItem[] = rawLines.map((line, i) => {
    let proratedOverallDisc = new Decimal(0);
    if (overallDiscountAmount.gt(0) && netSum.gt(0)) {
      if (i === rawLines.length - 1) {
        proratedOverallDisc = remainingOverallDiscount;
      } else {
        proratedOverallDisc = round2(overallDiscountAmount.mul(line.netAfterItemDiscount).div(netSum));
        proratedOverallDisc = Decimal.min(proratedOverallDisc, remainingOverallDiscount);
        remainingOverallDiscount = remainingOverallDiscount.minus(proratedOverallDisc);
      }
    }

    const lineNet = Decimal.max(line.netAfterItemDiscount.minus(proratedOverallDisc), 0);

    let taxable: Decimal;
    let tax: Decimal;

    if (!input.taxEnabled || line.effectiveTaxRate.eq(0)) {
      taxable = round2(lineNet);
      tax = new Decimal(0);
    } else if (input.taxMode === 'inclusive') {
      const divisor = new Decimal(1).plus(line.effectiveTaxRate.div(100));
      taxable = round2(lineNet.div(divisor));
      tax = round2(lineNet.minus(taxable));
    } else {
      taxable = round2(lineNet);
      tax = round2(taxable.mul(line.effectiveTaxRate).div(100));
    }

    let cgst = new Decimal(0);
    let sgst = new Decimal(0);
    let igst = new Decimal(0);
    let utgst = new Decimal(0);

    if (tax.gt(0)) {
      if (isInterstate) {
        igst = tax;
      } else if (isUtgst) {
        cgst = round2(tax.div(2));
        utgst = tax.minus(cgst);
      } else {
        cgst = round2(tax.div(2));
        sgst = tax.minus(cgst);
      }
    }

    const lineTotal = round2(taxable.plus(tax));

    totalTaxable = totalTaxable.plus(taxable);
    totalCgst = totalCgst.plus(cgst);
    totalSgst = totalSgst.plus(sgst);
    totalIgst = totalIgst.plus(igst);
    totalUtgst = totalUtgst.plus(utgst);

    return {
      ...line.item,
      sortOrder: i + 1,
      grossAmount: line.gross.toFixed(2),
      discountAmount: line.itemDiscount.toFixed(2),
      taxableValue: taxable.toFixed(2),
      cgstAmount: cgst.toFixed(2),
      sgstAmount: sgst.toFixed(2),
      igstAmount: igst.toFixed(2),
      utgstAmount: utgst.toFixed(2),
      taxAmount: tax.toFixed(2),
      lineTotal: lineTotal.toFixed(2),
    };
  });

  const taxAmount = round2(totalCgst.plus(totalSgst).plus(totalIgst).plus(totalUtgst));
  const additionalCharges = round2(Decimal.max(toDec(input.additionalCharges), 0));
  const unroundedTotal = round2(totalTaxable.plus(taxAmount).plus(additionalCharges));
  const roundingEnabled = input.roundingEnabled ?? true;
  const grandTotal = roundingEnabled
    ? unroundedTotal.toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
    : unroundedTotal;
  const roundOff = round2(grandTotal.minus(unroundedTotal));

  return {
    items: calculatedItems,
    isInterstate,
    isUtgst,
    subtotal: subtotal.toFixed(2),
    itemDiscountTotal: itemDiscountTotal.toFixed(2),
    overallDiscountAmount: overallDiscountAmount.toFixed(2),
    taxableAmount: round2(totalTaxable).toFixed(2),
    cgstAmount: round2(totalCgst).toFixed(2),
    sgstAmount: round2(totalSgst).toFixed(2),
    igstAmount: round2(totalIgst).toFixed(2),
    utgstAmount: round2(totalUtgst).toFixed(2),
    taxAmount: taxAmount.toFixed(2),
    additionalCharges: additionalCharges.toFixed(2),
    roundOff: roundOff.toFixed(2),
    grandTotal: grandTotal.toFixed(2),
  };
}

export interface MilestoneInput {
  title: string;
  percentage: number | string;
  dueStage?: string;
}

export interface CalculatedMilestone extends MilestoneInput {
  sortOrder: number;
  amount: string;
}

/**
 * Distributes quotation grandTotal across milestones so sum(milestones.amount) === grandTotal exactly.
 */
export function calculateMilestones(
  grandTotal: number | string,
  milestones: MilestoneInput[]
): CalculatedMilestone[] {
  if (!milestones.length) return [];
  const total = round2(toDec(grandTotal));
  const pctSum = milestones.reduce((acc, m) => acc.plus(toDec(m.percentage)), new Decimal(0));
  if (!pctSum.eq(100)) {
    throw new Error(`Milestone percentages must sum to 100% (currently ${pctSum.toFixed(2)}%)`);
  }

  let allocated = new Decimal(0);
  return milestones.map((m, idx) => {
    const pct = toDec(m.percentage);
    let amount: Decimal;
    if (idx === milestones.length - 1) {
      amount = round2(total.minus(allocated));
    } else {
      amount = round2(total.mul(pct).div(100));
      allocated = allocated.plus(amount);
    }
    return {
      ...m,
      sortOrder: idx + 1,
      amount: amount.toFixed(2),
    };
  });
}

export function calculateOutstandingBalance(
  grandTotal: number | string,
  paymentsReceived: Array<number | string>,
  advanceApplied: number | string = 0,
  creditedAmount: number | string = 0
): string {
  const total = toDec(grandTotal);
  const paid = paymentsReceived.reduce<Decimal>((acc, p) => acc.plus(toDec(p)), new Decimal(0));
  const due = total.minus(paid).minus(toDec(advanceApplied)).minus(toDec(creditedAmount));
  return round2(Decimal.max(due, 0)).toFixed(2);
}
