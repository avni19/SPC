import React, { useMemo, useState } from 'react';
import {
  Download,
  Plus,
  ScanBarcode,
  TrendingUp,
  IndianRupee,
  Package,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORY_VALUATIONS, SLOW_MOVING_ITEMS } from '../data/seedData';
import { DateRangeKey } from '../types';
import { downloadCSV, formatINR } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

const L = {
  en: {
    title: 'Control Centre',
    todaysRevenue: "Today's Revenue",
    todaysBills: "Today's Bills",
    totalProducts: 'Total Products',
    lowStockAlerts: 'Low Stock Alerts',
    pendingApprovals: 'Pending Approvals',
    recentSales: 'Recent Sales',
    topProducts: 'Top Products',
    staffActivity: 'Staff Activity',
    noData: 'No data yet',
    invoice: 'Invoice',
    customer: 'Customer',
    amount: 'Amount',
    date: 'Date',
    status: 'Status',
    viewAll: 'View all',
  },
  hi: {
    title: 'कंट्रोल सेंटर',
    todaysRevenue: 'आज की आय',
    todaysBills: 'आज के बिल',
    totalProducts: 'कुल उत्पाद',
    lowStockAlerts: 'कम स्टॉक अलर्ट',
    pendingApprovals: 'बाकी स्वीकृतियां',
    recentSales: 'हाल की बिक्री',
    topProducts: 'शीर्ष उत्पाद',
    staffActivity: 'स्टाफ गतिविधि',
    noData: 'अभी कोई डेटा नहीं',
    invoice: 'बिल',
    customer: 'ग्राहक',
    amount: 'राशि',
    date: 'तारीख',
    status: 'स्थिति',
    viewAll: 'सभी देखें',
  },
};

const RANGE_DATA: Record<
  DateRangeKey,
  {
    sales: number;
    monthly: number;
    profit: number;
    cash: number;
    upi: number;
    credit: number;
    todayPurch: number;
    monthPurch: number;
    billsLabel: string;
    periodLabel: string;
  }
> = {
  today: {
    sales: 0, monthly: 0, profit: 0, cash: 0, upi: 0, credit: 0,
    todayPurch: 0, monthPurch: 0, billsLabel: '0 bills', periodLabel: 'Today',
  },
  yesterday: {
    sales: 0, monthly: 0, profit: 0, cash: 0, upi: 0, credit: 0,
    todayPurch: 0, monthPurch: 0, billsLabel: '0 bills', periodLabel: 'Yesterday',
  },
  week: {
    sales: 0, monthly: 0, profit: 0, cash: 0, upi: 0, credit: 0,
    todayPurch: 0, monthPurch: 0, billsLabel: '0 bills this week', periodLabel: 'This Week',
  },
  month: {
    sales: 0, monthly: 0, profit: 0, cash: 0, upi: 0, credit: 0,
    todayPurch: 0, monthPurch: 0, billsLabel: '0 invoices', periodLabel: 'This Month',
  },
  year: {
    sales: 0, monthly: 0, profit: 0, cash: 0, upi: 0, credit: 0,
    todayPurch: 0, monthPurch: 0, billsLabel: '0 invoices FY', periodLabel: 'This Year',
  },
  custom: {
    sales: 0, monthly: 0, profit: 0, cash: 0, upi: 0, credit: 0,
    todayPurch: 0, monthPurch: 0, billsLabel: 'Selected custom window', periodLabel: 'Custom',
  },
};

const TREND_MONTHS = [
  { month: 'Jul', sales: 0, purch: 0, profit: 0 },
  { month: 'Aug', sales: 0, purch: 0, profit: 0 },
  { month: 'Sep', sales: 0, purch: 0, profit: 0 },
  { month: 'Oct', sales: 0, purch: 0, profit: 0 },
  { month: 'Nov', sales: 0, purch: 0, profit: 0 },
  { month: 'Dec', sales: 0, purch: 0, profit: 0 },
];

