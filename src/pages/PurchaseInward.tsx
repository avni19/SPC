import React, { useMemo, useState } from 'react';
import { Paperclip, PackageCheck, Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { formatINR } from '../utils/format';

interface GrnLine {
  productId: string;
  name: string;
  ordered: number;
  received: number;
  damaged: number;
  cost: number;
  gst: number;
  unit: string;
}

const L = {
  en: {
    title: 'Purchase & Inward',
    subtitle: 'Stock only increases on confirmed GRN, not on creating a PO',
    tabGrn: 'Goods Receipt (GRN)',
    tabPo: 'Open POs',
    tabReturns: 'Supplier Returns',
    confirmGrn: 'Confirm Receipt & Add Stock',
    newPo: 'New PO',
    newReturn: 'New Return',
    cancel: 'Cancel',
    savePo: 'Save PO',
    saveReturn: 'Issue Debit Note',
    newGrn: 'New Goods Receipt',
    linkedPo: 'Linked to purchase order',
    draft: 'Draft · Stock not yet added',
    supplier: 'Supplier',
    supplierInvoice: 'Supplier Invoice #',
    poRef: 'PO Reference',
    invoiceDate: 'Invoice Date',
    receiptDate: 'Receipt Date',
    receivedBy: 'Received By',
    receivedQtyTitle: 'Received Quantities & Inspection',
    receivedQtyDesc: 'Partial receipts supported — only sellable received qty goes to stock',
    lineItems: 'line items',
    productSku: 'Product / SKU',
    ordered: 'Ordered',
    received: 'Received',
    damaged: 'Damaged',
    costPerUnit: 'Cost per Unit (₹)',
    lineTotal: 'Line Total (₹)',
    partial: 'Partial receipt',
    recentInwardTitle: 'Recent Goods Inward Ledger',
    auditLock: 'Audit Lock',
    receivedByLabel: 'received by',
    confirmed: 'Confirmed · Stock Added',
    supplierSummary: 'Supplier Summary',
    supplierGstin: 'Supplier GSTIN',
    currentDue: 'Current Outstanding Due',
    valuationTitle: 'Inward Valuation & Payment',
    taxablePurchase: 'Taxable Purchase Value',
    inputGst: 'Input GST',
    freight: 'Freight / Transport (₹)',
    totalInvoice: 'Total Invoice Value',
    paymentStatus: 'Payment Status',
    pendingCredit: 'Pending (Credit)',
    partialPaid: 'Partial Payment',
    paid: 'Paid',
    paymentMethod: 'Method',
    attached: 'attached',
    view: 'View',
    openPoTitle: 'Open Purchase Orders',
    openPoDesc: 'POs are non-stock commitments until goods are physically received and confirmed',
    poNumber: 'PO Number',
    expectedDate: 'Expected Date',
    poValue: 'PO Value',
    status: 'Status',
    action: 'Action',
    receiveGoods: 'Receive Goods',
    done: 'Done',
    returnsTitle: 'Supplier Returns & Transit Damage',
    returnsDesc: 'Creates a debit note against supplier payable and logs an audit entry',
    loggedBy: 'logged by',
    debit: 'Debit',
    createPoModal: 'Create Purchase Order',
    product: 'Product',
    orderQty: 'Order Quantity',
    expectedDateLabel: 'Expected Date',
    returnModal: 'Log Supplier Debit Note',
    returnQty: 'Return Quantity',
    debitAmount: 'Debit Amount (₹)',
    reason: 'Reason',
    toastPoLoaded: 'loaded into GRN form',
    toastMinQty: 'Enter at least 1 received quantity before confirming',
    toastPdfPreview: 'Supplier invoice PDF preview opened',
  },
  hi: {
    title: 'खरीद और माल आवक',
    subtitle: 'स्टॉक केवल पुष्टि की गई माल प्राप्ति (GRN) पर बढ़ता है, PO बनाने पर नहीं',
    tabGrn: 'माल प्राप्ति (GRN)',
    tabPo: 'खुले PO',
    tabReturns: 'वापसी और क्षतिग्रस्त',
    confirmGrn: 'प्राप्ति पुष्टि करें और स्टॉक जोड़ें',
    newPo: 'PO बनाएं',
    newReturn: 'आपूर्तिकर्ता वापसी दर्ज करें',
    cancel: 'रद्द करें',
    savePo: 'PO सहेजें',
    saveReturn: 'डेबिट नोट जारी करें',
    newGrn: 'नई माल प्राप्ति',
    linkedPo: 'खरीद आदेश से जुड़ा',
    draft: 'ड्राफ्ट · स्टॉक अभी नहीं जोड़ा',
    supplier: 'आपूर्तिकर्ता',
    supplierInvoice: 'आपूर्तिकर्ता इनवॉइस #',
    poRef: 'PO संदर्भ',
    invoiceDate: 'इनवॉइस तारीख',
    receiptDate: 'माल प्राप्ति तारीख',
    receivedBy: 'कर्मचारी द्वारा प्राप्त',
    receivedQtyTitle: 'प्राप्त मात्राएं और निरीक्षण',
    receivedQtyDesc: 'आंशिक प्राप्तियां समर्थित हैं — केवल बिक्री योग्य प्राप्त मात्रा स्टॉक में जाती है',
    lineItems: 'लाइन आइटम',
    productSku: 'उत्पाद / SKU',
    ordered: 'ऑर्डर',
    received: 'प्राप्त',
    damaged: 'क्षतिग्रस्त',
    costPerUnit: 'प्रति इकाई लागत (₹)',
    lineTotal: 'लाइन कुल (₹)',
    partial: 'आंशिक प्राप्ति',
    recentInwardTitle: 'हाल की माल आवक खाता',
    auditLock: 'ऑडिट लॉक',
    receivedByLabel: 'द्वारा प्राप्त',
    confirmed: 'पुष्टि हुई · स्टॉक जोड़ा',
    supplierSummary: 'आपूर्तिकर्ता सारांश',
    supplierGstin: 'आपूर्तिकर्ता GSTIN',
    currentDue: 'मौजूदा देय राशि',
    valuationTitle: 'आवक मूल्यांकन और भुगतान',
    taxablePurchase: 'कर योग्य खरीद मूल्य',
    inputGst: 'इनपुट GST',
    freight: 'माल भाड़ा / परिवहन (₹)',
    totalInvoice: 'कुल इनवॉइस मूल्य',
    paymentStatus: 'भुगतान स्थिति',
    pendingCredit: 'बाकी (क्रेडिट)',
    partialPaid: 'आंशिक भुगतान',
    paid: 'पूरा भुगतान',
    paymentMethod: 'विधि',
    attached: 'संलग्न',
    view: 'देखें',
    openPoTitle: 'खुले खरीद आदेश',
    openPoDesc: 'PO गैर-स्टॉक प्रतिबद्धताएं हैं जब तक माल शारीरिक रूप से प्राप्त और पुष्टि नहीं हो जाता',
    poNumber: 'PO नंबर',
    expectedDate: 'अपेक्षित तारीख',
    poValue: 'PO मूल्य',
    status: 'स्थिति',
    action: 'कार्रवाई',
    receiveGoods: 'माल प्राप्त करें',
    done: 'पूर्ण',
    returnsTitle: 'आपूर्तिकर्ता वापसी और पारगमन में क्षतिग्रस्त',
    returnsDesc: 'आपूर्तिकर्ता देय के विरुद्ध डेबिट नोट बनाता है और ऑडिट प्रविष्टि दर्ज करता है',
    loggedBy: 'द्वारा दर्ज',
    debit: 'डेबिट',
    createPoModal: 'खरीद आदेश बनाएं',
    product: 'उत्पाद',
    orderQty: 'ऑर्डर मात्रा',
    expectedDateLabel: 'अपेक्षित तारीख',
    returnModal: 'आपूर्तिकर्ता डेबिट नोट दर्ज करें',
    returnQty: 'वापसी मात्रा',
    debitAmount: 'डेबिट राशि (₹)',
    reason: 'कारण',
    toastPoLoaded: 'माल प्राप्ति फॉर्म में लोड किया',
    toastMinQty: 'पुष्टि करने से पहले कम से कम 1 प्राप्त मात्रा दर्ज करें',
    toastPdfPreview: 'आपूर्तिकर्ता इनवॉइस PDF पूर्वावलोकन खुला',
  },
};

export const PurchaseInward: React.FC = () => {
  const {
    suppliers,
    products,
    purchaseOrders,
    grns,
    supplierReturns,
    nextGrnSeq,
    confirmGRN,
    createPurchaseOrder,
    logSupplierReturn,
    selectedPoForGrn,
    setSelectedPoForGrn,
    showToast,
    currentUser,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'grn' | 'po' | 'returns'>('grn');
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? 'SUP-01');
  const [supplierInvoiceNo, setSupplierInvoiceNo] = useState('');
  const [poRef, setPoRef] = useState(selectedPoForGrn || '');
  const today = new Date().toISOString().slice(0, 10);
  const [invoiceDate, setInvoiceDate] = useState(today);
  const [receiptDate, setReceiptDate] = useState(today);
  const [freight, setFreight] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState<'Pending Credit' | 'Partial' | 'Paid'>('Pending Credit');
  const [paymentMethod, setPaymentMethod] = useState<'Bank NEFT' | 'UPI' | 'Cash'>('Bank NEFT');

  const [grnLines, setGrnLines] = useState<GrnLine[]>([]);
  const [isConfirming, setIsConfirming] = useState(false);

  const [showPoModal, setShowPoModal] = useState(false);
  const [newPoSupId, setNewPoSupId] = useState(suppliers[0]?.id ?? 'SUP-01');
  const [newPoProdId, setNewPoProdId] = useState(products[0]?.id ?? 'SPC-CS-001');
  const [newPoQty, setNewPoQty] = useState(20);
  const [newPoDate, setNewPoDate] = useState('30 Dec 2026');

  const [showReturnModal, setShowReturnModal] = useState(false);
  const [retSupName, setRetSupName] = useState(suppliers[0]?.name ?? '');
  const [retProdName, setRetProdName] = useState(products[0]?.name ?? '');
  const [retQty, setRetQty] = useState(2);
  const [retReason, setRetReason] = useState('');
  const [retAmt, setRetAmt] = useState(0);

  const { lang } = useLanguage();
  const t = L[lang];

  const supplier = suppliers.find((s) => s.id === supplierId) ?? suppliers[0];

  const totals = useMemo(() => {
    let taxable = 0;
    let gst = 0;
    grnLines.forEach((l) => {
      const lineTaxable = l.received * l.cost;
      taxable += lineTaxable;
      gst += lineTaxable * (l.gst / 100);
    });
    return {
      taxable,
      gst,
      grand: Math.round(taxable + gst + Math.max(0, freight)),
    };
  }, [grnLines, freight]);

  const updateLine = (idx: number, field: 'received' | 'damaged', val: string) => {
    const num = Math.max(0, Number(val) || 0);
    setGrnLines((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, [field]: field === 'received' ? Math.min(l.ordered, num) : num } : l))
    );
  };

  const loadPoIntoGrn = (poId: string) => {
    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po) return;
    setSelectedPoForGrn(po.id);
    setPoRef(po.id);
    setSupplierId(po.supplierId);
    setGrnLines(
      po.items.map((it) => ({
        productId: it.productId,
        name: it.name,
        ordered: it.ordered,
        received: it.ordered,
        damaged: 0,
        cost: it.cost,
        gst: it.gst,
        unit: it.unit,
      }))
    );
    setActiveTab('grn');
    showToast(`${po.id} ${t.toastPoLoaded}`);
  };

  const handleConfirmGrn = () => {
    if (isConfirming) return;
    const totalRecv = grnLines.reduce((acc, l) => acc + l.received, 0);
    if (totalRecv <= 0) {
      showToast(t.toastMinQty, 'warning');
      return;
    }
    setIsConfirming(true);
    confirmGRN({
      poRef,
      supplierId,
      supplierInvoiceNo,
      invoiceDate,
      receiptDate,
      receivedBy: currentUser?.name ?? '',
      freight,
      paymentStatus,
      paymentMethod,
      attachmentName: '',
      lines: grnLines.map((l) => ({
        productId: l.productId,
        ordered: l.ordered,
        received: l.received,
        damaged: l.damaged,
        cost: l.cost,
        gst: l.gst,
      })),
    });
    setIsConfirming(false);
  };

  const openPoCount = purchaseOrders.filter((p) => p.status !== 'Received').length;
  const currentGrnLabel = `GRN-2026-${nextGrnSeq}`;

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {t.title}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {t.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Purchase workflow tabs"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant"
          >
            {(
              [
                ['grn', t.tabGrn],
                ['po', `${t.tabPo} (${openPoCount})`],
                ['returns', t.tabReturns],
              ] as ['grn' | 'po' | 'returns', string][]
            ).map(([key, label]) => (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={activeTab === key}
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 rounded-sm font-body text-label-sm whitespace-nowrap transition-colors ${
                  activeTab === key
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6 pb-16 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        {/* PANEL 1: GRN */}
        {activeTab === 'grn' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 flex flex-col gap-5">
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      {t.newGrn} · <span className="font-mono text-light-primary">{currentGrnLabel}</span>
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {t.linkedPo} <span className="font-mono">{poRef}</span>
                    </p>
                  </div>
                  <span className="font-body text-label-sm text-warning">
                    {t.draft}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-body-sm">
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">{t.supplier}</span>
                    <select
                      value={supplierId}
                      onChange={(e) => setSupplierId(e.target.value)}
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                    >
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">{t.supplierInvoice}</span>
                    <input
                      type="text"
                      value={supplierInvoiceNo}
                      onChange={(e) => setSupplierInvoiceNo(e.target.value)}
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">{t.poRef}</span>
                    <input
                      type="text"
                      value={poRef}
                      onChange={(e) => setPoRef(e.target.value)}
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">{t.invoiceDate}</span>
                    <input
                      type="date"
                      value={invoiceDate}
                      onChange={(e) => setInvoiceDate(e.target.value)}
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">{t.receiptDate}</span>
                    <input
                      type="date"
                      value={receiptDate}
                      onChange={(e) => setReceiptDate(e.target.value)}
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">{t.receivedBy}</span>
                    <input
                      type="text"
                      value={currentUser?.name ?? ''}
                      readOnly
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-light-on-surface-variant"
                    />
                  </label>
                </div>
              </section>

              {/* Received Items Table */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
                <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      {t.receivedQtyTitle}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {t.receivedQtyDesc}
                    </p>
                  </div>
                  <span className="font-mono text-mono-sm text-light-primary">
                    {grnLines.length} {t.lineItems}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                      <tr>
                        <th className="px-4 py-2.5 text-label-sm uppercase">{t.productSku}</th>
                        <th className="px-3 py-2.5 text-label-sm uppercase text-center">{t.ordered}</th>
                        <th className="px-3 py-2.5 text-label-sm uppercase text-center">{t.received}</th>
                        <th className="px-3 py-2.5 text-label-sm uppercase text-center">{t.damaged}</th>
                        <th className="px-3 py-2.5 text-label-sm uppercase text-right">{t.costPerUnit}</th>
                        <th className="px-3 py-2.5 text-label-sm uppercase text-right">GST</th>
                        <th className="px-4 py-2.5 text-label-sm uppercase text-right">{t.lineTotal}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant text-body-sm">
                      {grnLines.map((item, idx) => {
                        const taxable = item.received * item.cost;
                        const total = taxable * (1 + item.gst / 100);
                        const partial = item.received < item.ordered;
                        return (
                          <tr key={item.productId} className="hover:bg-light-surface-container-low/40">
                            <td className="px-4 py-3">
                              <p className="font-body text-title-md text-light-on-surface">{item.name}</p>
                              <p className="font-mono text-mono-sm text-light-on-surface-variant">
                              {item.productId} {partial ? `· ${t.partial}` : ''}
                              </p>
                            </td>
                            <td className="px-3 py-3 text-center font-mono tabular-nums whitespace-nowrap">
                              {item.ordered} {item.unit}
                            </td>
                            <td className="px-3 py-3 text-center">
                              <input
                                type="number"
                                min="0"
                                max={item.ordered}
                                value={item.received}
                                onChange={(e) => updateLine(idx, 'received', e.target.value)}
                                className="w-20 text-center rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-mono-sm tabular-nums focus:border-light-primary"
                              />
                            </td>
                            <td className="px-3 py-3 text-center">
                              <input
                                type="number"
                                min="0"
                                max={item.ordered}
                                value={item.damaged}
                                onChange={(e) => updateLine(idx, 'damaged', e.target.value)}
                                className="w-16 text-center rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-mono-sm tabular-nums focus:border-light-primary"
                              />
                            </td>
                            <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                              {formatINR(item.cost)}
                            </td>
                            <td className="px-3 py-3 text-right font-mono text-light-on-surface-variant tabular-nums">
                              {item.gst}%
                            </td>
                            <td className="px-4 py-3 text-right font-mono font-semibold text-light-on-surface tabular-nums whitespace-nowrap">
                              {formatINR(total)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Recent GRN History */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
                <div className="p-4 border-b border-light-outline-variant flex items-center justify-between">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {t.recentInwardTitle}
                  </h2>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">{t.auditLock}</span>
                </div>
                <div className="divide-y divide-light-outline-variant text-body-sm">
                  {grns.map((rec) => (
                    <div
                      key={rec.id}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-body text-title-md text-light-on-surface">
                          {rec.id} · {rec.supplierName}
                        </p>
                        <p className="text-body-sm text-light-on-surface-variant">
                          {rec.receivedBy} {t.receivedByLabel} · {rec.summary}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
                          {formatINR(rec.grandTotal)}
                        </p>
                        <span className="text-label-sm text-success">{t.confirmed}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* RIGHT 4 COLS */}
            <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-2 text-body-sm">
                <h2 className="font-headline text-headline-md text-light-on-surface">{t.supplierSummary}</h2>
                {supplier && (
                  <div className="bg-light-surface-container-low rounded-sm p-3 flex flex-col gap-1.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">{t.supplierGstin}</span>
                      <span className="font-mono text-mono-sm text-light-on-surface">
                        {supplier.gstin}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-light-on-surface-variant">{t.currentDue}</span>
                      <span className="font-mono text-mono-sm text-warning tabular-nums">
                        {formatINR(supplier.due)}
                      </span>
                    </div>
                  </div>
                )}
              </section>

              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {t.valuationTitle}
                </h2>

                <div className="flex flex-col gap-2 text-body-sm">
                  <div className="flex justify-between">
                    <span className="text-light-on-surface-variant">{t.taxablePurchase}</span>
                    <span className="font-mono text-mono-md tabular-nums">
                      {formatINR(totals.taxable)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-light-on-surface-variant">{t.inputGst} (18%)</span>
                    <span className="font-mono text-mono-md tabular-nums">{formatINR(totals.gst)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="freight-cost" className="text-light-on-surface-variant">
                      {t.freight}
                    </label>
                    <input
                      id="freight-cost"
                      type="number"
                      min="0"
                      value={freight}
                      onChange={(e) => setFreight(Math.max(0, Number(e.target.value) || 0))}
                      className="w-24 text-right rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-mono-sm tabular-nums"
                    />
                  </div>
                  <div className="flex justify-between pt-2.5 border-t border-light-outline-variant items-baseline">
                    <span className="font-headline text-title-md text-light-on-surface">
                      {t.totalInvoice}
                    </span>
                    <span className="font-headline text-headline-lg text-light-primary tabular-nums">
                      {formatINR(totals.grand)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-body-sm">
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">{t.paymentStatus}</span>
                    <select
                      value={paymentStatus}
                      onChange={(e) =>
                        setPaymentStatus(e.target.value as 'Pending Credit' | 'Partial' | 'Paid')
                      }
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-2.5 py-2"
                    >
                      <option value="Pending Credit">{t.pendingCredit}</option>
                      <option value="Partial">{t.partialPaid}</option>
                      <option value="Paid">{t.paid}</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">{t.paymentMethod}</span>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as 'Bank NEFT' | 'UPI' | 'Cash')
                      }
                      className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-2.5 py-2"
                    >
                      <option value="Bank NEFT">Bank NEFT</option>
                      <option value="UPI">UPI</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </label>
                </div>

                <div className="border border-dashed border-light-outline-variant rounded-sm p-3 bg-light-surface flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Paperclip className="w-4 h-4 text-light-primary shrink-0" />
                    <span className="text-body-sm text-light-on-surface-variant truncate">
                      {supplierInvoiceNo ? `${supplierInvoiceNo}.pdf ${t.attached}` : t.attached}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast(t.toastPdfPreview)}
                    className="text-label-sm text-light-primary shrink-0 hover:underline"
                  >
                    {t.view}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmGrn}
                  disabled={isConfirming}
                  className="w-full py-3 px-4 rounded-sm bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <PackageCheck className="w-5 h-5" />
                  <span>{t.confirmGrn}</span>
                </button>
              </section>
            </aside>
          </div>
        )}

        {/* PANEL 2: Open POs */}
        {activeTab === 'po' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
            <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {t.openPoTitle}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.openPoDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPoModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{t.newPo}</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3 text-label-sm uppercase">{t.poNumber}</th>
                    <th className="px-4 py-3 text-label-sm uppercase">{t.supplier}</th>
                    <th className="px-3 py-3 text-label-sm uppercase">{t.expectedDate}</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">{t.poValue}</th>
                    <th className="px-3 py-3 text-label-sm uppercase">{t.status}</th>
                    <th className="px-4 py-3 text-label-sm uppercase text-right">{t.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-sm">
                  {purchaseOrders.map((po) => (
                    <tr key={po.id} className="hover:bg-light-surface-container-low/50">
                      <td className="px-4 py-3 font-mono text-mono-sm text-light-primary">{po.id}</td>
                      <td className="px-4 py-3 font-body text-title-md">{po.supplierName}</td>
                      <td className="px-3 py-3 font-mono whitespace-nowrap">{po.expectedDate}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatINR(po.value)}
                      </td>
                      <td
                        className={`px-3 py-3 font-body text-label-sm ${
                          po.status === 'Received'
                            ? 'text-success'
                            : po.status === 'Awaiting Receipt'
                            ? 'text-warning'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {po.status}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {po.status !== 'Received' ? (
                          <button
                            type="button"
                            onClick={() => loadPoIntoGrn(po.id)}
                            className="px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
                          >
                            {t.receiveGoods}
                          </button>
                        ) : (
                          <span className="text-body-sm text-light-on-surface-variant">{t.done}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* PANEL 3: Returns & Damaged */}
        {activeTab === 'returns' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {t.returnsTitle}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.returnsDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReturnModal(true)}
                className="px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                {t.newReturn}
              </button>
            </div>
            <div className="divide-y divide-light-outline-variant text-body-sm">
              {supplierReturns.map((ret) => (
                <div key={ret.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-body text-title-md text-light-on-surface">
                      {ret.id} · {ret.supplierName}
                    </p>
                    <p className="text-body-sm text-light-on-surface-variant">
                      {ret.qty} {ret.unit} {ret.productName} · {ret.reason} · {ret.loggedBy} {t.loggedBy}
                    </p>
                  </div>
                  <span className="font-mono text-mono-sm font-semibold text-light-error tabular-nums">
                    −{formatINR(ret.debitAmount)} {t.debit}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Create PO Modal */}
      {showPoModal && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                {t.createPoModal}
              </h3>
              <button
                type="button"
                onClick={() => setShowPoModal(false)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-body-sm">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">{t.supplier}</span>
                <select
                  value={newPoSupId}
                  onChange={(e) => setNewPoSupId(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">{t.product}</span>
                <select
                  value={newPoProdId}
                  onChange={(e) => setNewPoProdId(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">{t.orderQty}</span>
                  <input
                    type="number"
                    min="1"
                    value={newPoQty}
                    onChange={(e) => setNewPoQty(Math.max(1, Number(e.target.value) || 1))}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">{t.expectedDateLabel}</span>
                  <input
                    type="text"
                    value={newPoDate}
                    onChange={(e) => setNewPoDate(e.target.value)}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                  />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setShowPoModal(false)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-label-sm"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  const sup = suppliers.find((s) => s.id === newPoSupId) ?? suppliers[0];
                  const prod = products.find((p) => p.id === newPoProdId) ?? products[0];
                  createPurchaseOrder({
                    supplierId: sup.id,
                    supplierName: sup.name,
                    expectedDate: newPoDate,
                    value: Math.round(newPoQty * prod.purchase * 1.18),
                    items: [
                      {
                        productId: prod.id,
                        name: prod.name,
                        ordered: newPoQty,
                        cost: prod.purchase,
                        gst: prod.gst,
                        unit: prod.unit,
                      },
                    ],
                  });
                  setShowPoModal(false);
                }}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                {t.savePo}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Log Supplier Return Modal */}
      {showReturnModal && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                {t.returnModal}
              </h3>
              <button
                type="button"
                onClick={() => setShowReturnModal(false)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-body-sm">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">{t.supplier}</span>
                <select
                  value={retSupName}
                  onChange={(e) => setRetSupName(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">{t.product}</span>
                <input
                  type="text"
                  value={retProdName}
                  onChange={(e) => setRetProdName(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">{t.returnQty}</span>
                  <input
                    type="number"
                    min="1"
                    value={retQty}
                    onChange={(e) => setRetQty(Math.max(1, Number(e.target.value) || 1))}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">{t.debitAmount}</span>
                  <input
                    type="number"
                    min="1"
                    value={retAmt}
                    onChange={(e) => setRetAmt(Math.max(1, Number(e.target.value) || 1))}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">{t.reason}</span>
                <input
                  type="text"
                  value={retReason}
                  onChange={(e) => setRetReason(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setShowReturnModal(false)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-label-sm"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  logSupplierReturn({
                    supplierName: retSupName,
                    productName: retProdName,
                    qty: retQty,
                    unit: 'pcs',
                    reason: retReason,
                    debitAmount: retAmt,
                    loggedBy: currentUser?.name ?? '',
                  });
                  setShowReturnModal(false);
                }}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                {t.saveReturn}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
