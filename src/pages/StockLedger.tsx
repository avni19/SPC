import React, { useMemo, useState } from 'react';
import { Download, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { downloadCSV, formatINR } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

const L = {
  en: {
    title: 'Stock Ledger',
    allProducts: 'All Products',
    lowStock: 'Low Stock',
    outOfStock: 'Out of Stock',
    search: 'Search…',
    product: 'Product',
    opening: 'Opening',
    inward: 'Inward',
    sold: 'Sold',
    closing: 'Closing',
    minStock: 'Min. Stock',
    rack: 'Rack',
    status: 'Status',
    noMovements: 'No stock movements',
    movements: 'Movements',
    date: 'Date',
    type: 'Type',
    qty: 'Qty',
    reference: 'Reference',
    sale: 'Sale',
    purchase: 'Purchase',
    adjustment: 'Adjustment',
    normal: 'Normal',
    cancel: 'Cancel',
  },
  hi: {
    title: 'स्टॉक बही',
    allProducts: 'सभी उत्पाद',
    lowStock: 'कम स्टॉक',
    outOfStock: 'स्टॉक खत्म',
    search: 'खोजें…',
    product: 'उत्पाद',
    opening: 'प्रारंभिक',
    inward: 'माल आया',
    sold: 'बिका',
    closing: 'अंत',
    minStock: 'न्यूनतम',
    rack: 'रैक',
    status: 'स्थिति',
    noMovements: 'कोई स्टॉक गतिविधि नहीं',
    movements: 'गतिविधियां',
    date: 'तारीख',
    type: 'प्रकार',
    qty: 'मात्रा',
    reference: 'संदर्भ',
    sale: 'बिक्री',
    purchase: 'खरीद',
    adjustment: 'समायोजन',
    normal: 'सामान्य',
    cancel: 'रद्द करें',
  },
};

export const StockLedger: React.FC = () => {
  const { products, auditEvents, requestStockAdjustment, showToast } = useStore();
  const { lang } = useLanguage();
  const t = L[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdjModal, setShowAdjModal] = useState(false);
  const [adjProdId, setAdjProdId] = useState(products[0]?.id ?? 'SPC-PU-008');
  const [adjDelta, setAdjDelta] = useState(-4);
  const [adjReason, setAdjReason] = useState('Damaged coil end during cutting');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.rack.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const movementLogs = useMemo(
    () =>
      auditEvents.filter(
        (ev) => ev.module === 'Sales POS' || ev.module === 'GRN Inward' || ev.module === 'Stock Adjust'
      ),
    [auditEvents]
  );

  const handleExport = () => {
    downloadCSV(
      'SPC_Stock_Ledger_2026-12-25.csv',
      ['SKU', 'Product', 'Rack', 'Opening', 'Purchases In', 'Cust Returns', 'Sales Out', 'Damaged', 'Adj', 'Closing', 'WAC Value (INR)'],
      products.map((p) => [
        p.id,
        p.name,
        p.rack,
        p.opening,
        p.inward,
        p.customerReturns,
        p.outward,
        p.damaged,
        p.adjustments,
        p.stock,
        p.stock * p.purchase,
      ])
    );
    showToast('Stock Ledger CSV exported');
  };

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {t.title} &amp; {t.movements}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Closing = Opening + Purchases + Customer Returns − Sales − Supplier Returns − Damaged ± Approved Adjustments
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-label-lg hover:bg-light-surface-container-low whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Export Ledger</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAdjModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Request Adjustment</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6 pb-16 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        {/* Search */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4">
          <div className="relative max-w-md">
            <Search className="w-5 h-5 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.search}
              className="w-full pl-10 pr-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-body-md focus:border-light-primary"
            />
          </div>
        </section>

        {/* SKU Balance Table */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                <tr>
                  <th className="px-4 py-3 text-label-sm uppercase">SKU / Rack</th>
                  <th className="px-4 py-3 text-label-sm uppercase">{t.product}</th>
                  <th className="px-3 py-3 text-label-sm uppercase text-right">{t.opening}</th>
                  <th className="px-3 py-3 text-label-sm uppercase text-right">{t.inward} (GRN)</th>
                  <th className="px-3 py-3 text-label-sm uppercase text-right">Returns</th>
                  <th className="px-3 py-3 text-label-sm uppercase text-right">{t.sold}</th>
                  <th className="px-3 py-3 text-label-sm uppercase text-right">Dmg / Adj</th>
                  <th className="px-3 py-3 text-label-sm uppercase text-right">{t.closing}</th>
                  <th className="px-4 py-3 text-label-sm uppercase text-right">WAC Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-body-sm">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-light-surface-container-low/40">
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-primary whitespace-nowrap">
                      {p.id} · {p.rack}
                    </td>
                    <td className="px-4 py-3 font-body text-title-md text-light-on-surface">{p.name}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{p.opening}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-success">+{p.inward}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-light-on-surface-variant">
                      +{p.customerReturns}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-light-error">−{p.outward}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-warning">
                      {p.adjustments - p.damaged}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums font-semibold text-light-on-surface whitespace-nowrap">
                      {p.stock} {p.unit}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {formatINR(p.stock * p.purchase)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Movement Log */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
          <div className="p-4 border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Recent Stock Movement Register
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Every inward receipt, POS invoice, and adjustment request linked to staff login
            </p>
          </div>
          <div className="divide-y divide-light-outline-variant text-body-sm">
            {movementLogs.slice(0, 8).map((ev) => (
              <div key={ev.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-body text-title-md text-light-on-surface">{ev.title}</p>
                  <p className="text-body-sm text-light-on-surface-variant">
                    {ev.module} · {ev.user} · {ev.detail}
                  </p>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {ev.timestamp}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Request Stock Adjustment Modal */}
      {showAdjModal && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Request Stock Adjustment
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Routes to Owner Approval Queue before changing stock
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAdjModal(false)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-body-sm">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">{t.product}</span>
                <select
                  value={adjProdId}
                  onChange={(e) => setAdjProdId(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Stock: {p.stock} {p.unit})
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">
                  Quantity Change (negative for write-off)
                </span>
                <input
                  type="number"
                  value={adjDelta}
                  onChange={(e) => setAdjDelta(Number(e.target.value) || 0)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Reason</span>
                <input
                  type="text"
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setShowAdjModal(false)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-label-sm"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (adjDelta === 0) {
                    showToast('Enter a non-zero quantity change', 'warning');
                    return;
                  }
                  requestStockAdjustment(adjProdId, adjDelta, adjReason, 'Ramesh Kumar');
                  setShowAdjModal(false);
                }}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                Submit for Approval
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
