import { BOMRow } from '@/types';

export function calcSubtotal(rows: BOMRow[]): number {
  return rows.reduce((sum, r) => sum + (parseFloat(r.qty) || 0) * (parseFloat(r.rate) || 0), 0);
}

export function calcSummary(rows: BOMRow[], finalPrice: number) {
  const subtotal   = calcSubtotal(rows);
  const vatIncluded = finalPrice / 1.13;
  const vatAmt      = finalPrice - vatIncluded;
  const margin      = vatIncluded - subtotal;
  return { subtotal, vatIncluded, vatAmt, margin, grandTotal: finalPrice };
}

export function calcProduction(rows: BOMRow[], finalPrice: number, qty: number) {
  const subtotal    = calcSubtotal(rows);
  const vatIncluded = finalPrice / 1.13;
  const vatAmt      = finalPrice - vatIncluded;
  const margin      = vatIncluded - subtotal;
  return {
    subtotal,
    margin,
    vatAmt,
    totalCost:    subtotal * qty,
    totalMargin:  margin   * qty,
    totalVat:     vatAmt   * qty,
    totalInvoice: finalPrice * qty,
  };
}

const ONES = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine',
  'Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
const TENS = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];

function numToWords(n: number): string {
  n = Math.round(n);
  if (n === 0) return 'Zero';
  if (n < 0) return 'Minus ' + numToWords(-n);
  let w = '';
  if (n >= 10000000) { w += numToWords(Math.floor(n/10000000)) + ' Crore '; n %= 10000000; }
  if (n >= 100000)   { w += numToWords(Math.floor(n/100000))   + ' Lakh ';  n %= 100000; }
  if (n >= 1000)     { w += numToWords(Math.floor(n/1000))     + ' Thousand '; n %= 1000; }
  if (n >= 100)      { w += numToWords(Math.floor(n/100))      + ' Hundred '; n %= 100; }
  if (n >= 20)       { w += TENS[Math.floor(n/10)] + ' '; n %= 10; }
  if (n > 0)         { w += ONES[n] + ' '; }
  return w.trim();
}

export function amountInWords(n: number): string {
  const whole = Math.floor(n);
  const paisa = Math.round((n - whole) * 100);
  let w = numToWords(whole);
  if (paisa > 0) w += ' and ' + numToWords(paisa) + ' Paisa';
  return w + ' Only';
}
