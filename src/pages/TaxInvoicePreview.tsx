import React, { useMemo, useState } from 'react';
import { ArrowLeft, Printer, Share2 } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useStore } from '../context/StoreContext';
import { COMPANY_INFO } from '../data/seedData';
import { formatINRDecimals, numberToIndianWords } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

const L = {
  en: {
    print: 'Print',
    downloadPdf: 'Download PDF',
    back: 'Back',
    taxInvoice: 'TAX INVOICE',
    billTo: 'Bill To',
    invoiceNo: 'Invoice No',
    date: 'Date',
    billedBy: 'Billed By',
    srNo: 'Sr',
    description: 'Description',
    hsn: 'HSN',
    qty: 'Qty',
    rate: 'Rate',
    disc: 'Disc %',
    taxable: 'Taxable',
    gst: 'GST',
    amount: 'Amount',
    subtotal: 'Subtotal',
    total: 'Grand Total',
    paymentMode: 'Payment Mode',
    amountInWords: 'Amount in Words',
    thankYou: 'Thank you for your business!',
  },
  hi: {
    print: 'प्रिंट',
    downloadPdf: 'PDF डाउनलोड',
    back: 'वापस',
    taxInvoice: 'कर चालान',
    billTo: 'बिल प्राप्तकर्ता',
    invoiceNo: 'बिल नंबर',
    date: 'तारीख',
    billedBy: 'बिल बनाया',
    srNo: 'क्र',
    description: 'विवरण',
    hsn: 'HSN',
    qty: 'मात्रा',
    rate: 'मूल्य',
    disc: 'छूट %',
    taxable: 'कर योग्य',
    gst: 'GST',
    amount: 'राशि',
    subtotal: 'उप-कुल',
    total: 'कुल राशि',
    paymentMode: 'भुगतान प्रकार',
    amountInWords: 'राशि शब्दों में',
    thankYou: 'आपके व्यापार के लिए धन्यवाद!',
  },
};

