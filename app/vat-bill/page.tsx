'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { VATItem } from '@/types';
import { amountInWords } from '@/lib/calculations';
import { fmtBill } from '@/lib/format';
import Link from 'next/link';

let nextId = 1;

const DEFAULT: {
  invoiceNo: string; billDate: string; buyerName: string; buyerAddr: string; buyerVat: string;
  items: VATItem[]; discountPct: string; discountAmt: string; grandTotalInput: string; gtMode: boolean;
} = {
  invoiceNo: '', billDate: '', buyerName: '', buyerAddr: '', buyerVat: '',
  items: [], discountPct: '', discountAmt: '', grandTotalInput: '', gtMode: false,
};

function fmt(n: number) { return n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + '/-'; }

export default function VATBillPage() {
  const [state, setState] = useState(DEFAULT);
  const billRef = useRef<HTMLDivElement>(null);

  const update = (patch: Partial<typeof DEFAULT>) => setState(prev => ({ ...prev, ...patch }));

  const addItem = () => {
    const id = nextId++;
    setState(prev => ({ ...prev, items: [...prev.items, { id, hsCode: '', particulars: '', qty: 1, sellPrice: '' }] }));
    setTimeout(() => {
      const cards = document.querySelectorAll('.item-card');
      if (cards.length) cards[cards.length-1].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const removeItem = (id: number) => setState(prev => ({ ...prev, items: prev.items.filter(i => i.id !== id) }));

  const updateItem = (id: number, patch: Partial<VATItem>) =>
    setState(prev => ({ ...prev, items: prev.items.map(i => i.id === id ? { ...i, ...patch } : i) }));

  // Calculation helpers
  const getSubTotal = (items: VATItem[]) =>
    items.reduce((s, item) => s + item.qty * ((parseFloat(item.sellPrice)||0) / 1.13), 0);

  const calcAll = useCallback((st: typeof DEFAULT) => {
    const subTotal = getSubTotal(st.items);
    const discVatIncl = parseFloat(st.discountAmt) || 0;
    const discAmt     = discVatIncl / 1.13;
    const discPct     = subTotal > 0 ? (discAmt / subTotal) * 100 : 0;
    const taxable     = subTotal - discAmt;
    const vat13       = taxable * 0.13;
    const grandTotal  = taxable + vat13;
    return { subTotal, discAmt, discPct, taxable, vat13, grandTotal };
  }, []);

  const { subTotal, discAmt, discPct, taxable, vat13, grandTotal } = calcAll(state);

  // Grand-total driven: recalc SP from GT
  const recalcFromGT = useCallback((st: typeof DEFAULT) => {
    const gt = parseFloat(st.grandTotalInput) || 0;
    if (gt <= 0) return;
    const discVatIncl = parseFloat(st.discountAmt) || 0;
    const discPctN    = parseFloat(st.discountPct) || 0;
    let totalSellVatIncl: number;
    if (discVatIncl > 0) {
      totalSellVatIncl = gt + discVatIncl;
    } else if (discPctN > 0) {
      totalSellVatIncl = gt / (1 - discPctN / 100);
      const sub = totalSellVatIncl / 1.13;
      const dv = parseFloat((sub * discPctN / 100 * 1.13).toFixed(2));
      st = { ...st, discountAmt: dv > 0 ? String(dv) : '' };
    } else {
      totalSellVatIncl = gt;
    }
    const totalQty = st.items.reduce((s, i) => s + (i.qty || 1), 0);
    const pricePerUnit = totalQty > 0 ? totalSellVatIncl / totalQty : totalSellVatIncl;
    const newItems = st.items.map(i => ({ ...i, sellPrice: parseFloat(pricePerUnit.toFixed(2)).toString() }));
    setState({ ...st, items: newItems });
  }, []);

  const onGrandTotalChange = (val: string) => {
    const newState = { ...state, grandTotalInput: val, gtMode: true };
    const sp0 = parseFloat(state.items[0]?.sellPrice || '0') || 0;
    if (sp0 > 0) {
      // Condition 2: calc qty
      const gt = parseFloat(val) || 0;
      if (gt > 0 && sp0 > 0) {
        const discVatIncl = parseFloat(newState.discountAmt) || 0;
        const discPctN = parseFloat(newState.discountPct) || 0;
        let totalSell = gt;
        if (discVatIncl > 0) totalSell = gt + discVatIncl;
        else if (discPctN > 0) totalSell = gt / (1 - discPctN / 100);
        const rawQty = totalSell / sp0;
        const qty = parseFloat(rawQty.toFixed(2));
        setState({ ...newState, items: newState.items.map((item, i) => i === 0 ? { ...item, qty } : item) });
        return;
      }
    }
    recalcFromGT(newState);
  };

  const onDiscPctChange = (val: string) => {
    if (state.gtMode) { recalcFromGT({ ...state, discountPct: val }); return; }
    const pct = parseFloat(val) || 0;
    const discPreVat = subTotal * (pct / 100);
    const discVatIncl = discPreVat * 1.13;
    update({ discountPct: val, discountAmt: discVatIncl > 0 ? parseFloat(discVatIncl.toFixed(2)).toString() : '' });
  };

  const onDiscAmtChange = (val: string) => {
    const vatInclAmt = parseFloat(val) || 0;
    const discPreVat = vatInclAmt / 1.13;
    const pct = subTotal > 0 ? (discPreVat / subTotal) * 100 : 0;
    const newState = { ...state, discountAmt: val, discountPct: pct > 0 ? parseFloat(pct.toFixed(2)).toString() : '' };
    if (state.gtMode) { recalcFromGT(newState); return; }
    setState(newState);
  };

  const onSellPriceChange = (id: number, val: string) => {
    const price = parseFloat(val) || 0;
    const gt = parseFloat(state.grandTotalInput) || 0;
    if (gt > 0 && price > 0) {
      // Condition 2: calc qty
      const discVatIncl = parseFloat(state.discountAmt) || 0;
      const discPctN = parseFloat(state.discountPct) || 0;
      let totalSell = gt;
      if (discVatIncl > 0) totalSell = gt + discVatIncl;
      else if (discPctN > 0) totalSell = gt / (1 - discPctN / 100);
      const rawQty = totalSell / price;
      const qty = parseFloat(rawQty.toFixed(2));
      setState(prev => ({
        ...prev, gtMode: true,
        items: prev.items.map(i => i.id === id ? { ...i, sellPrice: val, qty } : i)
      }));
    } else {
      setState(prev => ({
        ...prev, gtMode: false, grandTotalInput: '',
        items: prev.items.map(i => i.id === id ? { ...i, sellPrice: val } : i)
      }));
    }
  };

  // Sync grand total input when driven by selling price
  useEffect(() => {
    if (!state.gtMode && grandTotal > 0) {
      // don't overwrite if user is typing in GT
    }
  }, [state.gtMode, grandTotal]);

  // Scale bill preview
  const scaleWrapRef = useRef<HTMLDivElement>(null);
  const scalerRef = useRef<HTMLDivElement>(null);

  const scaleBill = useCallback(() => {
    if (!scaleWrapRef.current || !scalerRef.current) return;
    const wrapW = scaleWrapRef.current.clientWidth;
    const scale = Math.min(1, wrapW / 620);
    scalerRef.current.style.width = '620px';
    scalerRef.current.style.transform = `scale(${scale})`;
    scalerRef.current.style.transformOrigin = 'top left';
    const billEl = scalerRef.current.firstElementChild as HTMLElement;
    if (billEl) scaleWrapRef.current.style.height = Math.ceil(billEl.offsetHeight * scale) + 'px';
  }, []);

  useEffect(() => {
    scaleBill();
    window.addEventListener('resize', scaleBill);
    return () => window.removeEventListener('resize', scaleBill);
  }, [scaleBill, state]);

  // Init with one item
  useEffect(() => { addItem(); }, []);

  const resetForm = () => {
    if (!confirm('Reset all fields?')) return;
    nextId = 1;
    setState(DEFAULT);
    setTimeout(() => addItem(), 50);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const vatDigits = state.buyerVat.replace(/\D/g,'').padEnd(9,' ').split('');

  const displayGrandTotal = state.gtMode ? (parseFloat(state.grandTotalInput)||0) : grandTotal;

  return (
    <div className="min-h-screen bg-[#f2f4f7] pb-[90px] sm:pb-0 font-sans">
      {/* Top Bar */}
      <div className="bg-[#1a1a2e] text-white px-4 py-3.5 text-center sticky top-0 z-[100] shadow-[0_2px_8px_rgba(0,0,0,.3)] flex items-center justify-center relative print:hidden">
        <Link href="/" className="absolute left-3 bg-white/15 text-white text-[12px] font-semibold px-2.5 py-1.5 rounded-lg hover:bg-white/28 transition-colors no-underline">← BOM</Link>
        <div>
          <h1 className="text-[15px] font-bold tracking-[.3px]">Mayju Boutique Pvt. Ltd.</h1>
          <p className="text-[11px] text-[#aab] mt-0.5">VAT Bill Creator · Kalanki-14, Kathmandu</p>
        </div>
      </div>

      {/* Quick Entry */}
      <div className="bg-white mx-3 mt-3 rounded-xl shadow-sm overflow-hidden border-2 border-[#5c6bc0] print:hidden">
        <div className="bg-[#5c6bc0] text-white px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-[.5px]">⚡ Quick Entry — Grand Total (VAT Incl.)</div>
        <div className="px-3.5 py-3">
          <input type="number" inputMode="decimal" placeholder="e.g. 4000" min={0} step={0.01}
            className="w-full border-[1.5px] border-[#5c6bc0] rounded-lg px-3 py-3 text-[20px] font-bold text-[#1a1a2e] outline-none focus:shadow-[0_0_0_3px_rgba(92,107,192,.12)]"
            value={state.grandTotalInput} onChange={e => onGrandTotalChange(e.target.value)} />
        </div>
      </div>

      {/* Items */}
      <div className="bg-white mx-3 mt-2.5 rounded-xl shadow-sm overflow-hidden print:hidden">
        <div className="bg-[#f8f9fa] border-b border-[#eee] px-3.5 py-2.5 text-[12px] font-bold text-[#555] uppercase tracking-[.5px]">Items</div>
        <div className="px-3.5 py-3 pb-3.5">
          {state.items.map((item, i) => {
            const sp = parseFloat(item.sellPrice) || 0;
            const lineAmt = item.qty * (sp / 1.13);
            return (
              <div key={item.id} className="item-card border-[1.5px] border-[#e8eaf0] rounded-xl mb-2.5 overflow-hidden">
                <div className="bg-[#f0f2ff] px-3 py-2 flex justify-between items-center text-[13px] font-bold text-[#3a3f7a]">
                  <span>Item {i+1}</span>
                  <button onClick={() => removeItem(item.id)} className="bg-[#fee2e2] text-[#c00] border-0 rounded-lg px-2.5 py-1 text-[12px] font-bold cursor-pointer">✕ Remove</button>
                </div>
                <div className="px-3 py-2.5 grid grid-cols-2 gap-2">
                  <div className="col-span-2">
                    <label className="text-[11px] font-bold text-[#666] uppercase tracking-[.4px] block mb-1">Description / Particulars</label>
                    <input type="text" placeholder="e.g. Kurtha Set" autoComplete="off"
                      className="w-full border-[1.5px] border-[#dde] rounded-lg px-3 h-11 text-[16px] outline-none focus:border-[#5c6bc0] focus:shadow-[0_0_0_3px_rgba(92,107,192,.12)]"
                      value={item.particulars} onChange={e => updateItem(item.id, { particulars: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#666] uppercase tracking-[.4px] block mb-1">HS Code</label>
                    <input type="text" placeholder="62041900" inputMode="numeric"
                      className="w-full border-[1.5px] border-[#dde] rounded-lg px-3 h-11 text-[16px] outline-none focus:border-[#5c6bc0] focus:shadow-[0_0_0_3px_rgba(92,107,192,.12)]"
                      value={item.hsCode} onChange={e => updateItem(item.id, { hsCode: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#666] uppercase tracking-[.4px] block mb-1">Qty</label>
                    <input type="number" min={1} inputMode="numeric" style={{textAlign:'center'}}
                      className="w-full border-[1.5px] border-[#dde] rounded-lg px-3 h-11 text-[16px] outline-none focus:border-[#5c6bc0] focus:shadow-[0_0_0_3px_rgba(92,107,192,.12)]"
                      value={item.qty} onChange={e => {
                        const newQty = parseFloat(e.target.value) || 1;
                        const gt = parseFloat(state.grandTotalInput) || 0;
                        if (gt > 0) {
                          updateItem(item.id, { qty: newQty });
                          setTimeout(() => recalcFromGT({ ...state, items: state.items.map(it => it.id === item.id ? {...it, qty: newQty} : it) }), 0);
                        } else {
                          updateItem(item.id, { qty: newQty });
                        }
                      }} />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[11px] font-bold text-[#666] uppercase tracking-[.4px] block mb-1">Selling Price — VAT Included (Rs.)</label>
                    <input type="number" min={0} inputMode="decimal" placeholder="e.g. 5000"
                      className="w-full border-[1.5px] border-[#dde] rounded-lg px-3 h-11 text-[16px] outline-none focus:border-[#5c6bc0] focus:shadow-[0_0_0_3px_rgba(92,107,192,.12)]"
                      value={item.sellPrice} onChange={e => onSellPriceChange(item.id, e.target.value)} />
                  </div>
                  <div className="col-span-2 bg-[#f8f9fa] rounded-lg px-2.5 py-2 flex justify-between items-center text-[13px]">
                    <span>Line Total (pre-VAT)</span>
                    <span className="font-bold text-[#1a6] text-[14px]">{lineAmt > 0 ? 'Rs. ' + fmt(lineAmt) : '—'}</span>
                  </div>
                </div>
              </div>
            );
          })}
          <button onClick={addItem} className="w-full mt-1 bg-[#e8f5e9] text-[#2a7a3a] border-[1.5px] border-dashed border-[#7cb87f] rounded-lg py-3 text-[14px] font-bold cursor-pointer hover:bg-[#d0ead0] transition-colors">
            ＋ Add Item
          </button>
        </div>
      </div>

      {/* Discount */}
      <div className="bg-white mx-3 mt-2.5 rounded-xl shadow-sm overflow-hidden print:hidden">
        <div className="bg-[#f8f9fa] border-b border-[#eee] px-3.5 py-2.5 text-[12px] font-bold text-[#555] uppercase tracking-[.5px]">Discount</div>
        <div className="px-3.5 py-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 flex-1">
              <label className="text-[13px] font-bold whitespace-nowrap text-[#333] flex-shrink-0">%</label>
              <input type="number" min={0} max={100} step={0.01} inputMode="decimal" placeholder="0"
                className="h-11 flex-1 text-[16px] border-[1.5px] border-[#dde] rounded-lg px-2.5 outline-none focus:border-[#5c6bc0] focus:shadow-[0_0_0_3px_rgba(92,107,192,.12)] min-w-0"
                value={state.discountPct} onChange={e => onDiscPctChange(e.target.value)} />
              <span className="text-[14px] font-bold text-[#333] flex-shrink-0">%</span>
            </div>
            <div className="text-[11px] text-[#aaa] font-semibold flex-shrink-0 px-0.5">— OR —</div>
            <div className="flex items-center gap-1.5 flex-1">
              <label className="text-[13px] font-bold whitespace-nowrap text-[#333] flex-shrink-0">Rs.</label>
              <input type="number" min={0} step={0.01} inputMode="decimal" placeholder="0"
                className="h-11 flex-1 text-[16px] border-[1.5px] border-[#dde] rounded-lg px-2.5 outline-none focus:border-[#5c6bc0] focus:shadow-[0_0_0_3px_rgba(92,107,192,.12)] min-w-0"
                value={state.discountAmt} onChange={e => onDiscAmtChange(e.target.value)} />
              <span className="text-[14px] font-bold text-[#333] flex-shrink-0">Rs. <span className="text-[11px] font-normal text-[#888]">(VAT incl.)</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Summary */}
      <div className="bg-[#1a1a2e] text-white mx-3 mt-3 rounded-xl px-4 py-3.5 print:hidden">
        {[
          { label: 'Sub Total (pre-VAT)', val: subTotal > 0 ? 'Rs. '+fmt(subTotal) : '—' },
          { label: discAmt > 0 ? `Discount (${parseFloat(discPct.toFixed(2))}%)` : 'Discount', val: discAmt > 0 ? '– Rs. '+fmt(discAmt) : '—' },
          { label: 'Taxable Value', val: taxable > 0 ? 'Rs. '+fmt(taxable) : '—' },
          { label: '13% VAT', val: vat13 > 0 ? 'Rs. '+fmt(vat13) : '—' },
        ].map(({ label, val }) => (
          <div key={label} className="flex justify-between py-[5px] border-b border-white/8 text-[13px]">
            <span className="text-[#aab]">{label}</span><span className="font-semibold">{val}</span>
          </div>
        ))}
        <div className="flex justify-between pt-2.5 text-[18px] font-black">
          <span>Grand Total</span>
          <span className="text-[#7ef7a0]">{grandTotal > 0 ? 'Rs. '+fmt(grandTotal) : '—'}</span>
        </div>
        <div className="text-[11px] text-[#99b] mt-2 border-t border-white/8 pt-2 italic">
          {grandTotal > 0 ? amountInWords(grandTotal) : '—'}
        </div>
      </div>

      {/* Bill Preview */}
      <div className="mx-3 mt-4 mb-4 text-[11px] font-bold text-[#888] uppercase tracking-[.5px] print:hidden">Bill Preview</div>
      <div ref={scaleWrapRef} className="mx-3 mb-4 overflow-hidden rounded-lg shadow-[0_2px_12px_rgba(0,0,0,.12)]" style={{height:'auto'}}>
        <div ref={scalerRef} style={{width:'620px',transformOrigin:'top left'}}>
          <div ref={billRef} style={{width:'620px',background:'#fef08a',padding:'18px 22px 14px',fontFamily:'Arial,sans-serif'}}>
            {/* Bill Header */}
            <div style={{textAlign:'center',marginBottom:'8px'}}>
              <h1 style={{fontSize:'20px',fontWeight:900,textTransform:'uppercase',letterSpacing:'.5px'}}>Mayju Boutique Pvt. Ltd.</h1>
              <p style={{fontSize:'11px'}}>Kalanki-14, Kathmandu &nbsp;|&nbsp; Contact No: 9801012333</p>
            </div>
            {/* Meta */}
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',margin:'8px 0 5px',fontSize:'11px'}}>
              <div style={{display:'flex',gap:'3px',alignItems:'center',fontSize:'11px'}}>
                VAT No.&nbsp;
                {['6','1','9','7','3','1','3','0','0'].map((d,i) => (
                  <span key={i} style={{border:'1px solid #333',display:'inline-block',width:'16px',height:'18px',textAlign:'center',lineHeight:'18px',fontWeight:700,fontSize:'12px'}}>{d}</span>
                ))}
              </div>
              <div style={{fontWeight:700,fontSize:'13px',textDecoration:'underline'}}>INVOICE</div>
              <div style={{fontSize:'11px'}}>Date: <strong>{state.billDate || '___________'}</strong></div>
            </div>
            {/* Buyer Info */}
            <div style={{fontSize:'11px',margin:'5px 0'}}>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <tbody>
                  <tr>
                    <td style={{whiteSpace:'nowrap',padding:'2px 4px 2px 0'}}>{"Buyer's Name:"}</td>
                    <td style={{padding:'2px 4px',borderBottom:'1px dotted #444',width:'99%'}}>{state.buyerName || ' '}</td>
                    <td></td><td></td>
                  </tr>
                  <tr>
                    <td style={{whiteSpace:'nowrap',padding:'2px 4px 2px 0'}}>Address:</td>
                    <td style={{padding:'2px 4px',borderBottom:'1px dotted #444'}}>{state.buyerAddr || ' '}</td>
                    <td style={{whiteSpace:'nowrap',padding:'2px 4px 2px 10px',textAlign:'right'}}>Invoice No:</td>
                    <td style={{color:'#c00',fontWeight:900,fontSize:'15px',whiteSpace:'nowrap',paddingLeft:'4px'}}>{state.invoiceNo || '_____'}</td>
                  </tr>
                  <tr>
                    <td style={{whiteSpace:'nowrap',padding:'2px 4px 2px 0'}}>{"Buyer's VAT No.:"}</td>
                    <td style={{padding:'2px 4px'}}>
                      {vatDigits.map((d, i) => (
                        <span key={i} style={{border:'1px solid #333',display:'inline-block',width:'16px',height:'18px',textAlign:'center',lineHeight:'18px',fontWeight:700,fontSize:'12px'}}>{d.trim()}</span>
                      ))}
                    </td>
                    <td style={{whiteSpace:'nowrap',padding:'2px 4px 2px 10px',textAlign:'right'}}>Mode of Payment:</td>
                    <td style={{fontSize:'10px',whiteSpace:'nowrap',paddingLeft:'4px'}}>Cash</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {/* Items Table */}
            <table style={{width:'100%',borderCollapse:'collapse',marginTop:'6px',fontSize:'11px'}}>
              <thead>
                <tr>
                  {[['S.N.','24px'],['H.S.Code','80px'],['Particulars',''],['Qty','36px'],['Rate','70px'],['Amount\nRs.','70px'],['Ps.','30px']].map(([h,w],i) => (
                    <th key={i} style={{border:'1px solid #333',padding:'4px 3px',textAlign:'center',fontSize:'10px',background:'#fde047',width:w||undefined}}>
                      {h.split('\n').map((line,j) => <span key={j}>{line}{j===0&&h.includes('\n')&&<br/>}</span>)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {state.items.map((item, i) => {
                  const sp   = parseFloat(item.sellPrice) || 0;
                  const rate = sp / 1.13;
                  const amt  = item.qty * rate;
                  const rsInt = Math.floor(amt);
                  const ps    = Math.round((amt - rsInt) * 100);
                  return (
                    <tr key={item.id}>
                      <td style={{border:'1px solid #333',padding:'6px 4px',textAlign:'center'}}>{i+1}</td>
                      <td style={{border:'1px solid #333',padding:'6px 4px',textAlign:'center'}}>{item.hsCode}</td>
                      <td style={{border:'1px solid #333',padding:'6px 4px'}}>{item.particulars}</td>
                      <td style={{border:'1px solid #333',padding:'6px 4px',textAlign:'center'}}>{item.qty}</td>
                      <td style={{border:'1px solid #333',padding:'6px 4px',textAlign:'right'}}>{rate > 0 ? rate.toFixed(2) : ''}</td>
                      <td style={{border:'1px solid #333',padding:'6px 4px',textAlign:'right'}}>{rsInt > 0 ? rsInt.toLocaleString('en-IN') : ''}</td>
                      <td style={{border:'1px solid #333',padding:'6px 4px',textAlign:'center',fontSize:'9px'}}>{amt > 0 ? (ps > 0 ? ps : '00') : ''}</td>
                    </tr>
                  );
                })}
                {/* Filler rows */}
                {Array.from({length: Math.max(0, 14 - state.items.length)}, (_, i) => (
                  <tr key={'filler-'+i}>
                    <td style={{border:'1px solid #333',padding:'6px 4px'}}>&nbsp;</td>
                    <td style={{border:'1px solid #333',padding:'6px 4px'}}></td>
                    <td style={{border:'1px solid #333',padding:'6px 4px'}}></td>
                    <td style={{border:'1px solid #333',padding:'6px 4px'}}></td>
                    <td style={{border:'1px solid #333',padding:'6px 4px'}}></td>
                    <td style={{border:'1px solid #333',padding:'6px 4px'}}></td>
                    <td style={{border:'1px solid #333',padding:'6px 4px'}}></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Footer */}
            <div style={{marginTop:'3px'}}>
              <div style={{display:'flex',gap:'6px'}}>
                <div style={{flex:1,fontSize:'10px',border:'1px solid #333',padding:'5px 6px',minHeight:'56px'}}>
                  <strong style={{display:'block',marginBottom:'3px',fontSize:'10px'}}>Amount in Words Rs.:</strong>
                  <span>{grandTotal > 0 ? amountInWords(grandTotal) : '—'}</span>
                </div>
                <div style={{width:'230px',fontSize:'11px'}}>
                  <table style={{width:'100%',borderCollapse:'collapse'}}>
                    <tbody>
                      {[
                        ['Sub Total', subTotal > 0 ? fmtBill(subTotal) : '—'],
                        [`${discPct > 0 ? parseFloat(discPct.toFixed(2)) : '......'}% Discount`, discAmt > 0 ? fmtBill(discAmt) : '—'],
                        ['Taxable Value', taxable > 0 ? fmtBill(taxable) : '—'],
                        ['13% Vat', vat13 > 0 ? fmtBill(vat13) : '—'],
                      ].map(([label, val]) => (
                        <tr key={label}>
                          <td style={{border:'1px solid #333',padding:'3px 5px',textAlign:'right',fontSize:'10px'}}>{label}</td>
                          <td style={{border:'1px solid #333',padding:'3px 5px',textAlign:'right',fontWeight:700,width:'80px'}}>{val}</td>
                        </tr>
                      ))}
                      <tr style={{background:'#fde047'}}>
                        <td style={{border:'1px solid #333',padding:'3px 5px',textAlign:'right',fontSize:'10px',fontWeight:900}}>Grand Total</td>
                        <td style={{border:'1px solid #333',padding:'3px 5px',textAlign:'right',fontWeight:900,fontSize:'12px',width:'80px'}}>{grandTotal > 0 ? fmtBill(grandTotal) : '—'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',marginTop:'8px',fontSize:'10px',alignItems:'flex-end'}}>
              <div>E.&amp;O.E.</div>
              <div style={{borderTop:'1px solid #333',width:'150px',marginTop:'26px',textAlign:'center',fontSize:'9px',paddingTop:'2px'}}>For: MAYJU BOUTIQUE PVT. LTD.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Buyer Info inputs (hidden, used for bill binding) */}
      <div className="mx-3 mb-3 bg-white rounded-xl shadow-sm overflow-hidden print:hidden">
        <div className="bg-[#f8f9fa] border-b border-[#eee] px-3.5 py-2.5 text-[12px] font-bold text-[#555] uppercase tracking-[.5px]">Bill Details</div>
        <div className="px-3.5 py-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {[
            { label: 'Invoice No.', key: 'invoiceNo' as const, placeholder: '001' },
            { label: 'Date', key: 'billDate' as const, placeholder: 'yyyy/mm/dd' },
            { label: "Buyer's Name", key: 'buyerName' as const, placeholder: 'Name', span: true },
            { label: 'Address', key: 'buyerAddr' as const, placeholder: 'Address', span: true },
            { label: "Buyer's VAT No.", key: 'buyerVat' as const, placeholder: '9 digits' },
          ].map(({ label, key, placeholder, span }) => (
            <div key={key} className={span ? 'col-span-2 sm:col-span-1' : ''}>
              <label className="text-[11px] font-bold text-[#666] uppercase tracking-[.4px] block mb-1">{label}</label>
              <input type="text" placeholder={placeholder}
                className="w-full border-[1.5px] border-[#dde] rounded-lg px-3 h-11 text-[16px] outline-none focus:border-[#5c6bc0] focus:shadow-[0_0_0_3px_rgba(92,107,192,.12)]"
                value={state[key]} onChange={e => update({ [key]: e.target.value } as Partial<typeof DEFAULT>)} />
            </div>
          ))}
        </div>
      </div>

      {/* Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#eee] px-3 py-2.5 flex gap-2.5 z-[200] shadow-[0_-2px_12px_rgba(0,0,0,.1)] sm:static sm:shadow-none sm:border-0 sm:bg-transparent sm:max-w-[660px] sm:mx-auto sm:px-3 sm:pb-5 print:hidden">
        <button onClick={resetForm} className="flex-[1] bg-[#f2f4f7] text-[#444] border-[1.5px] border-[#dde] rounded-xl h-[50px] text-[14px] font-semibold cursor-pointer hover:bg-[#e5e8ef] transition-colors">
          ↺ Reset
        </button>
        <button onClick={() => window.print()} className="flex-[3] bg-[#1a5fb4] text-white border-0 rounded-xl h-[50px] text-[16px] font-bold cursor-pointer hover:bg-[#1450a0] transition-colors">
          🖨&nbsp; Print Bill
        </button>
      </div>

      {/* Print styles injected via globals */}
      <style jsx global>{`
        @media print {
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body { background: #fff; padding: 0; margin: 0; }
          .print\\:hidden { display: none !important; }
          .overflow-hidden.rounded-lg { margin: 0; border-radius: 0; box-shadow: none; height: auto !important; overflow: visible !important; }
        }
      `}</style>
    </div>
  );
}
