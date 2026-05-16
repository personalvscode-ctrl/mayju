'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { BOMRow, SectionKey } from '@/types';
import { useLocalStorage } from '@/lib/storage';
import { calcSubtotal, calcSummary, calcProduction } from '@/lib/calculations';
import { fmt } from '@/lib/format';
import { printBOMWindow, printInvoiceWindow, printShortInvoiceWindow } from '@/lib/print';
import { BS_DATA, BS_MONTHS, adToBS, getDaysInMonth, bsDateString } from '@/lib/nepali-date';
import Link from 'next/link';

const IconFile = () => (
  <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
);
const IconChart = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
  </svg>
);
const IconMonitor = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <rect x="2" y="3" width="20" height="14" rx="2"/>
    <line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
  </svg>
);
const IconPrint = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <polyline points="6 9 6 2 18 2 18 9"/>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
    <rect x="6" y="14" width="12" height="8"/>
  </svg>
);
const IconTrash = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const IconCal = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const IconMenu = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" viewBox="0 0 24 24">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

function BSDatePicker({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  const todayBS = adToBS(new Date());
  const [year,  setYear]  = useState(todayBS.year);
  const [month, setMonth] = useState(todayBS.month);
  const [day,   setDay]   = useState(todayBS.day);
  const [open,  setOpen]  = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onChange(bsDateString(year, month, Math.min(day, getDaysInMonth(year, month))));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month, day]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const maxDay = getDaysInMonth(year, month);
  const clampedDay = Math.min(day, maxDay);
  const displayStr = bsDateString(year, month, clampedDay);

  const onYearChange = (y: number) => { setYear(y); setDay(d => Math.min(d, getDaysInMonth(y, month))); };
  const onMonthChange = (m: number) => { setMonth(m); setDay(d => Math.min(d, getDaysInMonth(year, m))); };
  const setToday = () => { const t = adToBS(new Date()); setYear(t.year); setMonth(t.month); setDay(t.day); };

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center gap-2 bg-white border-[1.5px] rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 cursor-pointer transition-all ${open ? 'border-blue-500 shadow-[0_0_0_3px_rgba(37,99,235,.12)]' : 'border-slate-200 hover:border-blue-400'}`}>
        <span className="text-blue-600 flex-shrink-0"><IconCal /></span>
        <div className="flex-1 text-left">
          <div className="text-[10px] text-slate-500 font-medium">Nepali Date</div>
          <div className="text-[13px]">{displayStr}</div>
        </div>
        <svg className={`text-slate-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      {open && (
        <div className="absolute left-0 top-[calc(100%+6px)] z-[400] bg-white border-[1.5px] border-slate-200 rounded-xl shadow-2xl p-3.5 min-w-[260px]">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">Select Nepali Date (BS)</div>
          <div className="grid grid-cols-[80px_1fr_64px] gap-1.5 mb-2.5">
            <div>
              <div className="text-[10px] text-slate-400 font-medium mb-1">Year</div>
              <select value={year} onChange={e => onYearChange(Number(e.target.value))} className="w-full border-[1.5px] border-slate-200 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-slate-800 bg-white outline-none cursor-pointer focus:border-blue-500">
                {Object.keys(BS_DATA).sort().map(y => <option key={y} value={y}>{y} BS</option>)}
              </select>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-medium mb-1">Month</div>
              <select value={month} onChange={e => onMonthChange(Number(e.target.value))} className="w-full border-[1.5px] border-slate-200 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-slate-800 bg-white outline-none cursor-pointer focus:border-blue-500">
                {BS_MONTHS.map((name, i) => <option key={i} value={i + 1}>{name}</option>)}
              </select>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-medium mb-1">Day</div>
              <select value={clampedDay} onChange={e => setDay(Number(e.target.value))} className="w-full border-[1.5px] border-slate-200 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-slate-800 bg-white outline-none cursor-pointer focus:border-blue-500">
                {Array.from({length: maxDay}, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 gap-2">
            <span className="text-[12px] text-blue-600 font-semibold">{displayStr}</span>
            <button onClick={setToday} className="text-[12px] font-semibold text-blue-600 border-[1.5px] border-blue-500 rounded-md px-2.5 py-1 cursor-pointer bg-transparent hover:bg-blue-500 hover:text-white transition-colors">Today</button>
          </div>
        </div>
      )}
    </div>
  );
}

let nextId = 1;
const DEFAULT_STATE = { billNo: '', productName: '', nepaliDate: '', rows: [] as BOMRow[], finalPrice: '', prodQty: '' };

export default function BOMPage() {
  const [saved, setSaved] = useLocalStorage('mayju-bom-state', DEFAULT_STATE);
  const [state, setState] = useState(DEFAULT_STATE);
  const [section, setSection] = useState<SectionKey>('bom');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(saved);
    if (saved.rows.length > 0) nextId = Math.max(...saved.rows.map(r => r.id)) + 1;
    setHydrated(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = useCallback((patch: Partial<typeof DEFAULT_STATE>) => {
    setState(prev => { const next = { ...prev, ...patch }; setSaved(next); return next; });
  }, [setSaved]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3200); };

  const switchSection = (s: SectionKey) => {
    setSection(s); setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addRow = useCallback(() => {
    if (section !== 'bom') { switchSection('bom'); setTimeout(addRow, 280); return; }
    const id = nextId++;
    update({ rows: [...state.rows, { id, folio: '', particular: '', hsCode: '', unit: '', qty: '', rate: '' }] });
    setTimeout(() => { document.querySelector<HTMLInputElement>(`#row-${id} input`)?.focus(); }, 50);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, state.rows, update]);

  const deleteRow = (id: number) => update({ rows: state.rows.filter(r => r.id !== id) });
  const updateRow = (id: number, patch: Partial<BOMRow>) =>
    update({ rows: state.rows.map(r => r.id === id ? { ...r, ...patch } : r) });

  const subtotal   = calcSubtotal(state.rows);
  const finalPrice = parseFloat(state.finalPrice) || 0;
  const summary    = calcSummary(state.rows, finalPrice);
  const prodQty    = parseInt(state.prodQty) || 0;
  const prod       = calcProduction(state.rows, finalPrice, prodQty);

  const validateBOM = () => {
    if (!state.billNo.trim())      { showToast('Enter a Bill No. before printing.'); return false; }
    if (!state.productName.trim()) { showToast('Enter a Product Name before printing.'); return false; }
    if (state.rows.length === 0)   { showToast('Add at least one fabric item before printing.'); return false; }
    const bad = state.rows.some(r => !r.particular.trim() || !r.qty || parseFloat(r.qty) <= 0 || !r.rate || parseFloat(r.rate) <= 0);
    if (bad) { showToast('Fill in Particular, Qty and Rate for every row.'); return false; }
    if (finalPrice <= 0) { showToast('Enter MRP price in the Summary tab before printing.'); return false; }
    if (summary.margin < 0) { showToast('Margin is negative — adjust the MRP price before printing.'); return false; }
    return true;
  };

  const handlePrintBOM = () => {
    if (!validateBOM()) return;
    printBOMWindow({ billNo: state.billNo, productName: state.productName, bsDateStr: state.nepaliDate || '', rows: state.rows, ...summary });
  };
  const handlePrintInvoice = () => {
    if (!validateBOM()) return;
    if (prodQty < 1) { showToast('Enter production quantity in the Production tab.'); return; }
    printInvoiceWindow({ billNo: state.billNo, productName: state.productName, bsDateStr: state.nepaliDate || '', rows: state.rows, prodQty, finalPrice, ...prod });
  };
  const handlePrintShort = () => {
    if (!state.billNo.trim() || !state.productName.trim()) { showToast('Enter Bill No. and Product Name.'); return; }
    if (prodQty < 1) { showToast('Enter production quantity first.'); return; }
    if (state.rows.length === 0) { showToast('Add fabric items first.'); return; }
    printShortInvoiceWindow({ billNo: state.billNo, productName: state.productName, bsDateStr: state.nepaliDate || '', rows: state.rows, prodQty, finalPrice, subtotal, totalCost: prod.totalCost });
  };

  if (!hydrated) return null;

  const sectionLabels: Record<SectionKey, string> = { bom: 'Bill of Materials', summary: 'Cost Summary', production: 'Production Invoice' };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* App Bar */}
      <header className="fixed top-0 left-0 right-0 h-[58px] bg-gradient-to-r from-blue-900 to-blue-800 shadow-lg flex items-stretch z-[300] print:hidden">
        <div className="w-[236px] min-w-[236px] flex items-center gap-2.5 px-4 flex-shrink-0 lg:w-[236px] max-lg:w-16 max-lg:min-w-16 max-md:w-auto max-md:min-w-0 max-md:px-3.5">
          <button onClick={() => setSidebarOpen(o => !o)}
            className="hidden max-md:flex w-9 h-9 border-0 bg-white/15 rounded-lg cursor-pointer items-center justify-center text-white hover:bg-white/25 flex-shrink-0">
            <IconMenu />
          </button>
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 text-white"><IconFile /></div>
          <div className="flex-1 min-w-0 overflow-hidden max-lg:hidden">
            <div className="text-[12.5px] font-extrabold text-white whitespace-nowrap">MAYJU BOUTIQUE PVT. LTD.</div>
            <div className="text-[9.5px] text-white/60 mt-px">BOM Module</div>
          </div>
        </div>
        <div className="flex-1 flex items-center gap-2.5 px-4 min-w-0">
          <span className="text-[15px] font-bold text-white/85 whitespace-nowrap max-[480px]:hidden">{sectionLabels[section]}</span>
          <div className="flex-1" />
          <Link href="/vat-bill" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-bold rounded-lg border-[1.5px] border-yellow-400/70 bg-yellow-400/20 text-yellow-100 cursor-pointer whitespace-nowrap hover:bg-yellow-400/35 transition-colors">
            <IconFile /><span className="max-[480px]:hidden">VAT Bill</span>
          </Link>
          <button onClick={handlePrintBOM}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-bold rounded-lg border-[1.5px] border-white/50 bg-white/15 text-white cursor-pointer whitespace-nowrap hover:bg-white/28 transition-colors">
            <IconPrint /><span className="max-[480px]:hidden">Print A5</span>
          </button>
        </div>
      </header>

      {sidebarOpen && <div className="fixed inset-0 bg-black/45 z-[199] md:hidden print:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex pt-[58px] min-h-screen">
        {/* Sidebar */}
        <nav className={`fixed top-[58px] left-0 bottom-0 w-[236px] bg-gradient-to-b from-blue-900 to-blue-800 flex flex-col overflow-y-auto z-[200] transition-transform duration-300 print:hidden max-lg:w-16 max-md:w-[236px] ${sidebarOpen ? 'max-md:translate-x-0' : 'max-md:-translate-x-full'}`}>
          <div className="text-[9.5px] font-bold uppercase tracking-widest text-white/38 px-4 pt-4 pb-1.5 max-lg:hidden">Menu</div>
          <div className="flex-1 px-2.5 py-2">
            {([
              { key: 'bom' as SectionKey, label: 'BOM', icon: <IconFile />, badge: state.rows.length > 0 ? state.rows.length : null as number | null },
              { key: 'summary' as SectionKey, label: 'Summary', icon: <IconChart />, badge: null as number | null },
              { key: 'production' as SectionKey, label: 'Production', icon: <IconMonitor />, badge: null as number | null },
            ]).map(({ key, label, icon, badge }) => (
              <button key={key} onClick={() => switchSection(key)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border-0 cursor-pointer text-[14px] font-medium text-left whitespace-nowrap mb-0.5 transition-colors max-lg:justify-center max-md:justify-start ${section === key ? 'bg-white/17 text-white' : 'text-white/72 hover:bg-white/9 hover:text-white'}`}>
                <span className="flex-shrink-0 opacity-85">{icon}</span>
                <span className="flex-1 max-lg:hidden max-md:block">{label}</span>
                {badge != null && <span className="bg-white/22 text-white text-[10px] font-bold px-1.5 py-px rounded-full min-w-[20px] text-center max-lg:hidden max-md:block">{badge}</span>}
              </button>
            ))}
          </div>
          <div className="h-px bg-white/13 mx-2.5 my-2" />
          <div className="px-2.5 pb-5">
            <button onClick={handlePrintBOM} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border-0 cursor-pointer text-[13px] text-white/58 hover:bg-white/9 hover:text-white transition-colors max-lg:justify-center max-md:justify-start mb-0.5">
              <IconPrint /><span className="max-lg:hidden max-md:block">Print A5</span>
            </button>
            <button onClick={() => { switchSection('production'); setTimeout(handlePrintInvoice, 80); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border-0 cursor-pointer text-[13px] text-white/58 hover:bg-white/9 hover:text-white transition-colors max-lg:justify-center max-md:justify-start mb-0.5">
              <IconPrint /><span className="max-lg:hidden max-md:block">Print Invoice</span>
            </button>
            <div className="h-px bg-white/13 my-2" />
            <Link href="/vat-bill" className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer text-[13px] text-yellow-300 hover:bg-yellow-400/15 hover:text-yellow-100 transition-colors max-lg:justify-center max-md:justify-start">
              <IconFile /><span className="max-lg:hidden max-md:block">VAT Bill Create</span>
            </Link>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 ml-[236px] px-6 py-6 pb-9 min-w-0 transition-[margin] max-lg:ml-16 max-md:ml-0 max-md:px-3 max-md:py-3 max-md:pb-[80px]">

          {/* BOM Section */}
          {section === 'bom' && (
            <div>
              <div className="mb-5">
                <h2 className="text-[1.35rem] font-bold tracking-tight mb-3">Bill of Materials</h2>
                <div className="flex gap-3 flex-wrap">
                  {[
                    { label: 'Items', value: String(state.rows.length), cls: 'text-blue-600' },
                    { label: 'Subtotal', value: fmt(subtotal), cls: 'text-blue-600' },
                    { label: 'Margin', value: finalPrice > 0 ? fmt(summary.margin) : '—', cls: finalPrice > 0 ? (summary.margin >= 0 ? 'text-green-600' : 'text-red-500') : 'text-slate-700' },
                  ].map(({ label, value, cls }) => (
                    <div key={label} className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm flex flex-col gap-0.5 min-w-[100px] flex-1">
                      <span className="text-[10.5px] text-slate-500 font-semibold uppercase tracking-wide">{label}</span>
                      <span className={`text-[15px] font-bold ${cls}`}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bill Info Card */}
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-4">
                <div className="p-5">
                  <div className="mb-3.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Date (BS)</label>
                    <BSDatePicker value={state.nepaliDate} onChange={s => update({ nepaliDate: s })} />
                  </div>
                  <div className="grid grid-cols-[210px_1fr] gap-3.5 max-md:grid-cols-1">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Bill No.</label>
                      <input className="w-full border-[1.5px] border-blue-200 rounded-lg px-3 py-2.5 text-[14.5px] font-bold text-blue-600 bg-blue-50 outline-none placeholder:text-blue-300 placeholder:font-normal focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,.1)] transition-all"
                        type="text" placeholder="e.g. BL-2083-001" maxLength={30}
                        value={state.billNo} onChange={e => update({ billNo: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Product Name</label>
                      <input className="w-full border-[1.5px] border-slate-200 rounded-lg px-3 py-2.5 text-[14.5px] font-medium text-slate-800 bg-white outline-none placeholder:text-slate-300 placeholder:font-normal focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,.1)] transition-all"
                        type="text" placeholder="Enter product / garment name..."
                        value={state.productName} onChange={e => update({ productName: e.target.value })} />
                    </div>
                  </div>
                </div>
              </div>

              {/* BOM Table Card */}
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-4">
                <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2.5">
                  <h3 className="text-[14.5px] font-semibold flex items-center gap-2">
                    Fabric Items
                    <span className="text-[11px] font-semibold bg-blue-50 text-blue-600 border border-blue-200 rounded-full px-2.5 py-px">
                      {state.rows.length} {state.rows.length === 1 ? 'item' : 'items'}
                    </span>
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-[14px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        {['#','Folio','Particular','Unit','Qty','Rate (Rs.)','Total (Rs.)','Del'].map((h, i) => (
                          <th key={h} className={`px-3.5 py-2.5 text-[11px] font-bold text-slate-400 uppercase tracking-wide whitespace-nowrap ${i === 7 ? 'text-center' : 'text-left'}`}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {state.rows.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="text-center py-11 px-6 text-slate-400">
                            <div className="text-[42px] opacity-30 mb-2.5">🧵</div>
                            <div className="text-[14px]">No fabric items added yet. Tap <strong className="text-blue-600">+</strong> to begin.</div>
                          </td>
                        </tr>
                      ) : state.rows.map((row, idx) => {
                        const total = (parseFloat(row.qty)||0)*(parseFloat(row.rate)||0);
                        return (
                          <tr id={`row-${row.id}`} key={row.id} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50 transition-colors">
                            <td className="px-3.5 py-2.5 text-[12px] font-semibold text-slate-400 text-center w-9">{idx+1}</td>
                            <td className="px-3.5 py-2.5 min-w-[110px]">
                              <input className="w-full border border-slate-200 rounded-lg px-2.5 py-2 text-[13.5px] outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,.1)] transition-all"
                                type="text" placeholder="e.g. F-001" maxLength={20}
                                value={row.folio} onChange={e => updateRow(row.id, { folio: e.target.value })} />
                            </td>
                            <td className="px-3.5 py-2.5 min-w-[180px]">
                              <input className="w-full border border-slate-200 rounded-lg px-2.5 py-2 text-[13.5px] outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,.1)] transition-all"
                                type="text" placeholder="e.g. Cotton Twill"
                                value={row.particular} onChange={e => updateRow(row.id, { particular: e.target.value })} />
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className="text-[9.5px] font-bold text-purple-600 bg-purple-50 border border-purple-200 rounded px-1.5 py-px">HS</span>
                                <input className="flex-1 border border-dashed border-purple-200 rounded-md px-2 py-1 text-[12px] font-semibold text-purple-600 bg-purple-50/50 outline-none placeholder:text-purple-300 placeholder:font-normal focus:border-purple-500 focus:border-solid transition-all"
                                  type="text" placeholder="HS Code (optional)" maxLength={10}
                                  value={row.hsCode} onChange={e => updateRow(row.id, { hsCode: e.target.value })} />
                              </div>
                            </td>
                            <td className="px-3.5 py-2.5 min-w-[80px]">
                              <input className="w-full border border-slate-200 rounded-lg px-2 py-2 text-[13.5px] text-center font-semibold uppercase tracking-wide outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,.1)] transition-all"
                                type="text" placeholder="MTR" maxLength={8}
                                value={row.unit} onChange={e => updateRow(row.id, { unit: e.target.value })} />
                            </td>
                            <td className="px-3.5 py-2.5 min-w-[90px]">
                              <input className="w-full border border-slate-200 rounded-lg px-2.5 py-2 text-[13.5px] outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,.1)] transition-all"
                                type="number" placeholder="0" min={0} step={0.01}
                                value={row.qty} onChange={e => updateRow(row.id, { qty: e.target.value })} />
                            </td>
                            <td className="px-3.5 py-2.5 min-w-[120px]">
                              <input className="w-full border border-slate-200 rounded-lg px-2.5 py-2 text-[13.5px] outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(37,99,235,.1)] transition-all"
                                type="number" placeholder="0.00" min={0} step={0.01}
                                value={row.rate} onChange={e => updateRow(row.id, { rate: e.target.value })} />
                            </td>
                            <td className="px-3.5 py-2.5 min-w-[130px]">
                              <input className="w-full border border-blue-200 rounded-lg px-2.5 py-2 text-[13.5px] font-bold text-blue-600 bg-blue-50 cursor-default"
                                type="text" readOnly value={fmt(total)} />
                            </td>
                            <td className="px-3.5 py-2.5 w-14 text-center">
                              <button onClick={() => deleteRow(row.id)}
                                className="w-[34px] h-[34px] border border-red-200 text-red-500 rounded-lg inline-grid place-items-center cursor-pointer bg-transparent hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors">
                                <IconTrash />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="px-5 py-3 border-t border-slate-100">
                  <span className="text-[13px] text-slate-400">
                    {state.rows.length === 0 ? 'No rows added yet' : `${state.rows.length} fabric ${state.rows.length === 1 ? 'item' : 'items'}`}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Summary Section */}
          {section === 'summary' && (
            <div>
              <div className="mb-5">
                <h2 className="text-[1.35rem] font-bold tracking-tight">Cost Summary</h2>
                <p className="text-[13px] text-slate-500 mt-1">Pricing, VAT breakdown and margin analysis</p>
              </div>
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-100"><h3 className="text-[14.5px] font-semibold">Cost Breakdown</h3></div>
                <div className="grid grid-cols-2 p-5 gap-3 max-md:grid-cols-1 max-md:p-3">
                  <div className="flex items-center justify-between px-4 py-3 bg-slate-50 rounded-lg gap-3">
                    <span className="text-[14px] text-slate-500 font-medium">Fabric Cost Subtotal</span>
                    <span className="text-[15px] font-bold text-blue-600">{fmt(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3 bg-blue-50 rounded-lg gap-3">
                    <span className="text-[14px] text-blue-600 font-semibold">MRP Price</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] text-slate-400 font-semibold">Rs.</span>
                      <input className="w-[140px] border-2 border-blue-500 rounded-lg px-2.5 py-1.5 text-[14.5px] font-bold text-blue-600 text-right bg-blue-50 outline-none placeholder:text-blue-300 focus:border-blue-700 focus:shadow-[0_0_0_3px_rgba(37,99,235,.15)] transition-all"
                        type="number" placeholder="Enter price" min={0} step={0.01}
                        value={state.finalPrice} onChange={e => update({ finalPrice: e.target.value })} />
                    </div>
                  </div>
                  <hr className="col-span-2 border-dashed border-slate-200 max-md:col-span-1" />
                  <div className="flex items-center justify-between px-4 py-3 bg-slate-50 rounded-lg gap-3">
                    <span className="text-[14px] text-slate-500 font-medium">VAT Included Price <span className="text-[11.5px] text-slate-400">(Final ÷ 1.13)</span></span>
                    <span className="text-[15px] font-bold">{fmt(summary.vatIncluded)}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3 rounded-lg gap-3">
                    <span className="text-[14px] text-slate-500 font-medium">VAT Amount (13%)</span>
                    <span className="text-[15px] font-bold">{fmt(summary.vatAmt)}</span>
                  </div>
                  <div className={`col-span-2 flex items-center justify-between px-4 py-3 rounded-lg gap-3 max-md:col-span-1 ${summary.margin < 0 ? 'bg-red-50 border-[1.5px] border-red-200' : 'bg-slate-50'}`}>
                    <span className={`text-[14px] font-medium ${summary.margin < 0 ? 'text-red-500' : 'text-slate-500'}`}>Margin <span className="text-[11.5px] text-slate-400">(VAT Incl. Price − Subtotal)</span></span>
                    <span className={`text-[15px] font-bold ${summary.margin >= 0 ? 'text-green-600' : 'text-red-500'}`}>{fmt(summary.margin)}</span>
                  </div>
                  <div className="col-span-2 bg-gradient-to-r from-blue-700 to-blue-600 rounded-xl p-5 flex items-center justify-between shadow-lg max-md:col-span-1">
                    <span className="text-[14.5px] text-blue-200 font-medium">MRP Price</span>
                    <span className="text-[22px] font-extrabold text-white">{fmt(summary.grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Production Section */}
          {section === 'production' && (
            <div>
              <div className="mb-5">
                <h2 className="text-[1.35rem] font-bold tracking-tight">Production Invoice</h2>
                <p className="text-[13px] text-slate-500 mt-1">Scale the 1-pc BOM by total production quantity</p>
              </div>
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden border-t-[3px] border-purple-600">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 flex-wrap bg-gradient-to-r from-purple-50 to-white max-[480px]:flex-col max-[480px]:items-stretch">
                  <div>
                    <h3 className="text-[14.5px] font-bold text-purple-800">Production Invoice Generator</h3>
                    <p className="text-[12.5px] text-slate-500 mt-0.5">Scale BOM quantities and generate a printable invoice</p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={handlePrintInvoice} className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold rounded-lg bg-purple-600 text-white border-0 cursor-pointer hover:bg-purple-700 transition-colors">
                      <IconPrint /> Print Invoice
                    </button>
                    <button onClick={handlePrintShort} className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold rounded-lg bg-teal-700 text-white border-0 cursor-pointer hover:bg-teal-800 transition-colors">
                      <IconPrint /> Short Invoice
                    </button>
                  </div>
                </div>
                <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3.5 bg-purple-50/50 flex-wrap">
                  <span className="text-[12px] font-bold text-purple-600 uppercase tracking-wide flex-shrink-0">Production Quantity</span>
                  <div className="flex items-center gap-2">
                    <input className="w-[120px] border-2 border-purple-200 rounded-lg px-3.5 py-2 text-[17px] font-extrabold text-purple-800 text-center bg-white outline-none focus:border-purple-600 focus:shadow-[0_0_0_3px_rgba(124,58,237,.12)] transition-all"
                      type="number" min={1} step={1} placeholder="0"
                      value={state.prodQty} onChange={e => update({ prodQty: e.target.value })} />
                    <span className="text-[14px] font-bold text-purple-600">pcs</span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-purple-100">
                        {['#','Folio','Particular','Unit','Unit Qty','Total Qty','Rate (Rs.)','Unit Total','Total Amount'].map((h, i) => (
                          <th key={h} className={`px-3.5 py-2.5 text-[10.5px] font-bold text-purple-800 uppercase tracking-wide whitespace-nowrap border-b border-purple-200 ${i >= 6 ? 'text-right' : i >= 3 ? 'text-center' : 'text-left'}`}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {state.rows.length === 0 ? (
                        <tr><td colSpan={9} className="text-center py-6 text-slate-400 text-[13px]">Add fabric items in the BOM section to see the scaled breakdown.</td></tr>
                      ) : state.rows.map((row, idx) => {
                        const unitQty   = parseFloat(row.qty)  || 0;
                        const rate      = parseFloat(row.rate) || 0;
                        const unitTotal = unitQty * rate;
                        const totalQty  = unitQty * prodQty;
                        const totalAmt  = unitTotal * prodQty;
                        return (
                          <tr key={row.id} className={`border-b border-slate-100 ${idx % 2 === 1 ? 'bg-purple-50/40' : ''}`}>
                            <td className="px-3.5 py-2.5 text-center text-slate-400">{idx+1}</td>
                            <td className="px-3.5 py-2.5 text-center font-bold text-blue-600">{row.folio||'—'}</td>
                            <td className="px-3.5 py-2.5"><span className="font-semibold">{row.particular||'—'}</span>{row.hsCode&&<div className="text-[10px] text-purple-600 font-semibold mt-0.5">HS: {row.hsCode}</div>}</td>
                            <td className="px-3.5 py-2.5 text-center text-slate-500">{row.unit||'—'}</td>
                            <td className="px-3.5 py-2.5 text-center">{unitQty||'—'}</td>
                            <td className="px-3.5 py-2.5 text-center">{prodQty>0?<span className="inline-block bg-purple-100 text-purple-800 font-bold text-[12px] px-2 py-0.5 rounded-full">{totalQty}</span>:'—'}</td>
                            <td className="px-3.5 py-2.5 text-right">Rs. {rate.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
                            <td className="px-3.5 py-2.5 text-right">{fmt(unitTotal)}</td>
                            <td className="px-3.5 py-2.5 text-right font-bold text-purple-800">{prodQty>0?fmt(totalAmt):'—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="px-5 py-4 pb-5">
                  <div className="grid grid-cols-[1fr_160px_130px_170px] gap-2 px-3.5 pb-2 text-[10.5px] font-bold text-slate-400 uppercase tracking-wide max-md:grid-cols-[1fr_120px]">
                    <span/><span className="text-right">Per Unit (1 pc)</span><span className="text-right max-md:hidden">Quantity</span><span className="text-right">Total Amount</span>
                  </div>
                  {[
                    { label: 'Product Cost', per: fmt(subtotal), qty: `× ${prodQty} pcs`, total: fmt(prod.totalCost), totalCls: 'text-blue-600', shade: true },
                    { label: 'Margin', per: fmt(prod.margin), qty: '', total: fmt(prod.totalMargin), totalCls: prod.margin>=0?'text-green-600':'text-red-500', perCls: prod.margin>=0?'text-green-600':'text-red-500' },
                    { label: 'VAT (13%)', per: fmt(prod.vatAmt), qty: '', total: fmt(prod.totalVat), shade: true },
                  ].map(({ label, per, qty, total, totalCls, perCls, shade }) => (
                    <div key={label} className={`grid grid-cols-[1fr_160px_130px_170px] items-center px-3.5 py-2.5 rounded-lg gap-2 mb-1 max-md:grid-cols-[1fr_120px] ${shade?'bg-slate-50':''}`}>
                      <span className="text-[14px] text-slate-500 font-medium">{label}</span>
                      <span className={`text-right text-[14.5px] font-bold ${perCls||'text-slate-800'}`}>{per}</span>
                      <span className="text-right text-[13px] text-slate-400 font-medium max-md:hidden">{qty}</span>
                      <span className={`text-right text-[14.5px] font-bold ${totalCls||'text-slate-800'}`}>{total}</span>
                    </div>
                  ))}
                  <div className="grid grid-cols-[1fr_160px_130px_170px] items-center px-5 py-4 rounded-xl bg-gradient-to-r from-purple-700 to-purple-600 gap-2 mt-2.5 shadow-lg max-md:grid-cols-[1fr_120px]">
                    <span className="text-[14.5px] text-purple-200 font-semibold">Final Invoice Total</span>
                    <span className="text-right text-[13px] text-purple-300 font-medium">{fmt(finalPrice)}</span>
                    <span className="text-right text-[13px] text-purple-400 max-md:hidden">{prodQty>0?`${prodQty} pcs`:'—'}</span>
                    <span className="text-right text-[18px] font-extrabold text-white">{fmt(prod.totalInvoice)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* FAB */}
      <button onClick={addRow}
        className={`fixed bottom-7 right-5 w-14 h-14 bg-blue-600 text-white border-0 rounded-full shadow-[0_4px_18px_rgba(37,99,235,.42)] cursor-pointer flex items-center justify-center z-[150] transition-all hover:bg-blue-700 hover:scale-[1.08] active:scale-[.92] print:hidden max-md:bottom-[calc(62px+16px)] max-md:right-3.5 ${section!=='bom'?'opacity-0 pointer-events-none scale-75':''}`}>
        <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>

      {/* Bottom Nav */}
      <nav className="hidden max-md:flex fixed bottom-0 left-0 right-0 h-[62px] bg-white border-t border-slate-200 shadow-[0_-2px_12px_rgba(0,0,0,.08)] z-[300] justify-around items-center print:hidden">
        {([
          { key: 'bom' as SectionKey, label: 'BOM', icon: <IconFile /> },
          { key: 'summary' as SectionKey, label: 'Summary', icon: <IconChart /> },
          { key: 'production' as SectionKey, label: 'Production', icon: <IconMonitor /> },
        ]).map(({ key, label, icon }) => (
          <button key={key} onClick={() => switchSection(key)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2 px-1 border-0 bg-transparent cursor-pointer rounded-xl transition-colors ${section===key?'text-blue-600':'text-slate-400'}`}>
            {icon}<span className="text-[10.5px] font-semibold">{label}</span>
          </button>
        ))}
      </nav>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-[90px] left-1/2 -translate-x-1/2 bg-slate-800 text-white px-5 py-2.5 rounded-lg text-[13.5px] font-medium shadow-lg z-[9999] whitespace-nowrap border-l-4 border-red-500 print:hidden">
          {toast}
        </div>
      )}
    </div>
  );
}
