import { BOMRow } from '@/types';
import { fmt } from './format';

interface PrintBOMOptions {
  billNo: string;
  productName: string;
  bsDateStr: string;
  rows: BOMRow[];
  subtotal: number;
  vatIncluded: number;
  vatAmt: number;
  margin: number;
  grandTotal: number;
}

export function printBOMWindow(opts: PrintBOMOptions) {
  const { billNo, productName, bsDateStr, rows, subtotal, vatIncluded, vatAmt, margin, grandTotal } = opts;
  const marginColor = margin >= 0 ? '#16a34a' : '#ef4444';

  const rowsHTML = rows.map((r, i) => `
    <tr>
      <td class="c">${i + 1}</td>
      <td class="c" style="color:#2563eb;font-weight:700;">${r.folio || '—'}</td>
      <td>${r.particular}${r.hsCode ? `<div style="font-size:6.5pt;color:#7c3aed;font-weight:600;margin-top:2px;">HS: ${r.hsCode}</div>` : ''}</td>
      <td class="c">${r.unit || '—'}</td>
      <td class="c">${r.qty}</td>
      <td class="r">Rs. ${(parseFloat(r.rate)||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
      <td class="r b">${fmt((parseFloat(r.qty)||0)*(parseFloat(r.rate)||0))}</td>
    </tr>`).join('');

  const html = `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8"/>
  <title>BOM — ${productName}</title>
  <style>
    @page { size: A5 portrait; margin: 12mm 14mm 12mm 14mm; }
    *  { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:'Segoe UI',Arial,sans-serif; font-size:8.5pt; color:#1e293b; background:#fff; }
    .ph { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #2563eb; padding-bottom:7px; margin-bottom:9px; }
    .ph-left .title { font-size:12pt; font-weight:800; color:#2563eb; }
    .ph-left .sub   { font-size:7pt; color:#64748b; margin-top:2px; }
    .ph-left .prod  { font-size:8.5pt; font-weight:700; color:#1e293b; margin-top:4px; }
    .ph-right { text-align:right; font-size:7pt; color:#64748b; line-height:1.8; }
    .ph-right strong { color:#1e293b; }
    table { width:100%; border-collapse:collapse; margin-bottom:9px; }
    thead th { background:#1e40af; color:#fff; font-size:7pt; font-weight:700; text-transform:uppercase; letter-spacing:.04em; padding:5px 7px; text-align:left; }
    thead th.c { text-align:center; } thead th.r { text-align:right; }
    tbody tr:nth-child(even) { background:#f1f5f9; }
    tbody tr { border-bottom:1px solid #e2e8f0; }
    td { padding:4px 7px; font-size:8pt; vertical-align:middle; }
    td.c { text-align:center; color:#64748b; } td.r { text-align:right; } td.b { font-weight:700; }
    .sbox { border:1px solid #e2e8f0; border-radius:6px; overflow:hidden; }
    .stitle { background:#f8fafc; border-bottom:1px solid #e2e8f0; padding:5px 10px; font-size:7pt; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:.05em; }
    .sgrid { display:grid; grid-template-columns:1fr 1fr; }
    .sr { display:flex; justify-content:space-between; align-items:center; padding:5px 10px; border-bottom:1px solid #f1f5f9; gap:8px; }
    .sr.full { grid-column:1/-1; } .sr.shade { background:#f8fafc; }
    .sl { font-size:7.5pt; color:#64748b; } .sl small { font-size:6.5pt; color:#94a3b8; }
    .sv { font-size:8pt; font-weight:700; color:#1e293b; } .sv.blue { color:#2563eb; }
    .grand { grid-column:1/-1; background:linear-gradient(135deg,#1d4ed8,#2563eb); display:flex; justify-content:space-between; align-items:center; padding:7px 12px; }
    .grand .sl { color:#bfdbfe; font-size:7.5pt; font-weight:600; } .grand .sv { color:#fff; font-size:11pt; font-weight:800; }
    .foot { margin-top:8px; text-align:center; font-size:6.5pt; color:#94a3b8; border-top:1px solid #e2e8f0; padding-top:5px; }
  </style></head><body>
  <div class="ph">
    <div class="ph-left">
      <div class="title">MAYJU BOUTIQUE PVT. LTD.</div>
      <div class="sub">Bill of Materials — Fabric Cost Calculation</div>
      <div class="prod">Product: ${productName}</div>
    </div>
    <div class="ph-right">
      ${billNo ? `<div>Bill No.: <strong>${billNo}</strong></div>` : ''}
      <div>Date: <strong>${bsDateStr}</strong></div>
      <div>Items: <strong>${rows.length}</strong></div>
    </div>
  </div>
  <table>
    <thead><tr>
      <th class="c" style="width:22px;">#</th>
      <th style="width:50px;">Folio</th>
      <th>Particular</th>
      <th class="c" style="width:32px;">Unit</th>
      <th class="c" style="width:36px;">Qty</th>
      <th class="r" style="width:55px;">Rate</th>
      <th class="r" style="width:62px;">Total (Rs.)</th>
    </tr></thead>
    <tbody>${rowsHTML}</tbody>
  </table>
  <div class="sbox">
    <div class="stitle">Cost Summary</div>
    <div class="sgrid">
      <div class="sr shade"><span class="sl">Manufacture Cost</span><span class="sv blue">${fmt(subtotal)}</span></div>
      <div class="sr"><span class="sl">MRP</span><span class="sv">${fmt(grandTotal)}</span></div>
      <div class="sr shade"><span class="sl">VAT Incl. Price <small>(÷1.13)</small></span><span class="sv">${fmt(vatIncluded)}</span></div>
      <div class="sr"><span class="sl">VAT Amount (13%)</span><span class="sv">${fmt(vatAmt)}</span></div>
      <div class="sr full shade"><span class="sl">Margin <small>(VAT Incl. − Subtotal)</small></span><span class="sv" style="color:${marginColor};">${fmt(margin)}</span></div>
      <div class="grand"><span class="sl">MRP</span><span class="sv">${fmt(grandTotal)}</span></div>
    </div>
  </div>
  <div class="foot">MAYJU BOUTIQUE PVT. LTD. — For internal use only.</div>
</body></html>`;

  const win = window.open('', '_blank', 'width=700,height=900');
  if (!win) return;
  win.document.write(html); win.document.close(); win.focus();
  setTimeout(() => win.print(), 400);
}