export const TaxInvoicePreview: React.FC = () => {
  const { invoices, products, selectedInvoiceId, openInvoicePreview, setActiveRoute, showToast } = useStore();
  const [copyType, setCopyType] = useState('Original for Recipient');

  const invoice = useMemo(
    () => invoices.find((inv) => inv.id === selectedInvoiceId) ?? invoices[0],
    [invoices, selectedInvoiceId]
  );

  const productImageMap = useMemo(
    () => new Map(products.map((p) => [p.id, p.image])),
    [products]
  );

  const hsnGroups = useMemo(() => {
    const map = new Map<
      string,
      { hsn: string; gstPct: number; taxable: number; cgst: number; sgst: number }
    >();
    invoice.items.forEach((it) => {
      const key = `${it.hsn}-${it.gstPct}`;
      const existing = map.get(key);
      if (existing) {
        existing.taxable += it.taxable;
        existing.cgst += it.gstAmount / 2;
        existing.sgst += it.gstAmount / 2;
      } else {
        map.set(key, {
          hsn: it.hsn,
          gstPct: it.gstPct,
          taxable: it.taxable,
          cgst: it.gstAmount / 2,
          sgst: it.gstAmount / 2,
        });
      }
    });
    return Array.from(map.values());
  }, [invoice]);

  const { lang } = useLanguage();
  const t = L[lang];

  const paymentLabel =
    invoice.paymentMode === 'UPI'
      ? 'HDFC UPI Verified'
      : invoice.paymentMode === 'Bank NEFT'
      ? 'Bank NEFT / RTGS'
      : invoice.paymentMode === 'Credit'
      ? 'B2B Credit Account'
      : 'Cash Counter';

  const statusTone =
    invoice.status === 'Paid'
      ? 'bg-success-container text-on-success-container'
      : invoice.status === 'Returned' || invoice.status === 'Voided'
      ? 'bg-light-error-container text-light-on-error-container'
      : 'bg-warning-container text-on-warning-container';

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <header className="no-print sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveRoute('sales-pos')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-body text-label-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.back}</span>
            </button>
            <div>
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Tax Invoice {invoice.id}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                GST-compliant {invoice.customerType} selling invoice ready for print or WhatsApp
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {invoices.length > 1 && (
              <select
                value={invoice.id}
                onChange={(e) => openInvoicePreview(e.target.value)}
                aria-label="Select invoice"
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-mono text-mono-sm focus:border-light-primary"
              >
                {invoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.id}
                  </option>
                ))}
              </select>
            )}
            <select
              value={copyType}
              onChange={(e) => setCopyType(e.target.value)}
              aria-label="Invoice copy type"
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm focus:border-light-primary"
            >
              <option value="Original for Recipient">Original for Recipient</option>
              <option value="Duplicate for Transporter">Duplicate for Transporter</option>
              <option value="Triplicate for Supplier">Triplicate for Supplier</option>
            </select>
            <button
              type="button"
              onClick={() => showToast(`Invoice PDF sent to ${invoice.customerName} via WhatsApp`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-body text-label-sm"
            >
              <Share2 className="w-4 h-4 text-success" />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-sm"
            >
              <Printer className="w-4 h-4" />
              <span>{t.print}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6 pb-24 max-w-[1040px] w-full mx-auto">
        <article
          aria-label="GST Tax Invoice"
          className="print-sheet bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"
        >
          {/* 1. Letterhead & Invoice Meta */}
          <div className="p-6 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <img
                src={`${import.meta.env.BASE_URL}spc-logo.png`}
                alt="Shiv Pneumatic Company"
                className="w-20 h-20 object-contain shrink-0"
              />
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {COMPANY_INFO.legalName}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {COMPANY_INFO.address}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface">
                  GSTIN: {COMPANY_INFO.gstin} · State Code: {COMPANY_INFO.stateCode}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Ph: {COMPANY_INFO.phone} · {COMPANY_INFO.email}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-headline text-label-sm">
                  {t.taxInvoice}
                </span>
                <span className={`px-2.5 py-1 rounded font-body text-label-sm uppercase ${statusTone}`}>
                  {invoice.status}
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">{copyType}</p>
              <p className="font-mono text-mono-md text-light-on-surface font-semibold tabular-nums">
                {invoice.id}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {t.date}: {invoice.date} · {invoice.time}
              </p>
            </div>
          </div>

          {/* 2. Buyer & Payment Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant border-b border-light-outline-variant bg-light-surface-container-low/40">
            <div className="p-5 flex flex-col gap-1">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                {t.billTo}
              </span>
              <p className="font-headline text-title-md text-light-on-surface">
                {invoice.customerName}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {invoice.customerAddress}
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface">
                GSTIN: {invoice.customerGstin} · Place of Supply: {invoice.placeOfSupply}
              </p>
            </div>

            <div className="p-5 grid grid-cols-2 gap-3">
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant">{t.paymentMode}</span>
                <p className="font-body text-label-lg text-light-on-surface">{paymentLabel}</p>
              </div>
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant">UTR / Ref No.</span>
                <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {invoice.utrRef}
                </p>
              </div>
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant">{t.billedBy}</span>
                <p className="font-body text-body-md text-light-on-surface">{invoice.billedBy}</p>
              </div>
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant">Dispatch</span>
                <p className="font-body text-body-md text-light-on-surface">{invoice.dispatch}</p>
              </div>
            </div>
          </div>

          {/* 3. Line Items Table */}
          <div className="overflow-x-auto border-b border-light-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant">{t.srNo}</th>
                  <th className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant">
                    {t.description}
                  </th>
                  <th className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant">{t.hsn}</th>
                  <th className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant text-right">
                    {t.qty}
                  </th>
                  <th className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant text-right">
                    {t.rate}
                  </th>
                  <th className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant text-right">
                    {t.disc}
                  </th>
                  <th className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant text-right">
                    {t.taxable}
                  </th>
                  <th className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant text-right">
                    {t.gst}
                  </th>
                  <th className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant text-right">
                    {t.amount}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {invoice.items.map((item, idx) => (
                  <tr key={`${item.productId}-${idx}`}>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {productImageMap.get(item.productId) && (
                          <img
                            src={productImageMap.get(item.productId)}
                            alt={item.name}
                            className="w-12 h-12 rounded border border-light-outline-variant object-contain bg-light-surface-container-low shrink-0"
                          />
                        )}
                        <div>
                          <p className="font-body text-label-lg text-light-on-surface">{item.name}</p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            SKU: {item.productId} · Rack {item.rack}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant">
                      {item.hsn}
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-md text-right tabular-nums whitespace-nowrap">
                      {item.qty} {item.unit}
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-md text-right tabular-nums whitespace-nowrap">
                      {formatINRDecimals(item.rate)}
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant text-right tabular-nums">
                      {item.discPct}%
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-md text-right tabular-nums whitespace-nowrap">
                      {formatINRDecimals(item.taxable)}
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant text-right tabular-nums">
                      {item.gstPct}%
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-md text-light-on-surface font-semibold text-right tabular-nums whitespace-nowrap">
                      {formatINRDecimals(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4. HSN Tax Summary & Totals */}
          <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant border-b border-light-outline-variant">
            <div className="md:col-span-7 p-5 flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-headline text-label-lg text-light-on-surface mb-2">
                  HSN Tax Breakup
                </h3>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-body text-label-sm">
                      <th className="py-1.5">HSN</th>
                      <th className="py-1.5 text-right">Taxable</th>
                      <th className="py-1.5 text-right">CGST</th>
                      <th className="py-1.5 text-right">SGST</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant font-mono text-mono-sm tabular-nums">
                    {hsnGroups.map((g) => (
                      <tr key={`${g.hsn}-${g.gstPct}`}>
                        <td className="py-1.5">{g.hsn}</td>
                        <td className="py-1.5 text-right">{formatINRDecimals(g.taxable)}</td>
                        <td className="py-1.5 text-right">
                          {formatINRDecimals(g.cgst)}{' '}
                          <span className="text-light-on-surface-variant">({g.gstPct / 2}%)</span>
                        </td>
                        <td className="py-1.5 text-right">
                          {formatINRDecimals(g.sgst)}{' '}
                          <span className="text-light-on-surface-variant">({g.gstPct / 2}%)</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {t.amountInWords}:
                </span>
                <p className="font-body text-label-lg text-light-on-surface">
                  {numberToIndianWords(invoice.grandTotal)}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 p-5 flex flex-col justify-between gap-3 bg-light-surface-container-low/40">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    {t.subtotal}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {formatINRDecimals(invoice.taxableTotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">CGST</span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {formatINRDecimals(invoice.cgst)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">SGST</span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {formatINRDecimals(invoice.sgst)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-sm text-light-on-surface-variant">Round Off</span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {invoice.roundOff >= 0 ? '+ ' : '− '}
                    {formatINRDecimals(Math.abs(invoice.roundOff))}
                  </span>
                </div>
              </div>
              <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-headline text-title-md text-light-on-surface">{t.total}</span>
                  <span className="font-headline text-headline-lg text-light-primary tabular-nums">
                    {formatINRDecimals(invoice.grandTotal)}
                  </span>
                </div>
                {invoice.balanceDue > 0 && (
                  <div className="flex items-center justify-between text-body-sm text-warning">
                    <span>Paid: {formatINRDecimals(invoice.amountPaid)}</span>
                    <span className="font-mono tabular-nums">
                      Balance Due: {formatINRDecimals(invoice.balanceDue)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 5. Bank Details, UPI QR & Authorized Signatory */}
          <div className="p-6 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded border border-light-outline-variant bg-light-surface p-2 shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 36 36"
                  width="64"
                  height="64"
                  fill="currentColor"
                  className="text-light-on-surface"
                  aria-label="UPI Payment QR"
                >
                  <rect x="2" y="2" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" />
                  <rect x="5" y="5" width="4" height="4" />
                  <rect x="24" y="2" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" />
                  <rect x="27" y="5" width="4" height="4" />
                  <rect x="2" y="24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" />
                  <rect x="5" y="27" width="4" height="4" />
                  <rect x="15" y="4" width="3" height="3" />
                  <rect x="19" y="8" width="3" height="3" />
                  <rect x="15" y="15" width="6" height="6" />
                  <rect x="4" y="16" width="4" height="3" />
                  <rect x="25" y="16" width="4" height="3" />
                  <rect x="16" y="25" width="4" height="4" />
                  <rect x="24" y="24" width="4" height="4" />
                  <rect x="30" y="29" width="4" height="4" />
                </svg>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface">Bank &amp; UPI Details</span>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {COMPANY_INFO.bankName}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  A/c: {COMPANY_INFO.accountNo} · IFSC: {COMPANY_INFO.ifsc}
                </p>
                <p className="font-mono text-mono-sm text-light-primary">UPI: {COMPANY_INFO.upiId}</p>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-4 max-w-sm">
              <p className="font-body text-body-sm text-light-on-surface-variant sm:text-right text-pretty">
                Declaration: Goods once sold will not be taken back without original invoice. Subject to Bengaluru jurisdiction.
              </p>
              <div className="pt-6 border-t border-light-outline-variant w-52 text-center sm:text-right">
                <p className="font-body text-label-sm text-light-on-surface">For Shiv Pneumatic Company</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">Authorized Signatory</p>
              </div>
            </div>
          </div>
        </article>
      </main>
    </>
  );
};
