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
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PaymentMethod } from '../types';
import { formatINR } from '../utils/format';

interface BillLine {
  productId: string;
  qty: number;
  rate: number;
  discPct: number;
}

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
  } = useStore();

  const searchRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id ?? 'CUS-0104');
  const [paymentMode, setPaymentMode] = useState<PaymentMethod>('UPI');
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [manualPaidOverride, setManualPaidOverride] = useState(false);

  const [billLines, setBillLines] = useState<BillLine[]>([
    { productId: 'SPC-CS-001', qty: 2, rate: 3578, discPct: 0 },
    { productId: 'SPC-PU-008', qty: 15, rate: 80, discPct: 5 },
    { productId: 'SPC-PS-014', qty: 3, rate: 1200, discPct: 0 },
  ]);

  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnReason, setReturnReason] = useState('Wrong bore size ordered');
  const [returnInvoiceId, setReturnInvoiceId] = useState(invoices[0]?.id ?? '');

  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustType, setNewCustType] = useState<'B2B' | 'B2C'>('B2B');
  const [newCustGstin, setNewCustGstin] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.barcode.includes(q) ||
          p.hsn.includes(q)
      )
      .slice(0, 8);
  }, [products, searchQuery]);

  const customer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? customers[0],
    [customers, selectedCustomerId]
  );

  const billComputed = useMemo(() => {
    let subtotal = 0;
    let totalDisc = 0;
    let totalGst = 0;
    let hasGuardrailAlert = false;

    const lines = billLines
      .map((line) => {
        const prod = products.find((p) => p.id === line.productId);
        if (!prod) return null;
        if (line.discPct > 10 || line.rate < prod.minSelling) {
          hasGuardrailAlert = true;
        }
        const gross = line.qty * line.rate;
        const discAmt = gross * (line.discPct / 100);
        const taxable = gross - discAmt;
        const gstAmt = taxable * (prod.gst / 100);
        const total = taxable + gstAmt;

        subtotal += gross;
        totalDisc += discAmt;
        totalGst += gstAmt;

        return { ...line, prod, gross, discAmt, taxable, gstAmt, total };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const grandTotal = Math.round(subtotal - totalDisc + totalGst);
    return { lines, subtotal, totalDisc, totalGst, grandTotal, hasGuardrailAlert };
  }, [billLines, products]);

  useEffect(() => {
    if (!manualPaidOverride) {
      setAmountPaid(paymentMode === 'Credit' ? 0 : billComputed.grandTotal);
    }
  }, [billComputed.grandTotal, paymentMode, manualPaidOverride]);

  const balanceDue = Math.max(0, billComputed.grandTotal - amountPaid);

  const addProductToBill = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    if (prod.stock === 0) {
      showToast(`Blocked: ${prod.name} is out of stock (0 ${prod.unit}). Owner override required.`, 'error');
      return;
    }
    setBillLines((prev) => {
      const existing = prev.find((l) => l.productId === productId);
      if (existing) {
        if (existing.qty + 1 > prod.stock) {
          showToast(`Negative stock prevented: Only ${prod.stock} ${prod.unit} available.`, 'warning');
          return prev;
        }
        return prev.map((l) => (l.productId === productId ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { productId, qty: 1, rate: prod.selling, discPct: 0 }];
    });
  };

  const updateLineQty = (idx: number, delta: number) => {
    setBillLines((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      const prod = products.find((p) => p.id === target.productId);
      if (!prod) return prev;
      const nextQty = target.qty + delta;
      if (nextQty <= 0) {
        return prev.filter((_, i) => i !== idx);
      }
      if (nextQty > prod.stock) {
        showToast(`Negative stock prevented: Max ${prod.stock} ${prod.unit} available for ${prod.name}`, 'warning');
        return prev;
      }
      return prev.map((l, i) => (i === idx ? { ...l, qty: nextQty } : l));
    });
  };

  const updateLineRate = (idx: number, val: string) => {
    const rate = Math.max(1, Number(val) || 0);
    setBillLines((prev) => prev.map((l, i) => (i === idx ? { ...l, rate } : l)));
  };

  const updateLineDisc = (idx: number, val: string) => {
    const discPct = Math.max(0, Math.min(50, Number(val) || 0));
    setBillLines((prev) => prev.map((l, i) => (i === idx ? { ...l, discPct } : l)));
  };

  const removeLine = (idx: number) => {
    setBillLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const clearBill = () => {
    setBillLines([]);
    setManualPaidOverride(false);
    showToast('Bill cleared');
  };

  const handleConfirmSale = () => {
    if (billComputed.lines.length === 0) {
      showToast('Add at least one product before confirming sale', 'warning');
      return;
    }
    const created = createSaleInvoice({
      customerId: customer.id,
      items: billComputed.lines.map((l) => ({
        productId: l.productId,
        qty: l.qty,
        rate: l.rate,
        discPct: l.discPct,
      })),
      paymentMode,
      amountPaid,
      billedBy: 'Suresh Gowda',
    });
    if (created) {
      showToast(
        `Sale ${created.id} confirmed (${formatINR(created.grandTotal)} · ${paymentMode}). Stock updated & logged.`
      );
      setBillLines([]);
      setManualPaidOverride(false);
      openInvoicePreview(created.id);
    }
  };

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) {
      showToast('Enter customer name', 'warning');
      return;
    }
    const created = addCustomer({
      name: newCustName.trim(),
      contact: newCustName.trim(),
      phone: newCustPhone.trim() || '+91 98450 00000',
      address: 'Peenya Industrial Area, Bengaluru',
      type: newCustType,
      gstin: newCustType === 'B2B' ? newCustGstin.trim() || '29AABCS0000A1Z5' : 'Unregistered (B2C)',
      state: 'Karnataka (29)',
      due: 0,
    });
    setSelectedCustomerId(created.id);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustGstin('');
    setShowNewCustomerModal(false);
  };

  const currentInvLabel = `INV-2026-${String(nextInvoiceSeq).padStart(4, '0')}`;

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Sales &amp; Billing (POS)
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Invoice <span className="font-mono text-mono-sm text-light-primary">{currentInvLabel}</span> · 25 Dec 2026 · Billed by{' '}
              <span className="font-semibold text-light-on-surface">Suresh Gowda</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openInvoicePreview(invoices[0].id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Last Invoice</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setReturnInvoiceId(invoices[0]?.id ?? '');
                setShowReturnModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap transition-colors"
            >
              <Undo2 className="w-4 h-4" />
              <span>Sales Return</span>
            </button>
            <button
              type="button"
              onClick={clearBill}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear Bill</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6 pb-16 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT 8 COLS */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Search & Quick Catalog */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="relative flex-1">
                <ScanBarcode className="w-5 h-5 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Scan barcode or search by product name, SKU, HSN (e.g., Piston, SPC-PU-008)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-sm border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
              <span className="px-2.5 py-2 rounded-sm bg-light-surface-container-low text-light-primary font-mono text-mono-sm shrink-0 text-center">
                F2 Search
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {filteredCatalog.map((p) => {
                const out = p.stock === 0;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addProductToBill(p.id)}
                    className={`text-left p-2.5 rounded-sm border transition-colors flex flex-col justify-between gap-1 ${
                      out
                        ? 'border-light-error/40 bg-light-error-container/30'
                        : 'border-light-outline-variant bg-light-surface hover:border-light-primary hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                        {p.id}
                      </span>
                      <span
                        className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                          out ? 'text-light-error' : 'text-success'
                        }`}
                      >
                        {out ? '0 left' : `${p.stock} ${p.unit}`}
                      </span>
                    </div>
                    <p className="font-body text-label-sm text-light-on-surface line-clamp-1">
                      {p.name}
                    </p>
                    <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {formatINR(p.selling)} / {p.unit}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Bill Items Table */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col">
            <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Current Bill Items
                </h2>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  · {billComputed.lines.length} item{billComputed.lines.length === 1 ? '' : 's'}
                </span>
              </div>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Negative stock blocked · Price &amp; discount edits logged
              </span>
            </div>

            {billComputed.lines.length === 0 ? (
              <div className="p-10 text-center flex flex-col items-center gap-2">
                <ShoppingCart className="w-8 h-8 text-light-on-surface-variant" />
                <p className="font-body text-title-md text-light-on-surface">
                  No items in this bill yet
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Tap any pneumatic part above or scan a barcode to start billing.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                    <tr>
                      <th className="px-4 py-2.5 text-label-sm uppercase">Product / HSN</th>
                      <th className="px-3 py-2.5 text-label-sm uppercase text-center">Qty</th>
                      <th className="px-3 py-2.5 text-label-sm uppercase text-right">Rate (₹)</th>
                      <th className="px-3 py-2.5 text-label-sm uppercase text-right">Disc %</th>
                      <th className="px-3 py-2.5 text-label-sm uppercase text-right">GST</th>
                      <th className="px-4 py-2.5 text-label-sm uppercase text-right">Total (₹)</th>
                      <th className="px-2 py-2.5 text-label-sm uppercase text-center">Del</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-body-sm">
                    {billComputed.lines.map((line, idx) => (
                      <tr key={line.productId} className="hover:bg-light-surface-container-low/40">
                        <td className="px-4 py-3">
                          <p className="font-body text-title-md text-light-on-surface">
                            {line.prod.name}
                          </p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            {line.productId} · HSN {line.prod.hsn} · Stock: {line.prod.stock}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <div className="inline-flex items-center border border-light-outline-variant rounded-sm bg-light-surface">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateLineQty(idx, -1)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-light-surface-container"
                            >
                              −
                            </button>
                            <span className="w-8 text-center font-mono text-mono-sm tabular-nums">
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateLineQty(idx, 1)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-light-surface-container"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <input
                            type="number"
                            value={line.rate}
                            onChange={(e) => updateLineRate(idx, e.target.value)}
                            className="w-20 text-right rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-mono-sm tabular-nums focus:border-light-primary"
                          />
                        </td>
                        <td className="px-3 py-3 text-right">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={line.discPct}
                            onChange={(e) => updateLineDisc(idx, e.target.value)}
                            className="w-16 text-right rounded-sm border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-mono-sm tabular-nums focus:border-light-primary"
                          />
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {line.prod.gst}%
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-mono-md text-light-on-surface font-semibold tabular-nums whitespace-nowrap">
                          {formatINR(line.total)}
                        </td>
                        <td className="px-2 py-3 text-center">
                          <button
                            type="button"
                            aria-label="Remove item"
                            onClick={() => removeLine(idx)}
                            className="p-1.5 rounded-sm text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/40 transition-colors"
                          >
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
                  <strong>Owner Alert Triggered:</strong> Item discount exceeds 10% or selling rate is below minimum threshold. This bill will be flagged in the Owner's Audit Log.
                </p>
              </div>
              <span className="font-mono text-mono-sm text-on-warning-container shrink-0">LOGGED</span>
            </div>
          )}
        </div>

        {/* RIGHT 4 COLS */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">
          {/* Customer Details */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Customer Details
              </h2>
              <button
                type="button"
                onClick={() => setShowNewCustomerModal(true)}
                className="text-label-sm text-light-primary hover:underline"
              >
                + New Customer
              </button>
            </div>

            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full rounded-sm border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface px-3 py-2 focus:border-light-primary"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.type})
                </option>
              ))}
            </select>

            {customer && (
              <div className="bg-light-surface-container-low rounded-sm p-3 flex flex-col gap-1.5 text-body-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-light-on-surface-variant">Type / Phone</span>
                  <span className="font-mono text-mono-sm text-light-on-surface text-right">
                    {customer.type} · {customer.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-light-on-surface-variant">GSTIN</span>
                  <span className="font-mono text-mono-sm text-light-on-surface text-right">
                    {customer.gstin}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-light-on-surface-variant">Prev. Outstanding</span>
                  <span className="font-mono text-mono-sm text-warning tabular-nums">
                    {formatINR(customer.due)}
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Bill & Payment Summary */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Bill &amp; Payment Summary
            </h2>

            <div className="flex flex-col gap-2 text-body-sm">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Taxable Subtotal</span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {formatINR(billComputed.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Item Discounts</span>
                <span className="font-mono text-mono-md text-success tabular-nums">
                  −{formatINR(billComputed.totalDisc)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">CGST (9%) + SGST (9%)</span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {formatINR(billComputed.totalGst)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-light-outline-variant items-baseline">
                <span className="font-headline text-title-md text-light-on-surface">Grand Total</span>
                <span className="font-headline text-headline-lg text-light-primary tabular-nums">
                  {formatINR(billComputed.grandTotal)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-body text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                Payment Method
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['UPI', 'UPI', QrCode],
                    ['Cash', 'Cash', Banknote],
                    ['Bank NEFT', 'Bank NEFT', Landmark],
                    ['Credit', 'Credit', CreditCard],
                  ] as const
                ).map(([mode, label, Icon]) => {
                  const active = paymentMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setPaymentMode(mode);
                        setManualPaidOverride(false);
                      }}
                      className={`px-3 py-2.5 rounded-sm font-body text-label-lg flex items-center justify-center gap-1.5 transition-colors ${
                        active
                          ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary'
                          : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="pos-amount-paid" className="font-body text-label-sm text-light-on-surface-variant">
                  Amount Collected Now (₹)
                </label>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Balance: {formatINR(balanceDue)}
                </span>
              </div>
              <input
                id="pos-amount-paid"
                type="number"
                min="0"
                value={amountPaid}
                onChange={(e) => {
                  setManualPaidOverride(true);
                  setAmountPaid(Math.max(0, Number(e.target.value) || 0));
                }}
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary"
              />
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleConfirmSale}
                className="w-full py-3 px-4 rounded-sm bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Confirm Sale &amp; Reduce Stock</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => openInvoicePreview(invoices[0].id)}
                  className="py-2 px-3 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-label-sm hover:bg-light-surface-container-low flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  <span>Print / PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      `WhatsApp invoice summary (${formatINR(billComputed.grandTotal)}) queued for ${customer.name}`
                    )
                  }
                  className="py-2 px-3 rounded-sm border border-success/20 bg-success-container text-on-success-container text-label-sm hover:opacity-90 flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-4 h-4" />
                  <span>WhatsApp Bill</span>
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
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Process Sales Return
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Restores item quantities back into stock ledger
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowReturnModal(false)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-body-sm">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Select Invoice</span>
                <select
                  value={returnInvoiceId}
                  onChange={(e) => setReturnInvoiceId(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                >
                  {invoices
                    .filter((i) => i.status !== 'Returned')
                    .map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.id} · {i.customerName} ({formatINR(i.grandTotal)})
                      </option>
                    ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Return Reason</span>
                <input
                  type="text"
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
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
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (returnInvoiceId) {
                    createSalesReturn(returnInvoiceId, returnReason);
                    setShowReturnModal(false);
                  }
                }}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                Confirm Return
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Add Customer Modal */}
      {showNewCustomerModal && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateCustomer}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Quick Add Customer
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Adds party to B2B/B2C ledger immediately
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowNewCustomerModal(false)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-body-sm">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Company / Name</span>
                <input
                  type="text"
                  required
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="e.g., Bharath Hydraulics"
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">Customer Type</span>
                  <select
                    value={newCustType}
                    onChange={(e) => setNewCustType(e.target.value as 'B2B' | 'B2C')}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                  >
                    <option value="B2B">B2B (GST)</option>
                    <option value="B2C">B2C (Retail)</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">Phone</span>
                  <input
                    type="text"
                    value={newCustPhone}
                    onChange={(e) => setNewCustPhone(e.target.value)}
                    placeholder="+91 98450..."
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                  />
                </label>
              </div>
              {newCustType === 'B2B' && (
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">GSTIN</span>
                  <input
                    type="text"
                    value={newCustGstin}
                    onChange={(e) => setNewCustGstin(e.target.value)}
                    placeholder="29AABCS1429B1Z5"
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono uppercase"
                  />
                </label>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setShowNewCustomerModal(false)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-label-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