interface PrintInvoiceOptions {
  billNo: string;
  productName: string;
  bsDateStr: string;
  rows: BOMRow[];
  prodQty: number;
  finalPrice: number;
  subtotal: number;
  margin: number;
  vatAmt: number;
  totalCost: number;
  totalMargin: number;
  totalVat: number;
  totalInvoice: number;
}

export function printInvoiceWindow(opts: PrintInvoiceOptions) {
  const { billNo, productName, bsDateStr, rows, prodQty, finalPrice,
          subtotal, margin, vatAmt, totalCost, totalMargin, totalVat, totalInvoice } = opts;
  const marginColor = margin >= 0 ? '#16a34a' : '#ef4444';

  const rowsHTML = rows.map((r, i) => {
    const unitQty  = parseFloat(r.qty)  || 0;
    const rate     = parseFloat(r.rate) || 0;
    const totalQty = unitQty * prodQty;
    const totalAmt = unitQty * rate * prodQty;
    return `
    <tr>
      <td class="c">${i + 1}</td>
      <td class="c" style="color:#2563eb;font-weight:700;">${r.folio || '—'}</td>
      <td>${r.particular}${r.hsCode ? `<div style="font-size:6.5pt;color:#7c3aed;font-weight:600;margin-top:1px;">HS: ${r.hsCode}</div>` : ''}</td>
      <td class="c">${r.unit || '—'}</td>
      <td class="c">${unitQty}</td>
      <td class="c b">${totalQty}</td>
      <td class="r">Rs. ${rate.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
      <td class="r b">Rs. ${totalAmt.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
    </tr>`;
  }).join('');

  const html = `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8"/>
  <title>Production Invoice — ${productName}</title>
  <style>
    @page { size: A5 portrait; margin: 10mm 13mm 12mm 13mm; }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:'Segoe UI',Arial,sans-serif; font-size:8pt; color:#1e293b; background:#fff; }
    .ph { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid #7c3aed; padding-bottom:7px; margin-bottom:8px; }
    .ph-left .badge { display:inline-block; background:#7c3aed; color:#fff; font-size:6.5pt; font-weight:800; padding:2px 7px; border-radius:4px; letter-spacing:.05em; margin-bottom:4px; }
    .ph-left .title { font-size:11.5pt; font-weight:800; color:#6d28d9; }
    .ph-left .sub   { font-size:7pt; color:#64748b; margin-top:1px; }
    .ph-left .prod  { font-size:8pt; font-weight:700; color:#1e293b; margin-top:4px; }
    .ph-right { text-align:right; font-size:7pt; color:#64748b; line-height:1.9; }
    .ph-right strong { color:#1e293b; }
    .qty-badge { display:inline-block; background:#f5f3ff; color:#6d28d9; border:1px solid #ddd6fe; border-radius:4px; padding:1px 6px; font-weight:700; font-size:7.5pt; }
    table { width:100%; border-collapse:collapse; margin-bottom:8px; }
    thead th { background:#6d28d9; color:#fff; font-size:6.5pt; font-weight:700; text-transform:uppercase; letter-spacing:.04em; padding:4px 6px; text-align:left; }
    thead th.c { text-align:center; } thead th.r { text-align:right; }
    tbody tr:nth-child(even) { background:#f5f3ff; }
    tbody tr { border-bottom:1px solid #e9d5ff; }
    td { padding:4px 6px; font-size:7.5pt; vertical-align:middle; }
    td.c { text-align:center; color:#64748b; } td.r { text-align:right; } td.b { font-weight:700; color:#1e293b; }
    .sbox { border:1px solid #e9d5ff; border-radius:6px; overflow:hidden; }
    .stitle { background:#f5f3ff; border-bottom:1px solid #e9d5ff; padding:5px 10px; font-size:7pt; font-weight:700; color:#6d28d9; text-transform:uppercase; letter-spacing:.05em; }
    .col-head { font-size:6.5pt; color:#7c3aed; font-weight:700; text-transform:uppercase; letter-spacing:.04em; padding:4px 10px; background:#f5f3ff; border-bottom:1px solid #e9d5ff; display:grid; grid-template-columns:1fr 1fr 1fr; }
    .sgrid { display:grid; grid-template-columns:1fr 1fr 1fr; }
    .sr { padding:5px 10px; border-bottom:1px solid #f5f3ff; }
    .sr.full { grid-column:1/-1; display:flex; justify-content:space-between; } .sr.shade { background:#f8fafc; }
    .sl { font-size:7pt; color:#64748b; margin-bottom:1px; } .sv { font-size:8pt; font-weight:700; color:#1e293b; } .sv.blue { color:#2563eb; } .sv.pur { color:#6d28d9; }
    .grand { grid-column:1/-1; background:linear-gradient(135deg,#5b21b6,#7c3aed); display:grid; grid-template-columns:1fr 1fr 1fr; padding:8px 12px; }
    .grand .sl { color:#e9d5ff; font-size:6.5pt; } .grand .sv { color:#fff; font-size:9pt; font-weight:800; } .grand .sv.dim { color:#ddd6fe; font-size:7.5pt; font-weight:600; }
    .foot { margin-top:7px; text-align:center; font-size:6pt; color:#94a3b8; border-top:1px solid #e9d5ff; padding-top:5px; }
  </style></head><body>
  <div class="ph">
    <div class="ph-left">
      <div class="badge">PRODUCTION INVOICE</div>
      <div class="title">MAYJU BOUTIQUE PVT. LTD.</div>
      <div class="sub">Bill of Materials — Fabric Cost Calculation</div>
      <div class="prod">Product: ${productName}</div>
    </div>
    <div class="ph-right">
      <div>Bill No.: <strong>${billNo}</strong></div>
      <div>Date: <strong>${bsDateStr}</strong></div>
      <div>Production Qty: <span class="qty-badge">${prodQty} pcs</span></div>
    </div>
  </div>
  <table>
    <thead><tr>
      <th class="c" style="width:20px;">#</th>
      <th style="width:46px;">Folio</th>
      <th>Particular</th>
      <th class="c" style="width:28px;">Unit</th>
      <th class="c" style="width:32px;">Unit Qty</th>
      <th class="c" style="width:38px;">Total Qty</th>
      <th class="r" style="width:48px;">Rate</th>
      <th class="r" style="width:60px;">Total Amount</th>
    </tr></thead>
    <tbody>${rowsHTML}</tbody>
  </table>
  <div class="sbox">
    <div class="stitle">Cost Summary</div>
    <div class="col-head">
      <span>Description</span>
      <span style="text-align:right;">Per Unit (1 pc)</span>
      <span style="text-align:right;">Total (${prodQty} pcs)</span>
    </div>
    <div class="sgrid">
      <div class="sr shade"><div class="sl">Manufacture Cost</div><div class="sv blue">${fmt(subtotal)}</div></div>
      <div class="sr shade" style="text-align:right;"><div class="sl">&nbsp;</div><div class="sv blue">${fmt(subtotal)}</div></div>
      <div class="sr shade" style="text-align:right;"><div class="sl">&nbsp;</div><div class="sv blue">${fmt(totalCost)}</div></div>
      <div class="sr"><div class="sl">Margin</div><div class="sv" style="color:${marginColor};">${fmt(margin)}</div></div>
      <div class="sr" style="text-align:right;"><div class="sl">&nbsp;</div><div class="sv" style="color:${marginColor};">${fmt(margin)}</div></div>
      <div class="sr" style="text-align:right;"><div class="sl">&nbsp;</div><div class="sv" style="color:${marginColor};">${fmt(totalMargin)}</div></div>
      <div class="sr shade"><div class="sl">VAT (13%)</div><div class="sv">${fmt(vatAmt)}</div></div>
      <div class="sr shade" style="text-align:right;"><div class="sl">&nbsp;</div><div class="sv">${fmt(vatAmt)}</div></div>
      <div class="sr shade" style="text-align:right;"><div class="sl">&nbsp;</div><div class="sv">${fmt(totalVat)}</div></div>
      <div class="grand">
        <div><div class="sl">MRP</div><div class="sv">${fmt(finalPrice)}</div></div>
        <div style="text-align:right;"><div class="sl">Per Unit</div><div class="sv dim">${fmt(finalPrice)}</div></div>
        <div style="text-align:right;"><div class="sl">Invoice Total (${prodQty} pcs)</div><div class="sv">${fmt(totalInvoice)}</div></div>
      </div>
    </div>
  </div>
  <div class="foot">Production Invoice — MAYJU BOUTIQUE PVT. LTD. — For internal use only.</div>
</body></html>`;

  const win = window.open('', '_blank', 'width=700,height=900');
  if (!win) return;
  win.document.write(html); win.document.close(); win.focus();
  setTimeout(() => win.print(), 400);
}

