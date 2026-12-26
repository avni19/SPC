import React, { useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { downloadCSV } from '../utils/format';

type ReportsTab = 'gst' | 'hsn' | 'stock';

const GSTR1_ROWS = [
  { section: '4A · B2B Invoices (Registered)', count: 142, taxable: 1384200, cgst: 124578, sgst: 124578, totalTax: 249156 },
  { section: '7 · B2C Small Invoices (Walk-in)', count: 286, taxable: 458400, cgst: 41256, sgst: 41256, totalTax: 82512 },
  { section: '9B · Credit / Return Notes', count: 6, taxable: -24100, cgst: -2169, sgst: -2169, totalTax: -4338 },
];

const HSN_ROWS = [
  { hsn: '8467', desc: 'Rock Drills & Pneumatic Tools', qty: 184, taxable: 742800, rate: 18, tax: 133704 },
  { hsn: '8481', desc: 'Solenoid Valves & FRL Units', qty: 612, taxable: 518400, rate: 18, tax: 93312 },
  { hsn: '3917', desc: 'Pneumatic PU Hoses & Tubes', qty: 1490, taxable: 312500, rate: 18, tax: 56250 },
  { hsn: '2710', desc: 'Industrial & Engine Lubricants', qty: 340, taxable: 244800, rate: 18, tax: 44064 },
];

const L = {
  en: {
    title: 'Reports & GST',
    salesReport: 'Sales Report',
    gstSummary: 'GST Summary',
    month: 'Month',
    year: 'Year',
    download: 'Download',
    export: 'Export',
    totalSales: 'Total Sales',
    totalInvoices: 'Total Invoices',
    totalGST: 'Total GST Collected',
    noData: 'No data for this period',
    date: 'Date',
    invoice: 'Invoice',
    customer: 'Customer',
    amount: 'Amount',
    gst: 'GST',
    status: 'Status',
  },
  hi: {
    title: 'रिपोर्ट & GST',
    salesReport: 'बिक्री रिपोर्ट',
    gstSummary: 'GST सारांश',
    month: 'महीना',
    year: 'वर्ष',
    download: 'डाउनलोड',
    export: 'निर्यात',
    totalSales: 'कुल बिक्री',
    totalInvoices: 'कुल बिल',
    totalGST: 'कुल GST संग्रह',
    noData: 'इस अवधि के लिए कोई डेटा नहीं',
    date: 'तारीख',
    invoice: 'बिल',
    customer: 'ग्राहक',
    amount: 'राशि',
    gst: 'GST',
    status: 'स्थिति',
  },
};

export const ReportsGST: React.FC = () => {
  const { products, customers, grns, showToast, currentUser, setActiveRoute } = useStore();
  const [activeTab, setActiveTab] = useState<ReportsTab>('gst');
  const [period, setPeriod] = useState('December 2026');

  const { lang } = useLanguage();
  const t = L[lang];

  if (currentUser?.role !== 'owner') {
    setActiveRoute('dashboard');
    return null;
  }


  const exportGstr1 = () => {
    downloadCSV(
      `SPC_GSTR1_${period.replace(/\s+/g, '_')}.csv`,
      ['Section', 'Invoices', 'Taxable Value (INR)', 'CGST (INR)', 'SGST (INR)', 'Total Tax (INR)'],
      [
        ...GSTR1_ROWS.map((r) => [r.section, r.count, r.taxable, r.cgst, r.sgst, r.totalTax]),
        ['Total Net Outward Supplies', 434, 1818500, 163665, 163665, 327330],
      ]
    );
    showToast(`Exported GSTR-1 summary for ${period}`);
  };

  const exportHsn = () => {
    downloadCSV(
      `SPC_HSN_Table12_${period.replace(/\s+/g, '_')}.csv`,
      ['HSN Code', 'Description', 'Total Qty', 'Taxable Value (INR)', 'GST Rate (%)', 'Total Tax (INR)'],
      HSN_ROWS.map((r) => [r.hsn, r.desc, r.qty, r.taxable, r.rate, r.tax])
    );
    showToast(`Exported HSN Table 12 summary for ${period}`);
  };

  const exportStockValuation = () => {
    downloadCSV(
      `SPC_Stock_Valuation_WAC_${period.replace(/\s+/g, '_')}.csv`,
      ['SKU', 'Product', 'Category', 'HSN', 'Rack', 'Stock', 'Unit', 'WAC Cost (INR)', 'Total Valuation (INR)'],
      products.map((p) => [p.id, p.name, p.category, p.hsn, p.rack, p.stock, p.unit, p.purchase, p.stock * p.purchase])
    );
    showToast('Exported Stock Valuation Report (WAC)');
  };

  const exportDeadStock = () => {
    downloadCSV(
      `SPC_Dead_Slow_Moving_${period.replace(/\s+/g, '_')}.csv`,
      ['SKU', 'Product', 'Idle Days', 'Qty', 'Estimated Value (INR)'],
      [
        ['SPC-PL-018', 'Pulley 18 Inch (V-Belt)', 74, '12 pcs', 40800],
        ['SPC-CB-032', 'Chuck Bush (Rock Drill)', 68, '85 pcs', 17000],
        ['SPC-PW-004', 'Pawl Set (Rock Drill)', 62, '140 sets', 14000],
      ]
    );
    showToast('Exported Slow-Moving & Dead Stock (>90 Days) CSV');
  };

  const exportReceivablesAging = () => {
    downloadCSV(
      `SPC_Receivables_Aging_${period.replace(/\s+/g, '_')}.csv`,
      ['Customer ID', 'Customer Name', 'Type', 'GSTIN', 'Total Purchases (INR)', 'Outstanding Due (INR)'],
      customers.map((c) => [c.id, c.name, c.type, c.gstin, c.totalPurchases, c.due])
    );
    showToast('Exported Customer Receivables Aging CSV');
  };

  const exportGrnRegister = () => {
    downloadCSV(
      `SPC_Purchase_GRN_Register_${period.replace(/\s+/g, '_')}.csv`,
      ['GRN ID', 'PO Ref', 'Supplier Invoice', 'Supplier', 'Receipt Date', 'Taxable (INR)', 'GST (INR)', 'Grand Total (INR)'],
      grns.map((g) => [g.id, g.poRef, g.supplierInvoiceNo, g.supplierName, g.receiptDate, g.taxableValue, g.gstAmount, g.grandTotal])
    );
    showToast('Exported Supplier Purchase & GRN Register CSV');
  };

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {t.title}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Filing-ready GSTR-1, HSN Table 12 summaries, WAC valuation, and aging registers
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Return period"
              className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-1.5 text-body-sm focus:border-light-primary"
            >
              <option value="December 2026">December 2026</option>
              <option value="November 2026">November 2026</option>
              <option value="Q3 FY26-27">Q3 FY26-27</option>
              <option value="FY 2026-27 YTD">FY 2026-27 YTD</option>
            </select>
            <div
              role="tablist"
              aria-label="Report tabs"
              className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant"
            >
              {[
                { id: 'gst', label: 'GST Returns' },
                { id: 'hsn', label: 'HSN Summary' },
                { id: 'stock', label: 'Stock & Aging' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id as ReportsTab)}
                  className={`px-3 py-1.5 rounded-sm font-body text-label-sm transition-colors ${
                    activeTab === tab.id
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6 pb-20 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        {/* KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">Output GST ({period.split(' ')[0]})</span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">₹3,27,330</span>
            <span className="text-body-sm text-light-on-surface-variant">CGST ₹1.63L · SGST ₹1.63L</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">Eligible ITC (Input)</span>
            <span className="font-headline text-headline-md text-success tabular-nums">₹2,41,890</span>
            <span className="text-body-sm text-light-on-surface-variant">Across 34 GRN bills</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">Net GST Payable</span>
            <span className="font-headline text-headline-md text-light-primary tabular-nums">₹85,440</span>
            <span className="text-body-sm text-warning">Due 20 Jan 2027</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">Stock Valuation (WAC)</span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">₹48,72,450</span>
            <span className="text-body-sm text-light-on-surface-variant">3,842 catalogued SKUs</span>
          </div>
        </section>

        {/* TAB 1: GSTR-1 SUMMARY */}
        {activeTab === 'gst' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
            <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  GSTR-1 Outward Supplies Summary
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Ready for CA portal upload · Period: {period}
                </p>
              </div>
              <button
                type="button"
                onClick={exportGstr1}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container"
              >
                <Download className="w-4 h-4" />
                <span>{t.export} GSTR-1 CSV</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3 text-label-sm uppercase">GSTR-1 Section</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">Invoices</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">Taxable Value</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">CGST (9%)</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">SGST (9%)</th>
                    <th className="px-4 py-3 text-label-sm uppercase text-right">Total Tax</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-sm">
                  {GSTR1_ROWS.map((r) => (
                    <tr key={r.section} className="hover:bg-light-surface-container-low/40">
                      <td className="px-4 py-3 font-body text-title-md text-light-on-surface">{r.section}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums">{r.count}</td>
                      <td
                        className={`px-3 py-3 text-right font-mono tabular-nums ${
                          r.taxable < 0 ? 'text-light-error' : ''
                        }`}
                      >
                        {r.taxable < 0 ? `−₹${Math.abs(r.taxable).toLocaleString('en-IN')}` : `₹${r.taxable.toLocaleString('en-IN')}`}
                      </td>
                      <td className={`px-3 py-3 text-right font-mono tabular-nums ${r.cgst < 0 ? 'text-light-error' : ''}`}>
                        {r.cgst < 0 ? `−₹${Math.abs(r.cgst).toLocaleString('en-IN')}` : `₹${r.cgst.toLocaleString('en-IN')}`}
                      </td>
                      <td className={`px-3 py-3 text-right font-mono tabular-nums ${r.sgst < 0 ? 'text-light-error' : ''}`}>
                        {r.sgst < 0 ? `−₹${Math.abs(r.sgst).toLocaleString('en-IN')}` : `₹${r.sgst.toLocaleString('en-IN')}`}
                      </td>
                      <td className={`px-4 py-3 text-right font-mono tabular-nums font-semibold ${r.totalTax < 0 ? 'text-light-error' : ''}`}>
                        {r.totalTax < 0 ? `−₹${Math.abs(r.totalTax).toLocaleString('en-IN')}` : `₹${r.totalTax.toLocaleString('en-IN')}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-light-surface-container-low border-t border-light-outline-variant font-semibold">
                  <tr>
                    <td className="px-4 py-3 font-headline text-title-md text-light-on-surface">Total Net Supplies</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">434</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">₹18,18,500</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">₹1,63,665</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">₹1,63,665</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-light-primary">₹3,27,330</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: HSN TABLE 12 */}
        {activeTab === 'hsn' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
            <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  HSN-Wise Outward Summary (Table 12)
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Grouped by 4-digit industrial HSN codes · Period: {period}
                </p>
              </div>
              <button
                type="button"
                onClick={exportHsn}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container"
              >
                <Download className="w-4 h-4" />
                <span>{t.export} HSN Table 12</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3 text-label-sm uppercase">HSN Code</th>
                    <th className="px-4 py-3 text-label-sm uppercase">Description</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">Total Qty</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">Taxable Value</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">GST Rate</th>
                    <th className="px-4 py-3 text-label-sm uppercase text-right">Total Tax</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-sm">
                  {HSN_ROWS.map((r) => (
                    <tr key={r.hsn} className="hover:bg-light-surface-container-low/40">
                      <td className="px-4 py-3 font-mono text-mono-sm text-light-primary font-medium">{r.hsn}</td>
                      <td className="px-4 py-3 font-body text-title-md text-light-on-surface">{r.desc}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums">{r.qty.toLocaleString('en-IN')}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums">₹{r.taxable.toLocaleString('en-IN')}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums">{r.rate}%</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">
                        ₹{r.tax.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 3: STOCK & AGING EXPORTS */}
        {activeTab === 'stock' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: 'Stock Valuation Report (WAC)',
                meta: 'Weighted-average purchase cost × current on-hand quantity across all racks',
                stat: '₹48,72,450 · 3,842 SKUs',
                actionLabel: 'Download CSV',
                onClick: exportStockValuation,
              },
              {
                title: 'Dead & Slow-Moving Stock (>90 Days)',
                meta: 'Identify capital locked in low-turnover fittings, pulleys, and drill bushes',
                stat: '184 SKUs · ₹3,18,900',
                actionLabel: 'Download CSV',
                onClick: exportDeadStock,
              },
              {
                title: 'Customer Receivables Aging',
                meta: 'B2B credit balances bucketed by 0–30, 31–60, and >60 day overdue terms',
                stat: '₹4,86,200 Outstanding',
                actionLabel: 'Download CSV',
                onClick: exportReceivablesAging,
              },
              {
                title: 'Supplier Purchase & GRN Register',
                meta: 'Verified goods receipts with input GST, freight, and vendor invoice references',
                stat: '34 GRN Bills · ₹2,41,890 ITC',
                actionLabel: 'Download CSV',
                onClick: exportGrnRegister,
              },
            ].map((card) => (
              <div
                key={card.title}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-headline text-title-md text-light-on-surface">{card.title}</h3>
                    <p className="text-body-sm text-light-on-surface-variant">{card.meta}</p>
                  </div>
                </div>
                <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">{card.stat}</span>
                  <button
                    type="button"
                    onClick={card.onClick}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t.download}</span>
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>
    </>
  );
};
