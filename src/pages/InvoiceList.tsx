import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export const InvoiceList: React.FC = () => {
  const { invoices, openInvoicePreview, setActiveRoute } = useStore();
  const [search, setSearch] = useState('');

  const sorted = useMemo(
    () => [...invoices].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [invoices]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      (inv) =>
        inv.id.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q)
    );
  }, [sorted, search]);

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setActiveRoute('dashboard')}
          className="p-2 rounded-full hover:bg-light-surface-container-low"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5 text-light-on-surface" />
        </button>
        <h1 className="font-headline text-title-lg text-light-on-surface flex-1">All Invoices</h1>
        <span className="font-body text-body-sm text-light-on-surface-variant">{filtered.length} bills</span>
      </header>

      <div className="px-4 pt-4 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-light-on-surface-variant" />
          <input
            type="search"
            placeholder="Search by invoice no. or customer…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:outline-none focus:border-light-primary"
          />
        </div>
      </div>

      <main className="flex-1 overflow-y-auto px-4 pb-24">
        {filtered.length === 0 ? (
          <p className="text-center font-body text-body-md text-light-on-surface-variant mt-16">No invoices found</p>
        ) : (
          <ul className="divide-y divide-light-outline-variant">
            {filtered.map((inv) => (
              <li key={inv.id}>
                <button
                  type="button"
                  onClick={() => openInvoicePreview(inv.id)}
                  className="w-full flex items-center justify-between gap-3 py-3.5 text-left hover:bg-light-surface-container-low transition-colors rounded"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-mono text-mono-md text-light-on-surface">{inv.id}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {inv.customerName}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {new Date(inv.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {' · '}
                      {inv.paymentMethod}
                    </span>
                  </div>
                  <span className="font-headline text-title-md text-light-on-surface shrink-0">
                    {formatINR(inv.grandTotal)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
};