export function printShortInvoiceWindow(opts: {
  billNo: string; productName: string; bsDateStr: string;
  rows: BOMRow[]; prodQty: number; finalPrice: number;
  subtotal: number; totalCost: number;
}) {
  const { billNo, productName, bsDateStr, rows, prodQty, finalPrice, subtotal, totalCost } = opts;
  const mrpStr = 'Rs. ' + finalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const rowsHTML = rows.map((r, i) => {
    const unitQty  = parseFloat(r.qty)  || 0;
    const rate     = parseFloat(r.rate) || 0;
    const totalQty = unitQty * prodQty;
    const totalAmt = unitQty * rate * prodQty;
    return `
    <tr>
      <td class="c">${i + 1}</td>
      <td class="c" style="color:#0f766e;font-weight:700;">${r.folio || '—'}</td>
      <td>${r.particular}${r.hsCode ? `<div style="font-size:6.5pt;color:#0f766e;font-weight:600;margin-top:1px;">HS: ${r.hsCode}</div>` : ''}</td>
      <td class="c">${r.unit || '—'}</td>
      <td class="c">${unitQty}</td>
      <td class="c b">${totalQty}</td>
      <td class="r">Rs. ${rate.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
      <td class="r b">Rs. ${totalAmt.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
    </tr>`;
  }).join('');

  const html = `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8"/>
  <title>Short Invoice — ${productName}</title>
  <style>
    @page { size: A5 portrait; margin: 10mm 13mm 12mm 13mm; }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:'Segoe UI',Arial,sans-serif; font-size:8pt; color:#1e293b; background:#fff; }
    .ph { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid #0f766e; padding-bottom:7px; margin-bottom:8px; }
    .ph-left .badge { display:inline-block; background:#0f766e; color:#fff; font-size:6.5pt; font-weight:800; padding:2px 7px; border-radius:4px; letter-spacing:.05em; margin-bottom:4px; }
    .ph-left .title { font-size:11.5pt; font-weight:800; color:#0f766e; }
    .ph-left .sub   { font-size:7pt; color:#64748b; margin-top:1px; }
    .ph-left .prod  { font-size:8pt; font-weight:700; color:#1e293b; margin-top:4px; }
    .ph-right { text-align:right; font-size:7pt; color:#64748b; line-height:1.9; }
    .ph-right strong { color:#1e293b; }
    .qty-badge { display:inline-block; background:#f0fdf4; color:#0f766e; border:1px solid #bbf7d0; border-radius:4px; padding:1px 6px; font-weight:700; font-size:7.5pt; }
    table { width:100%; border-collapse:collapse; margin-bottom:8px; }
    thead th { background:#0f766e; color:#fff; font-size:6.5pt; font-weight:700; text-transform:uppercase; letter-spacing:.04em; padding:4px 6px; text-align:left; }
    thead th.c { text-align:center; } thead th.r { text-align:right; }
    tbody tr:nth-child(even) { background:#f0fdf4; }
    tbody tr { border-bottom:1px solid #d1fae5; }
    td { padding:4px 6px; font-size:7.5pt; vertical-align:middle; }
    td.c { text-align:center; color:#64748b; } td.r { text-align:right; } td.b { font-weight:700; color:#1e293b; }
    .sbox { border:1px solid #d1fae5; border-radius:6px; overflow:hidden; }
    .stitle { background:#f0fdf4; border-bottom:1px solid #d1fae5; padding:5px 10px; font-size:7pt; font-weight:700; color:#0f766e; text-transform:uppercase; letter-spacing:.05em; }
    .srow { display:flex; justify-content:space-between; align-items:center; padding:6px 12px; border-bottom:1px solid #f0fdf4; }
    .srow.shade { background:#f8fafc; }
    .sl { font-size:7.5pt; color:#64748b; } .sv { font-size:8pt; font-weight:700; color:#1e293b; } .sv.teal { color:#0f766e; }
    .grand { display:flex; justify-content:space-between; align-items:center; background:linear-gradient(135deg,#0d6b61,#0f766e); padding:9px 14px; }
    .grand .sl { color:#99f6e4; font-size:7pt; font-weight:600; } .grand .sv { color:#fff; font-size:10pt; font-weight:800; }
    .foot { margin-top:7px; text-align:center; font-size:6pt; color:#94a3b8; border-top:1px solid #d1fae5; padding-top:5px; }
  </style></head><body>
  <div class="ph">
    <div class="ph-left">
      <div class="badge">SHORT INVOICE</div>
      <div class="title">MAYJU BOUTIQUE PVT. LTD.</div>
      <div class="sub">Bill of Materials — Fabric Cost Calculation</div>
      <div class="prod">Product: ${productName}</div>
    </div>
    <div class="ph-right">
      <div>Bill No.: <strong>${billNo}</strong></div>
      <div>Date: <strong>${bsDateStr}</strong></div>
      <div style="margin-top:5px; font-size:7.5pt; display:flex; align-items:center; gap:5px;">MRP Per Pcs: <span style="display:inline-block; background:#f0fdf4; color:#0f766e; border:1.5px solid #0f766e; border-radius:5px; padding:2px 9px; font-weight:800; font-size:9pt;">${mrpStr}</span></div>
    </div>
  </div>
  <table>
    <thead><tr>
      <th class="c" style="width:20px;">#</th>
      <th style="width:46px;">Folio</th>
      <th>Particular</th>
      <th class="c" style="width:28px;">Unit</th>
      <th class="c" style="width:32px;">Unit Qty</th>
      <th class="c" style="width:38px;">Total Qty</th>
      <th class="r" style="width:48px;">Rate</th>
      <th class="r" style="width:60px;">Total Amount</th>
    </tr></thead>
    <tbody>${rowsHTML}</tbody>
  </table>
  <div class="sbox">
    <div class="stitle">Cost Summary</div>
    <div class="srow shade"><span class="sl">Manufacture Cost (per pc)</span><span class="sv teal">${fmt(subtotal)}</span></div>
    <div class="srow"><span class="sl">Production Quantity</span><span class="sv">${prodQty} pcs</span></div>
    <div class="grand">
      <span class="sl">Total Manufacture Cost (${prodQty} pcs)</span>
      <span class="sv">${fmt(totalCost)}</span>
    </div>
  </div>
  <div class="foot">Short Invoice — MAYJU BOUTIQUE PVT. LTD. — For internal use only.</div>
</body></html>`;

  const win = window.open('', '_blank', 'width=700,height=900');
  if (!win) return;
  win.document.write(html); win.document.close(); win.focus();
  setTimeout(() => win.print(), 400);
}
