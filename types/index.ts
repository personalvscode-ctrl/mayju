export interface BOMRow {
  id: number;
  folio: string;
  particular: string;
  hsCode: string;
  unit: string;
  qty: string;
  rate: string;
}

export interface BOMState {
  billNo: string;
  productName: string;
  nepaliDate: string;
  rows: BOMRow[];
  finalPrice: string;
  prodQty: string;
}

export interface VATItem {
  id: number;
  hsCode: string;
  particulars: string;
  qty: number;
  sellPrice: string;
}

export interface VATBillState {
  invoiceNo: string;
  billDate: string;
  buyerName: string;
  buyerAddr: string;
  buyerVat: string;
  items: VATItem[];
  discountPct: string;
  discountAmt: string;
  grandTotalInput: string;
  gtMode: boolean;
}

export type SectionKey = 'bom' | 'summary' | 'production';
