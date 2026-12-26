import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  RotateCcw,
  Undo2,
  ScanBarcode,
  ShoppingCart,
  Trash2,
  AlertTriangle,
  QrCode,
  Banknote,
  Landmark,
  CreditCard,
  CheckCircle2,
  FileText,
  Share2,
  X,
  Calendar,
  Receipt,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PaymentMethod } from '../types';
import { formatINR } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

interface BillLine {
  productId: string;
  qty: number;
  rate: number;
  discPct: number;
}

type BillFilter = 'today' | 'week' | 'month' | 'all';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function parseIndianDate(s: string): Date {
  const parts = s.split(' ');
  return new Date(parseInt(parts[2]), MONTHS.indexOf(parts[1]), parseInt(parts[0]));
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

const L = {
  en: {
    pageTitle: 'Sales & Billing (POS)',
    invoiceNo: 'Invoice',
    billedByLabel: 'Billed by',
    salesReturn: 'Sales Return',
    clearBill: 'Clear Bill',
    myBills: 'My Bills',
    dateRange: 'Date range filter',
    noBills: 'No bills in this period',
    returned: 'Returned',
    billedBy: 'by',
    searchPlaceholder: 'Scan barcode or search by name, SKU, HSN…',
    stockLeft: 'left',
    currentBillItems: 'Current Bill Items',
    items: 'items',
    negativeStockBlocked: 'Negative stock blocked',
    noItems: 'No items in this bill yet',
    startBilling: 'Search or tap a product above to start billing.',
    product: 'Product',
    qty: 'Qty',
    rate: 'Rate (₹)',
    disc: 'Disc %',
    total: 'Total',
    decrease: 'Decrease',
    increase: 'Increase',
    remove: 'Remove',
    ownerAlert: 'Owner Alert:',
    ownerAlertMsg: 'Discount > 10% or rate below minimum. This bill will be recorded in the owner audit log.',
    logged: 'Logged',
    customerDetails: 'Customer Details',
    newCustomer: '+ New Customer',
    typePhone: 'Type / Phone',
    outstanding: 'Outstanding',
    billPaySummary: 'Bill & Payment Summary',
    noGstToggle: 'No GST Bill',
    noGstLabel: 'GST waived (simple bill)',
    taxableSubtotal: 'Taxable Subtotal',
    itemDiscounts: 'Item Discounts',
    grandTotal: 'Grand Total',
    paymentMethod: 'Payment Method',
    cash: 'Cash',
    credit: 'Credit',
    amountCollected: 'Amount Collected Now (₹)',
    balance: 'Balance:',
    confirmSale: 'Confirm Sale & Reduce Stock',
    printPdf: 'Print / PDF',
    whatsappBill: 'WhatsApp Bill',
    processSalesReturn: 'Process Sales Return',
    returnsQtyToStock: 'Returns item qty back to stock',
    close: 'Close',
    selectInvoice: 'Select Invoice',
    returnReason: 'Return Reason',
    cancel: 'Cancel',
    confirmReturn: 'Confirm Return',
    quickAddCustomer: 'Quick Add Customer',
    addsToBillInstantly: 'Adds to B2B/B2C instantly',
    companyName: 'Company / Name',
    customerType: 'Customer Type',
    b2cRetail: 'B2C (Retail)',
    phone: 'Phone',
    saveCustomer: 'Save Customer',
    exampleCompany: 'e.g. Bharath Hydraulics',
    today: 'Today',
    week: '7 Days',
    month: 'Month',
    all: 'All',
  },
  hi: {
    pageTitle: 'बिक्री और बिलिंग (POS)',
    invoiceNo: 'बिल नंबर',
    billedByLabel: 'बिल बनाया',
    salesReturn: 'बिक्री वापसी',
    clearBill: 'बिल साफ़ करें',
    myBills: 'मेरे बिल',
    dateRange: 'तारीख सीमा फ़िल्टर',
    noBills: 'इस अवधि में कोई बिल नहीं',
    returned: 'वापस',
    billedBy: 'द्वारा',
    searchPlaceholder: 'बारकोड स्कैन करें या नाम, SKU, HSN से खोजें…',
    stockLeft: 'बचा',
    currentBillItems: 'वर्तमान बिल आइटम',
    items: 'आइटम',
    negativeStockBlocked: 'नकारात्मक स्टॉक अवरुद्ध',
    noItems: 'इस बिल में अभी कोई आइटम नहीं',
    startBilling: 'बिलिंग शुरू करने के लिए ऊपर उत्पाद खोजें या टैप करें।',
    product: 'उत्पाद',
    qty: 'मात्रा',
    rate: 'मूल्य (₹)',
    disc: 'छूट %',
    total: 'कुल',
    decrease: 'घटाएं',
    increase: 'बढ़ाएं',
    remove: 'हटाएं',
    ownerAlert: 'मालिक अलर्ट:',
    ownerAlertMsg: 'छूट 10% से अधिक या मूल्य न्यूनतम से कम। यह बिल मालिक की ऑडिट लॉग में दर्ज होगा।',
    logged: 'दर्ज',
    customerDetails: 'ग्राहक विवरण',
    newCustomer: '+ नया ग्राहक',
    typePhone: 'प्रकार / फोन',
    outstanding: 'बकाया',
    billPaySummary: 'बिल और भुगतान सारांश',
    noGstToggle: 'GST रहित बिल',
    noGstLabel: 'GST माफ (सामान्य बिल)',
    taxableSubtotal: 'कर योग्य उप-कुल',
    itemDiscounts: 'आइटम छूट',
    grandTotal: 'कुल राशि',
    paymentMethod: 'भुगतान प्रकार',
    cash: 'नकद',
    credit: 'उधार',
    amountCollected: 'अभी प्राप्त राशि (₹)',
    balance: 'शेष:',
    confirmSale: 'बिक्री की पुष्टि करें और स्टॉक घटाएं',
    printPdf: 'प्रिंट / PDF',
    whatsappBill: 'WhatsApp बिल',
    processSalesReturn: 'बिक्री वापसी करें',
    returnsQtyToStock: 'आइटम मात्रा स्टॉक में वापस करता है',
    close: 'बंद करें',
    selectInvoice: 'बिल चुनें',
    returnReason: 'वापसी का कारण',
    cancel: 'रद्द करें',
    confirmReturn: 'वापसी की पुष्टि करें',
    quickAddCustomer: 'जल्दी ग्राहक जोड़ें',
    addsToBillInstantly: 'B2B/B2C खाते में तुरंत जोड़ता है',
    companyName: 'कंपनी / नाम',
    customerType: 'ग्राहक प्रकार',
    b2cRetail: 'B2C (खुदरा)',
    phone: 'फोन',
    saveCustomer: 'ग्राहक सहेजें',
    exampleCompany: 'उदाहरण, Bharath Hydraulics',
    today: 'आज',
    week: '7 दिन',
    month: 'महीना',
    all: 'सब',
  },
};

export const SalesPOS: React.FC = () => {
  const {
    products,
    customers,
    invoices,
    nextInvoiceSeq,
    createSaleInvoice,
    createSalesReturn,
    addCustomer,
    openInvoicePreview,
    showToast,
    currentUser,
  } = useStore();

  const { lang } = useLanguage();
  const t = L[lang];

  const searchRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id ?? 'CUS-0104');
  const [paymentMode, setPaymentMode] = useState<PaymentMethod>('UPI');
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [manualPaidOverride, setManualPaidOverride] = useState(false);
  const [noGst, setNoGst] = useState(false);

  const [billLines, setBillLines] = useState<BillLine[]>([]);

  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnReason, setReturnReason] = useState('Wrong bore size ordered');
  const [returnInvoiceId, setReturnInvoiceId] = useState(invoices[0]?.id ?? '');

  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustType, setNewCustType] = useState<'B2B' | 'B2C'>('B2B');
  const [newCustGstin, setNewCustGstin] = useState('');

  // Bill history filter
  const [billFilter, setBillFilter] = useState<BillFilter>('all');
  const [historyFromDate, setHistoryFromDate] = useState('');
  const [historyToDate, setHistoryToDate] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter(p => !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.barcode.includes(q) || p.hsn.includes(q))
      .slice(0, 8);
  }, [products, searchQuery]);

  const customer = useMemo(
    () => customers.find(c => c.id === selectedCustomerId) ?? customers[0],
    [customers, selectedCustomerId]
  );

  const billComputed = useMemo(() => {
    let subtotal = 0, totalDisc = 0, totalGst = 0;
    let hasGuardrailAlert = false;
    const lines = billLines.map(line => {
      const prod = products.find(p => p.id === line.productId);
      if (!prod) return null;
      if (line.discPct > 10 || line.rate < prod.minSelling) hasGuardrailAlert = true;
      const gross = line.qty * line.rate;
      const discAmt = gross * (line.discPct / 100);
      const taxable = gross - discAmt;
      const gstAmt = noGst ? 0 : taxable * (prod.gst / 100);
      const total = taxable + gstAmt;
      subtotal += gross; totalDisc += discAmt; totalGst += gstAmt;
      return { ...line, prod, gross, discAmt, taxable, gstAmt, total };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
    const grandTotal = Math.round(subtotal - totalDisc + totalGst);
    return { lines, subtotal, totalDisc, totalGst, grandTotal, hasGuardrailAlert };
  }, [billLines, products, noGst]);

  useEffect(() => {
    if (!manualPaidOverride) setAmountPaid(paymentMode === 'Credit' ? 0 : billComputed.grandTotal);
  }, [billComputed.grandTotal, paymentMode, manualPaidOverride]);

  const balanceDue = Math.max(0, billComputed.grandTotal - amountPaid);

  // Bill history filtered by date period
  const historyInvoices = useMemo(() => {
    const now = new Date();
    const sorted = [...invoices].sort((a, b) => b.id.localeCompare(a.id));
    return sorted.filter(inv => {
      let d: Date;
      try { d = parseIndianDate(inv.date); } catch { return billFilter === 'all'; }
      if (billFilter === 'today') return isSameDay(d, now);
      if (billFilter === 'week') {
        const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 7);
        return d >= weekAgo;
      }
      if (billFilter === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (billFilter === 'all' && historyFromDate && historyToDate) {
        const from = new Date(historyFromDate);
        const to = new Date(historyToDate); to.setHours(23, 59, 59);
        return d >= from && d <= to;
      }
      return true;
    });
  }, [invoices, billFilter, historyFromDate, historyToDate]);

  const addProductToBill = (productId: string) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;
    if (prod.stock === 0) { showToast(`Blocked: ${prod.name} is out of stock (0 ${prod.unit}). Owner override required.`, 'error'); return; }
    setBillLines(prev => {
      const existing = prev.find(l => l.productId === productId);
      if (existing) {
        if (existing.qty + 1 > prod.stock) { showToast(`Negative stock prevented: Only ${prod.stock} ${prod.unit} available.`, 'warning'); return prev; }
        return prev.map(l => l.productId === productId ? { ...l, qty: l.qty + 1 } : l);
      }
      return [...prev, { productId, qty: 1, rate: prod.selling, discPct: 0 }];
    });
  };

  const updateLineQty = (idx: number, delta: number) => {
    setBillLines(prev => {
      const target = prev[idx]; if (!target) return prev;
      const prod = products.find(p => p.id === target.productId); if (!prod) return prev;
      const nextQty = target.qty + delta;
      if (nextQty <= 0) return prev.filter((_, i) => i !== idx);
      if (nextQty > prod.stock) { showToast(`Max ${prod.stock} ${prod.unit} available for ${prod.name}`, 'warning'); return prev; }
      return prev.map((l, i) => i === idx ? { ...l, qty: nextQty } : l);
    });
  };

  const updateLineRate = (idx: number, val: string) => {
    const rate = Math.max(1, Number(val) || 0);
    setBillLines(prev => prev.map((l, i) => i === idx ? { ...l, rate } : l));
  };

  const updateLineDisc = (idx: number, val: string) => {
    const discPct = Math.max(0, Math.min(50, Number(val) || 0));
    setBillLines(prev => prev.map((l, i) => i === idx ? { ...l, discPct } : l));
  };

  const removeLine = (idx: number) => setBillLines(prev => prev.filter((_, i) => i !== idx));

  const clearBill = () => { setBillLines([]); setManualPaidOverride(false); showToast('Bill cleared'); };

  const handleConfirmSale = () => {
    if (billComputed.lines.length === 0) { showToast('Add at least one product before confirming sale', 'warning'); return; }
    const created = createSaleInvoice({
      customerId: customer.id,
      items: billComputed.lines.map(l => ({ productId: l.productId, qty: l.qty, rate: l.rate, discPct: l.discPct })),
      paymentMode, amountPaid,
      billedBy: currentUser?.name ?? 'Staff',
      noGst,
    });
    if (created) {
      showToast(`Sale ${created.id} confirmed (${formatINR(created.grandTotal)} · ${paymentMode}). Stock updated & logged.`);
      setBillLines([]);
      setManualPaidOverride(false);
      setNoGst(false);
      openInvoicePreview(created.id);
    }
  };

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) { showToast('Enter customer name', 'warning'); return; }
    const created = addCustomer({
      name: newCustName.trim(), contact: newCustName.trim(),
      phone: newCustPhone.trim() || '+91 98450 00000',
      address: 'Peenya Industrial Area, Bengaluru', type: newCustType,
      gstin: newCustType === 'B2B' ? newCustGstin.trim() || '29AABCS0000A1Z5' : 'Unregistered (B2C)',
      state: 'Karnataka (29)', due: 0,
    });
    setSelectedCustomerId(created.id);
    setNewCustName(''); setNewCustPhone(''); setNewCustGstin('');
    setShowNewCustomerModal(false);
  };

  const currentInvLabel = `INV-2026-${String(nextInvoiceSeq).padStart(4, '0')}`;
  const billerName = currentUser?.name ?? 'Staff';

  const filterLabels: { key: BillFilter; label: string }[] = [
    { key: 'today', label: t.today },
    { key: 'week', label: t.week },
    { key: 'month', label: t.month },
    { key: 'all', label: t.all },
  ];

  const paymentMethods: { mode: PaymentMethod; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { mode: 'UPI', label: 'UPI', Icon: QrCode },
    { mode: 'Cash', label: t.cash, Icon: Banknote },
    { mode: 'Bank NEFT', label: 'Bank NEFT', Icon: Landmark },
    { mode: 'Credit', label: t.credit, Icon: CreditCard },
  ];

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">{t.pageTitle}</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {t.invoiceNo} <span className="font-mono text-mono-sm text-light-primary">{currentInvLabel}</span> · {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · {t.billedByLabel}{' '}
              <span className="font-semibold text-light-on-surface">{billerName}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => { setReturnInvoiceId(invoices[0]?.id ?? ''); setShowReturnModal(true); }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap transition-colors">
              <Undo2 className="w-4 h-4" /><span>{t.salesReturn}</span>
            </button>
            <button type="button" onClick={clearBill}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap transition-colors">
              <RotateCcw className="w-4 h-4" /><span>{t.clearBill}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-5 pb-16 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

        {/* ── LEFT: Bill History Panel ── */}
        <aside className="lg:col-span-3 flex flex-col gap-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-hidden">
          {/* Header */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden flex flex-col h-full">
            <div className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-light-primary" />
                <h2 className="font-headline text-title-sm text-light-on-surface">{t.myBills}</h2>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">({historyInvoices.length})</span>
              </div>
            </div>

            {/* Date Filter Tabs */}
            <div className="px-3 pt-3 pb-2 flex flex-col gap-2 border-b border-light-outline-variant">
              <div className="grid grid-cols-4 gap-1">
                {filterLabels.map(f => (
                  <button key={f.key} type="button" onClick={() => setBillFilter(f.key)}
                    className={`py-1.5 rounded-md font-body text-label-sm text-center transition-colors ${
                      billFilter === f.key
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-low'
                    }`}>
                    {f.label}
                  </button>
                ))}
              </div>
              {/* Custom date range (shown when 'all' is selected) */}
              {billFilter === 'all' && (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-light-on-surface-variant shrink-0" />
                    <span className="font-body text-body-xs text-light-on-surface-variant">{t.dateRange}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <input type="date" value={historyFromDate} onChange={e => setHistoryFromDate(e.target.value)}
                      className="text-xs rounded border border-light-outline-variant bg-light-surface px-2 py-1 text-light-on-surface" />
                    <input type="date" value={historyToDate} onChange={e => setHistoryToDate(e.target.value)}
                      className="text-xs rounded border border-light-outline-variant bg-light-surface px-2 py-1 text-light-on-surface" />
                  </div>
                </div>
              )}
            </div>

            {/* Invoice List */}
            <div className="flex-1 overflow-y-auto divide-y divide-light-outline-variant">
              {historyInvoices.length === 0 ? (
                <div className="p-6 text-center flex flex-col items-center gap-2 text-light-on-surface-variant">
                  <Receipt className="w-7 h-7 opacity-30" />
                  <p className="font-body text-body-sm">{t.noBills}</p>
                </div>
              ) : (
                historyInvoices.map(inv => {
                  const isMyBill = inv.billedBy === billerName;
                  return (
                    <button key={inv.id} type="button" onClick={() => openInvoicePreview(inv.id)}
                      className="w-full text-left px-3 py-2.5 hover:bg-light-surface-container-low transition-colors flex flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`font-mono text-mono-sm ${isMyBill ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'}`}>
                          {inv.id}
                        </span>
                        <span className={`font-mono text-mono-sm tabular-nums ${
                          inv.status === 'Returned' ? 'text-light-error' : inv.paymentMode === 'Credit' ? 'text-warning' : 'text-success'
                        }`}>
                          {formatINR(inv.grandTotal)}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface truncate">{inv.customerName}</p>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-body text-body-xs text-light-on-surface-variant">{inv.date}</span>
                        <span className={`font-body text-body-xs px-1.5 py-0.5 rounded-full ${
                          inv.status === 'Returned' ? 'bg-light-error-container text-light-error' :
                          inv.paymentMode === 'Credit' ? 'bg-warning-container text-on-warning-container' :
                          'bg-[#E8F5E9] text-[#1B5E20]'
                        }`}>
                          {inv.status === 'Returned' ? t.returned : inv.paymentMode}
                        </span>
                      </div>
                      {isMyBill && (
                        <span className="font-body text-body-xs text-light-primary/70">{t.billedBy} {inv.billedBy}</span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        {/* ── MIDDLE: Product Search + Bill Items ── */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Search & Quick Catalog */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="relative flex-1">
                <ScanBarcode className="w-5 h-5 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                <input ref={searchRef} type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary" />
              </div>
              <span className="px-2.5 py-2 rounded-sm bg-light-surface-container-low text-light-primary font-mono text-mono-sm shrink-0 text-center">F2</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {filteredCatalog.map(p => {
                const out = p.stock === 0;
                return (
                  <button key={p.id} type="button" onClick={() => addProductToBill(p.id)}
                    className={`text-left p-2.5 rounded-sm border transition-colors flex flex-col gap-1.5 ${
                      out ? 'border-light-error/40 bg-light-error-container/30' : 'border-light-outline-variant bg-light-surface hover:border-light-primary hover:bg-light-surface-container-low'
                    }`}>
                    {p.image && (
                      <div className="w-full h-20 rounded overflow-hidden bg-light-surface-container-low">
                        <img src={p.image} alt={p.name} className="w-full h-full object-contain" />
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">{p.id}</span>
                      <span className={`font-mono text-mono-sm tabular-nums shrink-0 ${out ? 'text-light-error' : 'text-success'}`}>
                        {out ? `0 ${t.stockLeft}` : `${p.stock} ${p.unit}`}
                      </span>
                    </div>
                    <p className="font-body text-label-sm text-light-on-surface line-clamp-1">{p.name}</p>
                    <p className="font-mono text-mono-sm text-light-primary tabular-nums">{formatINR(p.selling)} / {p.unit}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Bill Items */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col">
            <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface">{t.currentBillItems}</h2>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  · {billComputed.lines.length} {t.items}
                </span>
              </div>
              <span className="font-body text-body-sm text-light-on-surface-variant">{t.negativeStockBlocked}</span>
            </div>
            {billComputed.lines.length === 0 ? (
              <div className="p-10 text-center flex flex-col items-center gap-2">
                <ShoppingCart className="w-8 h-8 text-light-on-surface-variant" />
                <p className="font-body text-title-md text-light-on-surface">{t.noItems}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{t.startBilling}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                    <tr>
                      <th className="px-4 py-2.5 text-label-sm uppercase">{t.product}</th>
                      <th className="px-3 py-2.5 text-label-sm uppercase text-center">{t.qty}</th>
                      <th className="px-3 py-2.5 text-label-sm uppercase text-right">{t.rate}</th>
                      <th className="px-3 py-2.5 text-label-sm uppercase text-right">{t.disc}</th>
                      <th className="px-4 py-2.5 text-label-sm uppercase text-right">{t.total}</th>
                      <th className="px-2 py-2.5"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-body-sm">
                    {billComputed.lines.map((line, idx) => (
                      <tr key={line.productId} className="hover:bg-light-surface-container-low/40">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            {line.prod.image && (
                              <img src={line.prod.image} alt={line.prod.name}
                                className="w-10 h-10 rounded object-contain border border-light-outline-variant bg-light-surface-container-low shrink-0" />
                            )}
                            <div>
                              <p className="font-body text-label-md text-light-on-surface">{line.prod.name}</p>
                              <p className="font-mono text-mono-sm text-light-on-surface-variant">{line.productId} · {line.prod.gst}% GST</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <div className="inline-flex items-center border border-light-outline-variant rounded-sm bg-light-surface">
                            <button type="button" aria-label={t.decrease} onClick={() => updateLineQty(idx, -1)} className="w-7 h-7 flex items-center justify-center hover:bg-light-surface-container">−</button>
                            <span className="w-8 text-center font-mono text-mono-sm tabular-nums">{line.qty}</span>
                            <button type="button" aria-label={t.increase} onClick={() => updateLineQty(idx, 1)} className="w-7 h-7 flex items-center justify-center hover:bg-light-surface-container">+</button>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <input type="number" value={line.rate} onChange={e => updateLineRate(idx, e.target.value)}
                            className="w-20 text-right rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-mono-sm tabular-nums focus:border-light-primary" />
                        </td>
                        <td className="px-3 py-3 text-right">
                          <input type="number" min="0" max="50" value={line.discPct} onChange={e => updateLineDisc(idx, e.target.value)}
                            className="w-14 text-right rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-mono-sm tabular-nums focus:border-light-primary" />
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-mono-md text-light-on-surface font-semibold tabular-nums whitespace-nowrap">
                          {formatINR(line.total)}
                        </td>
                        <td className="px-2 py-3 text-center">
                          <button type="button" aria-label={t.remove} onClick={() => removeLine(idx)}
                            className="p-1.5 rounded-sm text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/40 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {billComputed.hasGuardrailAlert && (
            <div className="bg-warning-container border border-warning/30 rounded p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-on-warning-container shrink-0" />
                <p className="font-body text-body-sm text-on-warning-container">
                  <strong>{t.ownerAlert}</strong> {t.ownerAlertMsg}
                </p>
              </div>
              <span className="font-mono text-mono-sm text-on-warning-container shrink-0">{t.logged}</span>
            </div>
          )}
        </div>

        {/* ── RIGHT: Customer + Payment Summary ── */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Customer Details */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-light-on-surface">{t.customerDetails}</h2>
              <button type="button" onClick={() => setShowNewCustomerModal(true)} className="text-label-sm text-light-primary hover:underline">
                {t.newCustomer}
              </button>
            </div>
            <select value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)}
              className="w-full rounded-sm border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface px-3 py-2 focus:border-light-primary">
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.type})</option>)}
            </select>
            {customer && (
              <div className="bg-light-surface-container-low rounded-sm p-3 flex flex-col gap-1.5 text-body-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-light-on-surface-variant">{t.typePhone}</span>
                  <span className="font-mono text-mono-sm text-light-on-surface text-right">{customer.type} · {customer.phone}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-light-on-surface-variant">GSTIN</span>
                  <span className="font-mono text-mono-sm text-light-on-surface text-right">{customer.gstin}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-light-on-surface-variant">{t.outstanding}</span>
                  <span className="font-mono text-mono-sm text-warning tabular-nums">{formatINR(customer.due)}</span>
                </div>
              </div>
            )}
          </section>

          {/* Bill & Payment Summary */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-light-on-surface">{t.billPaySummary}</h2>
              {/* No-GST toggle */}
              <button
                type="button"
                onClick={() => setNoGst(v => !v)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-label-sm font-body border transition-colors ${
                  noGst
                    ? 'bg-warning/15 border-warning text-warning'
                    : 'bg-light-surface-container border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${noGst ? 'border-warning bg-warning' : 'border-light-outline-variant'}`}>
                  {noGst && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                </span>
                {t.noGstToggle}
              </button>
            </div>
            {noGst && (
              <p className="text-label-sm text-warning bg-warning/10 rounded px-3 py-1.5">{t.noGstLabel}</p>
            )}
            <div className="flex flex-col gap-2 text-body-sm">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">{t.taxableSubtotal}</span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{formatINR(billComputed.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">{t.itemDiscounts}</span>
                <span className="font-mono text-mono-md text-success tabular-nums">−{formatINR(billComputed.totalDisc)}</span>
              </div>
              {!noGst && (
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">CGST + SGST</span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{formatINR(billComputed.totalGst)}</span>
              </div>
              )}
              <div className="flex justify-between pt-2.5 border-t border-light-outline-variant items-baseline">
                <span className="font-headline text-title-md text-light-on-surface">{t.grandTotal}</span>
                <span className="font-headline text-headline-lg text-light-primary tabular-nums">{formatINR(billComputed.grandTotal)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-body text-label-sm text-light-on-surface-variant uppercase tracking-wider">{t.paymentMethod}</span>
              <div className="grid grid-cols-2 gap-2">
                {paymentMethods.map(({ mode, label, Icon }) => {
                  const active = paymentMode === mode;
                  return (
                    <button key={mode} type="button" onClick={() => { setPaymentMode(mode); setManualPaidOverride(false); }}
                      className={`px-3 py-2.5 rounded-sm font-body text-label-lg flex items-center justify-center gap-1.5 transition-colors ${
                        active ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary' : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                      }`}>
                      <Icon className="w-4 h-4" /><span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="pos-amount-paid" className="font-body text-label-sm text-light-on-surface-variant">{t.amountCollected}</label>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{t.balance} {formatINR(balanceDue)}</span>
              </div>
              <input id="pos-amount-paid" type="number" min="0" value={amountPaid}
                onChange={e => { setManualPaidOverride(true); setAmountPaid(Math.max(0, Number(e.target.value) || 0)); }}
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary" />
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button type="button" onClick={handleConfirmSale}
                className="w-full py-3 px-4 rounded-sm bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5" /><span>{t.confirmSale}</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => invoices[0] && openInvoicePreview(invoices[0].id)}
                  className="py-2 px-3 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-label-sm hover:bg-light-surface-container-low flex items-center justify-center gap-1.5">
                  <FileText className="w-4 h-4" /><span>{t.printPdf}</span>
                </button>
                <button type="button"
                  onClick={() => showToast(`WhatsApp invoice summary (${formatINR(billComputed.grandTotal)}) queued for ${customer.name}`)}
                  className="py-2 px-3 rounded-sm border border-success/20 bg-success-container text-on-success-container text-label-sm hover:opacity-90 flex items-center justify-center gap-1.5">
                  <Share2 className="w-4 h-4" /><span>{t.whatsappBill}</span>
                </button>
              </div>
            </div>
          </section>
        </aside>
      </main>

      {/* Sales Return Modal */}
      {showReturnModal && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface">{t.processSalesReturn}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{t.returnsQtyToStock}</p>
              </div>
              <button type="button" aria-label={t.close} onClick={() => setShowReturnModal(false)} className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-body-sm">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">{t.selectInvoice}</span>
                <select value={returnInvoiceId} onChange={e => setReturnInvoiceId(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono">
                  {invoices.filter(i => i.status !== 'Returned').map(i => (
                    <option key={i.id} value={i.id}>{i.id} · {i.customerName} ({formatINR(i.grandTotal)})</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">{t.returnReason}</span>
                <input type="text" value={returnReason} onChange={e => setReturnReason(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2" />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button type="button" onClick={() => setShowReturnModal(false)} className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-label-sm">{t.cancel}</button>
              <button type="button" onClick={() => { if (returnInvoiceId) { createSalesReturn(returnInvoiceId, returnReason); setShowReturnModal(false); } }}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm">{t.confirmReturn}</button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Add Customer Modal */}
      {showNewCustomerModal && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateCustomer} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface">{t.quickAddCustomer}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{t.addsToBillInstantly}</p>
              </div>
              <button type="button" aria-label={t.close} onClick={() => setShowNewCustomerModal(false)} className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-body-sm">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">{t.companyName}</span>
                <input type="text" required value={newCustName} onChange={e => setNewCustName(e.target.value)} placeholder={t.exampleCompany}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">{t.customerType}</span>
                  <select value={newCustType} onChange={e => setNewCustType(e.target.value as 'B2B' | 'B2C')} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2">
                    <option value="B2B">B2B (GST)</option>
                    <option value="B2C">{t.b2cRetail}</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">{t.phone}</span>
                  <input type="text" value={newCustPhone} onChange={e => setNewCustPhone(e.target.value)} placeholder="+91 98450..."
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono" />
                </label>
              </div>
              {newCustType === 'B2B' && (
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">GSTIN</span>
                  <input type="text" value={newCustGstin} onChange={e => setNewCustGstin(e.target.value)} placeholder="29AABCS1429B1Z5"
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono uppercase" />
                </label>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button type="button" onClick={() => setShowNewCustomerModal(false)} className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-label-sm">{t.cancel}</button>
              <button type="submit" className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm">{t.saveCustomer}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
