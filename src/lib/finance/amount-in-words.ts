import Decimal from 'decimal.js';

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];

const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o ? `${TENS[t]} ${ONES[o]}` : TENS[t];
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h && rem) return `${ONES[h]} Hundred ${twoDigits(rem)}`;
  if (h) return `${ONES[h]} Hundred`;
  return twoDigits(rem);
}

function integerToIndianWords(num: number): string {
  if (num === 0) return 'Zero';

  const parts: string[] = [];
  const crores = Math.floor(num / 10000000);
  const lakhs = Math.floor((num % 10000000) / 100000);
  const thousands = Math.floor((num % 100000) / 1000);
  const hundreds = num % 1000;

  if (crores > 0) parts.push(`${integerToIndianWords(crores)} Crore`);
  if (lakhs > 0) parts.push(`${twoDigits(lakhs)} Lakh`);
  if (thousands > 0) parts.push(`${twoDigits(thousands)} Thousand`);
  if (hundreds > 0) parts.push(threeDigits(hundreds));

  return parts.join(' ').trim();
}

export function amountInWordsINR(amount: number | string): string {
  const dec = new Decimal(amount || 0).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  if (dec.isNegative()) {
    return `Minus ${amountInWordsINR(dec.abs().toFixed(2))}`;
  }
  const fixed = dec.toFixed(2);
  const [rupeeStr, paiseStr] = fixed.split('.');
  const rupees = parseInt(rupeeStr, 10);
  const paise = parseInt(paiseStr, 10);

  const rupeeWords = `Rupees ${integerToIndianWords(rupees)}`;
  if (paise > 0) {
    return `${rupeeWords} and ${twoDigits(paise)} Paise Only`;
  }
  return `${rupeeWords} Only`;
}