export const ControlCentre: React.FC = () => {
  const {
    products,
    customers,
    suppliers,
    employees,
    approvals,
    auditEvents,
    invoices,
    expenses,
    resolveApproval,
    setActiveRoute,
    setAuditTabTarget,
    openInvoicePreview,
    showToast,
  } = useStore();

  const [dateRange, setDateRange] = useState<DateRangeKey>('today');
  const [customFrom, setCustomFrom] = useState('2026-12-01');
  const [customTo, setCustomTo] = useState('2026-12-25');
  const [trendMode, setTrendMode] = useState<'pvs' | 'rev' | 'prof'>('pvs');

  const liveExtraSales = useMemo(() => {
    const newInvs = invoices.filter((i) => i.status !== 'Returned');
    return {
      total: newInvs.reduce((acc, i) => acc + i.grandTotal, 0),
      cash: newInvs.filter((i) => i.paymentMode === 'Cash').reduce((acc, i) => acc + i.amountPaid, 0),
      upi: newInvs.filter((i) => i.paymentMode === 'UPI').reduce((acc, i) => acc + i.amountPaid, 0),
      credit: newInvs.reduce((acc, i) => acc + i.balanceDue, 0),
      count: newInvs.length,
    };
  }, [invoices]);

  const activeData = RANGE_DATA[dateRange];
  const displaySales = activeData.sales + liveExtraSales.total;
  const displayCash = activeData.cash + liveExtraSales.cash;
  const displayUpi = activeData.upi + liveExtraSales.upi;
  const displayCredit = activeData.credit + liveExtraSales.credit;

  const customerReceivables = useMemo(
    () => customers.reduce((acc, c) => acc + c.due, 0),
    [customers]
  );
  const supplierPayables = useMemo(
    () => suppliers.reduce((acc, s) => acc + s.due, 0),
    [suppliers]
  );
  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock > 0 && p.stock < p.minStock).length,
    [products]
  );
  const outOfStockCount = useMemo(
    () => products.filter((p) => p.stock === 0).length,
    [products]
  );

  const todayLabel = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  const currentMonthLabel = new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  const todayPettyExpenses = useMemo(
    () =>
      expenses
        .filter((e) => e.date === todayLabel && e.paymentSource === 'Petty Cash')
        .reduce((acc, e) => acc + e.amount, 0),
    [expenses, todayLabel]
  );

  const totalInventoryValue = useMemo(
    () => products.reduce((acc, p) => acc + p.stock * p.purchase, 0),
    [products]
  );
  const totalInventoryUnits = useMemo(
    () => products.reduce((acc, p) => acc + p.stock, 0),
    [products]
  );

  const topProducts = useMemo(
    () => [...products].sort((a, b) => b.revenue - a.revenue).slice(0, 7),
    [products]
  );

  const pendingApprovals = useMemo(
    () => approvals.filter((a) => a.status === 'Pending').slice(0, 4),
    [approvals]
  );

  const { lang } = useLanguage();
  const t = L[lang];

  const handleExportSummary = () => {
    downloadCSV(
      `SPC_Owner_Summary_${dateRange}.csv`,
      ['Metric', 'Value (INR)', 'Period'],
      [
        ['Sales Revenue', displaySales, activeData.periodLabel],
        ['Monthly Sales', activeData.monthly + liveExtraSales.total, 'Dec 2026'],
        ['Gross Profit (WAC)', activeData.profit, activeData.periodLabel],
        ['Cash Sales', displayCash, activeData.periodLabel],
        ['UPI Sales', displayUpi, activeData.periodLabel],
        ['Credit Sales', displayCredit, activeData.periodLabel],
        ['Customer Receivables', customerReceivables, 'Current'],
        ['Supplier Payables', supplierPayables, 'Current'],
        ['Low-Stock SKUs', lowStockCount, 'Current'],
        ['Out-of-Stock SKUs', outOfStockCount, 'Current'],
      ]
    );
    showToast('Exported Owner Summary CSV for active period');
  };

  // Payment donut percentages
  const donutTotal = Math.max(1, displayCash + displayUpi + displayCredit + 4800);
  const upiPct = Math.round((displayUpi / donutTotal) * 100);
  const cashPct = Math.round((displayCash / donutTotal) * 100);
  const creditPct = Math.round((Math.max(0, displayCredit - 4800) / donutTotal) * 100);
  const bankPct = Math.max(0, 100 - upiPct - cashPct - creditPct);

  const circ = 2 * Math.PI * 54;
  const upiLen = (upiPct / 100) * circ;
  const cashLen = (cashPct / 100) * circ;
  const creditLen = (creditPct / 100) * circ;
  const bankLen = (bankPct / 100) * circ;

  // Polyline points for revenue / profit trend
  const linePoints = TREND_MONTHS.map((m, idx) => {
    const x = 96 + idx * 100;
    const val = trendMode === 'prof' ? m.profit : m.sales;
    const y = 190 - (val / 20) * 170;
    return `${x},${Math.round(y)}`;
  }).join(' ');

  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              {t.title}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Real-time stock, GST billing &amp; rupee accountability · Peenya / Bengaluru Shop
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Date Filter Tabs */}
            <div
              role="tablist"
              aria-label="Dashboard date range"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant"
            >
              {(
                [
                  ['today', 'Today'],
                  ['yesterday', 'Yesterday'],
                  ['week', 'This Week'],
                  ['month', 'This Month'],
                  ['year', 'This Year'],
                  ['custom', 'Custom'],
                ] as [DateRangeKey, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={dateRange === key}
                  onClick={() => setDateRange(key)}
                  className={`px-2.5 py-1 rounded-sm font-body text-label-sm whitespace-nowrap transition-colors duration-100 ${
                    dateRange === key
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportSummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveRoute('sales-pos')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New GST Bill</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        {/* Custom Date Picker Bar */}
        {dateRange === 'custom' && (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-body text-label-lg text-light-on-surface">Custom Date Range:</span>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="rounded-sm border border-light-outline-variant bg-light-surface text-body-sm font-mono px-2.5 py-1.5"
              />
              <span className="text-body-sm text-light-on-surface-variant">to</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="rounded-sm border border-light-outline-variant bg-light-surface text-body-sm font-mono px-2.5 py-1.5"
              />
              <button
                type="button"
                onClick={() => showToast(`Applied custom date filter: ${customFrom} to ${customTo}`)}
                className="px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                Apply Range
              </button>
            </div>
            <span className="text-body-sm text-light-on-surface-variant">
              Showing GST &amp; WAC profit figures for selected dates
            </span>
          </div>
        )}

        {/* SECTION 1: Primary 5 + Secondary 6 Owner KPIs */}
        <section aria-label="Key Performance Indicators" className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-body text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                  {dateRange === 'today' ? t.todaysRevenue : `${activeData.periodLabel} Sales`}
                </h2>
                <ScanBarcode className="w-[18px] h-[18px] text-light-primary" />
              </div>
              <div>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {formatINR(displaySales)}
                </p>
                <p className="font-body text-body-sm text-success mt-1">
                  {liveExtraSales.count > 0
                    ? `${activeData.billsLabel} (+${liveExtraSales.count} new)`
                    : activeData.billsLabel}
                </p>
              </div>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-body text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                  Monthly Sales
                </h2>
                <TrendingUp className="w-[18px] h-[18px] text-light-primary" />
              </div>
              <div>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {formatINR(activeData.monthly + liveExtraSales.total)}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {currentMonthLabel} · {liveExtraSales.count} GST invoices
                </p>
              </div>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-body text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                  Gross Profit (WAC)
                </h2>
                <IndianRupee className="w-[18px] h-[18px] text-success" />
              </div>
              <div>
                <p className="font-headline text-headline-lg text-success tabular-nums">
                  {formatINR(activeData.profit + Math.round(liveExtraSales.total * 0.24))}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  26.1% weighted avg margin
                </p>
              </div>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-body text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                  Total Inventory Value
                </h2>
                <Package className="w-[18px] h-[18px] text-light-primary" />
              </div>
              <div>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {formatINR(totalInventoryValue)}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {products.length} SKUs · {totalInventoryUnits.toLocaleString('en-IN')} units
                </p>
              </div>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-body text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                  Cash / UPI / Credit
                </h2>
                <QrCode className="w-[18px] h-[18px] text-light-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-light-on-surface-variant">Cash</span>
                  <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {formatINR(displayCash)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-light-on-surface-variant">UPI</span>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    {formatINR(displayUpi)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-light-on-surface-variant">Credit</span>
                  <span className="font-mono text-mono-sm text-warning tabular-nums">
                    {formatINR(displayCredit)}
                  </span>
                </div>
              </div>
            </article>
          </div>

          {/* Secondary 6 Operational KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-stretch">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-1">
              <span className="font-body text-label-sm text-light-on-surface-variant">Today's Purchases</span>
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {formatINR(activeData.todayPurch)}
              </span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-1">
              <span className="font-body text-label-sm text-light-on-surface-variant">Monthly Purchases</span>
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {formatINR(activeData.monthPurch)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveRoute('customers')}
              className="text-left bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary rounded p-3.5 flex flex-col justify-between gap-1 transition-colors"
            >
              <span className="font-body text-label-sm text-light-on-surface-variant">Customer Receivables</span>
              <span className="font-headline text-headline-md text-warning tabular-nums">
                {formatINR(customerReceivables)}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('suppliers')}
              className="text-left bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary rounded p-3.5 flex flex-col justify-between gap-1 transition-colors"
            >
              <span className="font-body text-label-sm text-light-on-surface-variant">Supplier Payables</span>
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {formatINR(supplierPayables)}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('products')}
              className="text-left bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary rounded p-3.5 flex flex-col justify-between gap-1 transition-colors"
            >
              <span className="font-body text-label-sm text-light-on-surface-variant">Low-Stock SKUs</span>
              <span className="font-headline text-headline-md text-warning tabular-nums">
                {lowStockCount} SKUs
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('products')}
              className="text-left bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary rounded p-3.5 flex flex-col justify-between gap-1 transition-colors"
            >
              <span className="font-body text-label-sm text-light-on-surface-variant">Out-of-Stock SKUs</span>
              <span className="font-headline text-headline-md text-light-error tabular-nums">
                {outOfStockCount} SKUs
              </span>
            </button>
          </div>
        </section>

        {/* SECTION 2: Pending Owner Approvals & Daily Cash Closing Snapshot */}
        <section aria-label="Owner Approvals and Live Alerts" className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-light-primary" />
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {t.pendingApprovals}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAuditTabTarget('approvals');
                  setActiveRoute('audit');
                }}
                className="font-body text-body-sm text-light-primary hover:underline"
              >
                View full approval queue
              </button>
            </div>

            {pendingApprovals.length === 0 ? (
              <div className="border border-dashed border-light-outline-variant rounded p-6 text-center text-body-sm text-light-on-surface-variant">
                All pending approvals have been resolved and committed to the audit log.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pendingApprovals.slice(0, 2).map((req) => (
                  <article
                    key={req.id}
                    className="border border-light-outline-variant rounded p-3.5 bg-light-surface flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-mono-sm ${
                            req.tone === 'error' ? 'text-light-error' : 'text-light-primary'
                          }`}
                        >
                          {req.ref}
                        </span>
                        <span
                          className={`text-label-sm ${
                            req.tone === 'error' ? 'text-light-error' : 'text-warning'
                          }`}
                        >
                          {req.category}
                        </span>
                      </div>
                      <p className="font-body text-title-md text-light-on-surface">{req.title}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {req.details}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant">
                      <button
                        type="button"
                        onClick={() => resolveApproval(req.id, 'Approved')}
                        className="px-3 py-1.5 rounded-sm bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveApproval(req.id, 'Rejected')}
                        className="px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-label-sm hover:bg-light-surface-container-low transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Daily Cash Closing Snapshot */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-light-on-surface">Daily Cash Closing</h2>
              <span className="text-label-sm text-success">Matched</span>
            </div>
            <div className="flex flex-col gap-2 text-body-sm">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Opening Cash</span>
                <span className="font-mono text-mono-sm tabular-nums">₹12,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">+ Cash Inflow Today</span>
                <span className="font-mono text-mono-sm text-success tabular-nums">
                  +{formatINR(64950 + liveExtraSales.cash)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">− Cash Expenses</span>
                <span className="font-mono text-mono-sm text-light-error tabular-nums">
                  −{formatINR(todayPettyExpenses)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-outline-variant font-body text-label-lg text-light-on-surface">
                <span>Expected Closing Cash</span>
                <span className="font-mono tabular-nums">
                  {formatINR(12000 + 64950 + liveExtraSales.cash - todayPettyExpenses)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoute('financials')}
                className="mt-1 w-full py-1.5 rounded-sm border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low transition-colors"
              >
                Open Cash-Drawer Counter
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 3: Revenue / Purchase vs Sales Chart + Payment Breakdown Donut */}
        <section
          aria-label="Revenue, Purchase vs Sales, Profit and Payment Charts"
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
        >
          <div className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Revenue, Purchase &amp; Profit Trends
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  6-month comparison (₹ in Lakhs) · Weighted Average Costing
                </p>
              </div>
              <div
                role="tablist"
                aria-label="Trend chart view"
                className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant"
              >
                {(
                  [
                    ['pvs', 'Purchase vs Sales'],
                    ['rev', 'Revenue Trend'],
                    ['prof', 'Profit Trend'],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTrendMode(mode)}
                    className={`px-2.5 py-1 rounded-sm text-label-sm whitespace-nowrap transition-colors ${
                      trendMode === mode
                        ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 680 220"
                className="w-full h-52 min-w-[520px]"
                role="img"
                aria-label="Monthly Purchase vs Sales and Profit Chart"
              >
                <line x1="48" y1="20" x2="660" y2="20" stroke="#E1E1EE" strokeDasharray="3 3" />
                <line x1="48" y1="65" x2="660" y2="65" stroke="#E1E1EE" strokeDasharray="3 3" />
                <line x1="48" y1="110" x2="660" y2="110" stroke="#E1E1EE" strokeDasharray="3 3" />
                <line x1="48" y1="155" x2="660" y2="155" stroke="#E1E1EE" strokeDasharray="3 3" />
                <line x1="48" y1="190" x2="660" y2="190" stroke="#C3C6D8" />
                <text x="40" y="24" textAnchor="end" className="fill-light-on-surface-variant text-[11px] font-mono">
                  ₹20L
                </text>
                <text x="40" y="69" textAnchor="end" className="fill-light-on-surface-variant text-[11px] font-mono">
                  ₹15L
                </text>
                <text x="40" y="114" textAnchor="end" className="fill-light-on-surface-variant text-[11px] font-mono">
                  ₹10L
                </text>
                <text x="40" y="159" textAnchor="end" className="fill-light-on-surface-variant text-[11px] font-mono">
                  ₹5L
                </text>
                <text x="40" y="194" textAnchor="end" className="fill-light-on-surface-variant text-[11px] font-mono">
                  ₹0
                </text>

                {trendMode === 'pvs' ? (
                  <g>
                    {TREND_MONTHS.map((m, idx) => {
                      const bx = 72 + idx * 100;
                      const sH = (m.sales / 20) * 170;
                      const pH = (m.purch / 20) * 170;
                      return (
                        <g key={m.month}>
                          <rect
                            x={bx}
                            y={190 - sH}
                            width="22"
                            height={sH}
                            rx="3"
                            fill={idx === 5 ? '#0047C1' : '#155EEF'}
                          />
                          <rect x={bx + 26} y={190 - pH} width="22" height={pH} rx="3" fill="#A5B9FE" />
                          <text
                            x={bx + 24}
                            y="208"
                            textAnchor="middle"
                            className={
                              idx === 5
                                ? 'fill-light-on-surface text-[11px] font-semibold'
                                : 'fill-light-on-surface-variant text-[11px]'
                            }
                          >
                            {m.month}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                ) : (
                  <g>
                    <polyline
                      fill="none"
                      stroke={trendMode === 'prof' ? '#0E7A4B' : '#0047C1'}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={linePoints}
                    />
                    {TREND_MONTHS.map((m, idx) => {
                      const x = 96 + idx * 100;
                      const val = trendMode === 'prof' ? m.profit : m.sales;
                      const y = 190 - (val / 20) * 170;
                      return (
                        <g key={m.month}>
                          <circle
                            cx={x}
                            cy={y}
                            r={idx === 5 ? 5.5 : 4.5}
                            fill={trendMode === 'prof' ? '#0E7A4B' : '#0047C1'}
                          />
                          <text
                            x={x}
                            y={y - 10}
                            textAnchor="middle"
                            className="fill-light-on-surface text-[10px] font-mono"
                          >
                            ₹{val.toFixed(1)}L
                          </text>
                          <text
                            x={x}
                            y="208"
                            textAnchor="middle"
                            className={
                              idx === 5
                                ? 'fill-light-on-surface text-[11px] font-semibold'
                                : 'fill-light-on-surface-variant text-[11px]'
                            }
                          >
                            {m.month}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant text-body-sm">
              <div className="flex items-center gap-4">
                {trendMode === 'prof' ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-success inline-block" /> Gross Profit (WAC)
                  </span>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-light-primary inline-block" /> Sales Revenue
                    </span>
                    {trendMode === 'pvs' && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-sm bg-light-secondary-container inline-block" /> Purchases Inward
                      </span>
                    )}
                  </>
                )}
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                Dec Gross Profit: ₹4,82,350 (26.1%)
              </span>
            </div>
          </div>

          {/* Payment Method Breakdown Donut */}
          <div className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Payment Method Breakdown
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Collection mix across Cash, UPI, Bank &amp; Credit
              </p>
            </div>

            <div className="flex items-center justify-center py-2">
              <svg width="148" height="148" viewBox="0 0 148 148" role="img" aria-label="Payment method donut chart">
                <circle cx="74" cy="74" r="54" fill="none" stroke="#EDEDF9" strokeWidth="18" />
                <circle
                  cx="74"
                  cy="74"
                  r="54"
                  fill="none"
                  stroke="#0047C1"
                  strokeWidth="18"
                  strokeDasharray={`${upiLen} ${circ}`}
                  strokeDashoffset="0"
                  transform="rotate(-90 74 74)"
                />
                <circle
                  cx="74"
                  cy="74"
                  r="54"
                  fill="none"
                  stroke="#0E7A4B"
                  strokeWidth="18"
                  strokeDasharray={`${cashLen} ${circ}`}
                  strokeDashoffset={-upiLen}
                  transform="rotate(-90 74 74)"
                />
                <circle
                  cx="74"
                  cy="74"
                  r="54"
                  fill="none"
                  stroke="#9A5B00"
                  strokeWidth="18"
                  strokeDasharray={`${creditLen} ${circ}`}
                  strokeDashoffset={-(upiLen + cashLen)}
                  transform="rotate(-90 74 74)"
                />
                <circle
                  cx="74"
                  cy="74"
                  r="54"
                  fill="none"
                  stroke="#475C9A"
                  strokeWidth="18"
                  strokeDasharray={`${bankLen} ${circ}`}
                  strokeDashoffset={-(upiLen + cashLen + creditLen)}
                  transform="rotate(-90 74 74)"
                />
                <text x="74" y="70" textAnchor="middle" className="font-headline text-[15px] font-bold fill-light-on-surface">
                  {displaySales >= 100000
                    ? `₹${(displaySales / 100000).toFixed(1)}L`
                    : `₹${(displaySales / 1000).toFixed(1)}k`}
                </text>
                <text x="74" y="87" textAnchor="middle" className="font-body text-[11px] fill-light-on-surface-variant">
                  {activeData.periodLabel}
                </text>
              </svg>
            </div>

            <div className="flex flex-col gap-2 text-body-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-light-primary" />
                  UPI (GPay / PhonePe)
                </span>
                <span className="font-mono text-mono-sm tabular-nums">
                  {upiPct}% · {formatINR(displayUpi)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-success" />
                  Cash Counter
                </span>
                <span className="font-mono text-mono-sm tabular-nums">
                  {cashPct}% · {formatINR(displayCash)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-warning" />
                  B2B Credit
                </span>
                <span className="font-mono text-mono-sm tabular-nums">
                  {creditPct}% · {formatINR(Math.max(0, displayCredit - 4800))}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-light-secondary" />
                  Bank Transfer (NEFT)
                </span>
                <span className="font-mono text-mono-sm tabular-nums">
                  {bankPct}% · ₹4,800
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Category Inventory Value + Employee-wise Sales */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Category-wise Inventory Value
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Stock valuation across SPC pneumatic lines
                </p>
              </div>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">{formatINR(totalInventoryValue)}</span>
            </div>

            <div className="flex flex-col gap-3">
              {CATEGORY_VALUATIONS.map((cat) => (
                <div key={cat.name}>
                  <div className="flex justify-between text-body-sm mb-1 gap-2">
                    <span className="truncate">{cat.name}</span>
                    <span className="font-mono text-mono-sm tabular-nums shrink-0">
                      {formatINR(cat.value)} ({cat.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className={`h-full ${cat.colorClass} rounded-full`}
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {t.staffActivity}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Every bill, discount &amp; cash entry linked to staff login
                </p>
              </div>
              <span className="font-body text-body-sm text-light-primary">
                {employees.length} Active Staff
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="border-b border-light-outline-variant text-light-on-surface-variant">
                  <tr>
                    <th className="py-2 pr-3 font-body text-label-sm uppercase">Employee</th>
                    <th className="py-2 px-2 font-body text-label-sm uppercase text-right">Bills</th>
                    <th className="py-2 px-2 font-body text-label-sm uppercase text-right">Sales</th>
                    <th className="py-2 pl-2 font-body text-label-sm uppercase text-right">Cash Collected</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-sm">
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-body text-title-md text-light-on-surface">{emp.name}</p>
                        <p className="text-body-sm text-light-on-surface-variant">
                          {emp.roleKey} · {emp.status}
                        </p>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{emp.billsToday}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                        {formatINR(emp.salesToday)}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono tabular-nums">
                        {formatINR(emp.cashCollected)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SECTION 5: Top Selling Products + Slow-Moving & Live Audit Feed */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col">
            <div className="p-4 border-b border-light-outline-variant flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {t.topProducts}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Ranked by revenue &amp; gross profit contribution
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoute('products')}
                className="font-mono text-mono-sm text-light-primary hover:underline"
              >
                All SKUs
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                  <tr>
                    <th className="px-4 py-2.5 text-label-sm uppercase">SKU / Rack</th>
                    <th className="px-4 py-2.5 text-label-sm uppercase">Product</th>
                    <th className="px-4 py-2.5 text-label-sm uppercase text-right">Sold</th>
                    <th className="px-4 py-2.5 text-label-sm uppercase text-right">Revenue</th>
                    <th className="px-4 py-2.5 text-label-sm uppercase text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-sm">
                  {topProducts.map((p) => {
                    const out = p.stock === 0;
                    const low = p.stock > 0 && p.stock < p.minStock;
                    return (
                      <tr key={p.id} className="hover:bg-light-surface-container-low/60">
                        <td className="px-4 py-2.5 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                          {p.id} · {p.rack}
                        </td>
                        <td className="px-4 py-2.5 text-light-on-surface">{p.name}</td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                          {p.soldQty.toLocaleString('en-IN')} {p.unit}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                          {formatINR(p.revenue)}
                        </td>
                        <td
                          className={`px-4 py-2.5 text-right font-mono text-mono-sm tabular-nums whitespace-nowrap font-semibold ${
                            out ? 'text-light-error' : low ? 'text-warning' : 'text-success'
                          }`}
                        >
                          {p.stock} {out ? '(Out)' : low ? '(Low)' : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
              <div className="p-4 border-b border-light-outline-variant flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Slow-Moving &amp; Dead Stock
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    No outward movement in 60+ days
                  </p>
                </div>
                <span className="font-mono text-mono-sm text-warning">₹1.84L tied up</span>
              </div>
              <div className="divide-y divide-light-outline-variant text-body-sm">
                {SLOW_MOVING_ITEMS.map((item) => (
                  <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-body text-title-md text-light-on-surface">{item.name}</p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant">
                        {item.id} · {item.idleDays} days idle
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono tabular-nums text-light-on-surface">{item.qty}</p>
                      <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                        {formatINR(item.value)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex-1">
              <div className="p-4 border-b border-light-outline-variant flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Immutable Audit Log
                </h2>
                <button
                  type="button"
                  onClick={() => openInvoicePreview(invoices[0].id)}
                  className="font-mono text-mono-sm text-light-primary hover:underline"
                >
                  Latest Invoice
                </button>
              </div>
              <div className="divide-y divide-light-outline-variant text-body-sm">
                {auditEvents.slice(0, 4).map((ev) => (
                  <div key={ev.id} className="px-4 py-2.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-light-on-surface truncate">{ev.title}</p>
                      <p className="text-light-on-surface-variant truncate">
                        {ev.user} · {ev.detail}
                      </p>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0 tabular-nums">
                      {ev.shortTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};
