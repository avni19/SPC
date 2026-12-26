import React, { useMemo, useState } from 'react';
import { Banknote, CheckCircle2, Lock, Plus, TrendingUp } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { ExpenseVoucher } from '../types';
import { formatINR, formatINRDecimals } from '../utils/format';

type FinancialsTab = 'closing' | 'expenses' | 'pnl';

const DENOMINATIONS = [
  { key: 'n500', label: '₹500 Notes', value: 500, defaultCount: 110 },
  { key: 'n200', label: '₹200 Notes', value: 200, defaultCount: 54 },
  { key: 'n100', label: '₹100 Notes', value: 100, defaultCount: 52 },
  { key: 'n50', label: '₹50 Notes', value: 50, defaultCount: 18 },
  { key: 'n20', label: '₹20 Notes', value: 20, defaultCount: 12 },
  { key: 'n10', label: '₹10 Notes & Coins', value: 1, defaultCount: 130 },
] as const;

const L = {
  en: {
    title: 'Financials & Closing',
    dailyClosing: 'Daily Closing',
    expenses: 'Expenses',
    addExpense: 'Add Expense',
    cashInHand: 'Cash in Hand',
    totalSales: 'Total Sales',
    totalExpenses: 'Total Expenses',
    closeDay: 'Close Day',
    category: 'Category',
    amount: 'Amount',
    notes: 'Notes',
    date: 'Date',
    save: 'Save',
    cancel: 'Cancel',
    noExpenses: 'No expenses',
    closingHistory: 'Closing History',
  },
  hi: {
    title: 'वित्त & क्लोज़िंग',
    dailyClosing: 'दैनिक क्लोज़िंग',
    expenses: 'खर्च',
    addExpense: 'खर्च जोड़ें',
    cashInHand: 'नकद बाकी',
    totalSales: 'कुल बिक्री',
    totalExpenses: 'कुल खर्च',
    closeDay: 'दिन बंद करें',
    category: 'श्रेणी',
    amount: 'राशि',
    notes: 'टिप्पणी',
    date: 'तारीख',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    noExpenses: 'कोई खर्च नहीं',
    closingHistory: 'क्लोज़िंग इतिहास',
  },
};

export const FinancialsClosing: React.FC = () => {
  const { expenses, closings, todayShiftLocked, addExpense, submitDailyClosing, showToast, currentUser, setActiveRoute } = useStore();

  const [activeTab, setActiveTab] = useState<FinancialsTab>('closing');

  // Cash denomination counts
  const [counts, setCounts] = useState<Record<string, number>>({
    n500: 110,
    n200: 54,
    n100: 52,
    n50: 18,
    n20: 12,
    n10: 130,
  });
  const [retainedFloat, setRetainedFloat] = useState<number>(12000);
  const [closingRemarks, setClosingRemarks] = useState<string>('Drawer verified before 8:30 PM handover.');

  // Quick-add expense form
  const [expCategory, setExpCategory] = useState<ExpenseVoucher['category']>('Freight & Transport');
  const [expDescription, setExpDescription] = useState('');
  const [expPaidBy, setExpPaidBy] = useState('Ramesh K.');
  const [expSource, setExpSource] = useState<ExpenseVoucher['paymentSource']>('Petty Cash');
  const [expAmount, setExpAmount] = useState('');
  const [expFilterCat, setExpFilterCat] = useState<string>('All');

  const todayPettyExpenses = useMemo(
    () =>
      expenses
        .filter((e) => e.date === '25 Dec' && e.paymentSource === 'Petty Cash')
        .reduce((acc, e) => acc + e.amount, 0),
    [expenses]
  );

  const openingFloat = 12000;
  const cashInflow = 64950;
  const expectedCash = openingFloat + cashInflow - todayPettyExpenses;

  const physicalCounted = useMemo(
    () => DENOMINATIONS.reduce((sum, d) => sum + (Math.max(0, counts[d.key] || 0) * d.value), 0),
    [counts]
  );
  const variance = physicalCounted - expectedCash;
  const depositAmount = Math.max(0, physicalCounted - retainedFloat);

  const filteredExpenses = useMemo(
    () =>
      expenses.filter(
        (e) => expFilterCat === 'All' || e.category === expFilterCat
      ),
    [expenses, expFilterCat]
  );

  const { lang } = useLanguage();
  const t = L[lang];

  if (currentUser?.role !== 'owner') {
    setActiveRoute('dashboard');
    return null;
  }

  const handleMatchExpected = () => {
    let remaining = Math.max(0, Math.round(expectedCash));
    const n500 = Math.floor(remaining / 500);
    remaining -= n500 * 500;
    const n200 = Math.floor(remaining / 200);
    remaining -= n200 * 200;
    const n100 = Math.floor(remaining / 100);
    remaining -= n100 * 100;
    const n50 = Math.floor(remaining / 50);
    remaining -= n50 * 50;
    const n20 = Math.floor(remaining / 20);
    remaining -= n20 * 20;
    setCounts({ n500, n200, n100, n50, n20, n10: remaining });
    showToast(`Denomination counter matched to ${formatINRDecimals(expectedCash)}`);
  };

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(0, Number(expAmount) || 0);
    if (!expDescription.trim() || amt <= 0) {
      showToast('Enter description and a valid amount', 'warning');
      return;
    }
    addExpense({
      category: expCategory,
      description: expDescription.trim(),
      paidBy: expPaidBy.trim() || 'Ramesh K.',
      paymentSource: expSource,
      amount: amt,
    });
    setExpDescription('');
    setExpAmount('');
  };

  const handleSubmitClose = () => {
    submitDailyClosing(physicalCounted, retainedFloat, closingRemarks.trim() || 'Balanced drawer close.');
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
              दिन के अंत में नकद दराज मिलान, पेटी कैश खर्च खाता, और मासिक लाभ-हानि
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Financials sections"
            className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant"
          >
            {[
              { id: 'closing', label: t.dailyClosing },
              { id: 'expenses', label: t.expenses },
              { id: 'pnl', label: 'मासिक लाभ-हानि' },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id as FinancialsTab)}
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
      </header>

      <main className="flex-1 p-4 lg:p-6 pb-20 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        {/* Top Summary Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">प्रारंभिक नकद (25 Dec)</span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {formatINRDecimals(openingFloat)}
            </span>
            <span className="text-body-sm text-light-on-surface-variant">24 Dec क्लोज़िंग से बचाया</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">नकद बिक्री आवक</span>
            <span className="font-headline text-headline-md text-success tabular-nums">
              + {formatINRDecimals(cashInflow)}
            </span>
            <span className="text-body-sm text-light-on-surface-variant">काउंटर नकद इनवॉइस</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">नकद खर्च (आज)</span>
            <span className="font-headline text-headline-md text-light-error tabular-nums">
              − {formatINRDecimals(todayPettyExpenses)}
            </span>
            <span className="text-body-sm text-light-on-surface-variant">
              {expenses.filter((e) => e.date === '25 Dec' && e.paymentSource === 'Petty Cash').length} पेटी कैश वाउचर
            </span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">अपेक्षित दराज नकद</span>
            <span className="font-headline text-headline-md text-light-primary tabular-nums">
              {formatINRDecimals(expectedCash)}
            </span>
            <span className={`text-body-sm font-medium ${todayShiftLocked ? 'text-success' : 'text-warning'}`}>
              {todayShiftLocked ? 'शिफ्ट लॉक और सिंक' : 'शाम की लॉक बाकी'}
            </span>
          </div>
        </section>

        {/* TAB 1: DAILY CASH CLOSING */}
        {activeTab === 'closing' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Denomination Counter */}
            <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
              <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Banknote className="w-5 h-5 text-light-primary" />
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      Physical Cash Denomination Count
                    </h2>
                    <p className="text-body-sm text-light-on-surface-variant">
                      Count notes and coins in Counter 1 drawer before handover
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleMatchExpected}
                  className="px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-label-sm hover:bg-light-surface-container-low"
                >
                  Match Expected
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                    <tr>
                      <th className="px-4 py-2.5 text-label-sm uppercase">Denomination</th>
                      <th className="px-4 py-2.5 text-label-sm uppercase text-right">Count</th>
                      <th className="px-4 py-2.5 text-label-sm uppercase text-right">Total Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-body-md">
                    {DENOMINATIONS.map((d) => {
                      const c = Math.max(0, counts[d.key] || 0);
                      return (
                        <tr key={d.key}>
                          <td className="px-4 py-2.5 font-body text-light-on-surface">{d.label}</td>
                          <td className="px-4 py-2.5 text-right">
                            <input
                              type="number"
                              min={0}
                              value={c}
                              onChange={(e) =>
                                setCounts((prev) => ({
                                  ...prev,
                                  [d.key]: Math.max(0, Number(e.target.value) || 0),
                                }))
                              }
                              className="w-24 text-right rounded-sm border border-light-outline-variant bg-light-surface px-2.5 py-1 font-mono text-mono-md tabular-nums focus:border-light-primary"
                            />
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-mono-md tabular-nums text-light-on-surface">
                            {formatINRDecimals(c * d.value)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-light-surface-container-low border-t border-light-outline-variant">
                    <tr>
                      <td className="px-4 py-3 font-headline text-title-md text-light-on-surface" colSpan={2}>
                        Total Counted Physical Cash
                      </td>
                      <td className="px-4 py-3 text-right font-headline text-headline-md text-light-primary tabular-nums">
                        {formatINRDecimals(physicalCounted)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            {/* Reconciliation Sign-off Card */}
            <section className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4">
              <div className="border-b border-light-outline-variant pb-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Reconciliation &amp; Lock Shift
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Compare drawer count against system expected cash
                </p>
              </div>

              <div className="flex flex-col gap-2 text-body-sm">
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Expected System Cash</span>
                  <span className="font-mono tabular-nums">{formatINRDecimals(expectedCash)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Physical Counted Cash</span>
                  <span className="font-mono tabular-nums font-semibold">{formatINRDecimals(physicalCounted)}</span>
                </div>
                <div className="pt-2 border-t border-light-outline-variant flex justify-between items-center">
                  <span className="font-label text-label-lg text-light-on-surface">Variance</span>
                  <span
                    className={`font-mono text-mono-md tabular-nums font-semibold ${
                      variance === 0 ? 'text-success' : variance > 0 ? 'text-warning' : 'text-light-error'
                    }`}
                  >
                    {variance === 0
                      ? '₹0.00 (Balanced)'
                      : variance > 0
                      ? `+ ${formatINRDecimals(variance)} (Excess)`
                      : formatINRDecimals(variance) + ' (Shortage)'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-light-outline-variant text-body-sm">
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">Retain Next-Day Float</span>
                  <input
                    type="number"
                    min={0}
                    value={retainedFloat}
                    onChange={(e) => setRetainedFloat(Math.max(0, Number(e.target.value) || 0))}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm tabular-nums focus:border-light-primary"
                  />
                </label>
                <div className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">Deposit to Bank</span>
                  <div className="rounded-sm border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm tabular-nums text-light-on-surface">
                    {formatINRDecimals(depositAmount)}
                  </div>
                </div>
              </div>

              <label className="flex flex-col gap-1 text-body-sm">
                <span className="text-label-sm text-light-on-surface-variant">{t.notes}</span>
                <textarea
                  rows={2}
                  value={closingRemarks}
                  onChange={(e) => setClosingRemarks(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                />
              </label>

              <button
                type="button"
                onClick={handleSubmitClose}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container"
              >
                {todayShiftLocked ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.closeDay}</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>{t.closeDay}</span>
                  </>
                )}
              </button>
            </section>

            {/* Closing History Table */}
            <section className="lg:col-span-12 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
              <div className="p-4 border-b border-light-outline-variant">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {t.closingHistory}
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Locked evening shift reconciliations synced with Owner Control Centre
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                    <tr>
                      <th className="px-4 py-3 text-label-sm uppercase">Date &amp; Ref</th>
                      <th className="px-3 py-3 text-label-sm uppercase">Closed By</th>
                      <th className="px-3 py-3 text-label-sm uppercase text-right">Opening</th>
                      <th className="px-3 py-3 text-label-sm uppercase text-right">Cash Inflow</th>
                      <th className="px-3 py-3 text-label-sm uppercase text-right">{t.expenses}</th>
                      <th className="px-3 py-3 text-label-sm uppercase text-right">Counted</th>
                      <th className="px-3 py-3 text-label-sm uppercase text-right">Variance</th>
                      <th className="px-4 py-3 text-label-sm uppercase">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-body-sm">
                    {closings.map((c) => (
                      <tr key={c.id} className="hover:bg-light-surface-container-low/40">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="font-body text-title-md text-light-on-surface">{c.date}</p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            {c.id} · {c.time}
                          </p>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-light-on-surface">{c.closedBy}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums">{formatINR(c.openingFloat)}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-success">
                          {formatINR(c.cashInflow)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-light-error">
                          −{formatINR(c.cashExpenses)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums font-semibold">
                          {formatINR(c.countedCash)}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                            c.status === 'Balanced'
                              ? 'text-success'
                              : c.status === 'Excess'
                              ? 'text-warning'
                              : 'text-light-error'
                          }`}
                        >
                          {c.variance === 0 ? 'Balanced' : formatINR(c.variance)}
                        </td>
                        <td className="px-4 py-3 text-light-on-surface-variant">{c.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: EXPENSES LEDGER */}
        {activeTab === 'expenses' && (
          <div className="flex flex-col gap-5">
            {/* Inline Quick-Add Expense */}
            <form
              onSubmit={handleAddExpenseSubmit}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4"
            >
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {t.addExpense}
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Petty cash vouchers automatically deduct from today&apos;s expected drawer cash
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end text-body-sm">
                <label className="lg:col-span-2 flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">{t.category}</span>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as ExpenseVoucher['category'])}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                  >
                    <option value="Freight & Transport">Freight &amp; Transport</option>
                    <option value="Packing & Supplies">Packing &amp; Supplies</option>
                    <option value="Utilities & Rent">Utilities &amp; Rent</option>
                    <option value="Staff Welfare">Staff Welfare</option>
                  </select>
                </label>
                <label className="lg:col-span-4 flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">Description *</span>
                  <input
                    type="text"
                    value={expDescription}
                    onChange={(e) => setExpDescription(e.target.value)}
                    placeholder="e.g. Auto freight from Peenya Phase II"
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                  />
                </label>
                <label className="lg:col-span-2 flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">Paid By</span>
                  <input
                    type="text"
                    value={expPaidBy}
                    onChange={(e) => setExpPaidBy(e.target.value)}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                  />
                </label>
                <label className="lg:col-span-2 flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">Source</span>
                  <select
                    value={expSource}
                    onChange={(e) => setExpSource(e.target.value as ExpenseVoucher['paymentSource'])}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                  >
                    <option value="Petty Cash">Petty Cash</option>
                    <option value="HDFC UPI">HDFC UPI</option>
                    <option value="Bank NEFT">Bank NEFT</option>
                  </select>
                </label>
                <label className="lg:col-span-1 flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">{t.amount}</span>
                  <input
                    type="number"
                    min={1}
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    placeholder="₹"
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm tabular-nums focus:border-light-primary"
                  />
                </label>
                <button
                  type="submit"
                  className="lg:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
            </form>

            {/* Expenses Table */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
              <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Expense Voucher Register
                </h2>
                <div className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant text-label-sm">
                  {['All', 'Freight & Transport', 'Packing & Supplies', 'Utilities & Rent', 'Staff Welfare'].map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setExpFilterCat(cat)}
                        className={`px-2.5 py-1 rounded-sm whitespace-nowrap ${
                          expFilterCat === cat
                            ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                            : 'text-light-on-surface-variant hover:text-light-on-surface'
                        }`}
                      >
                        {cat === 'All' ? 'All' : cat.split(' ')[0]}
                      </button>
                    )
                  )}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                    <tr>
                      <th className="px-4 py-3 text-label-sm uppercase">Voucher ID</th>
                      <th className="px-3 py-3 text-label-sm uppercase">{t.date}</th>
                      <th className="px-3 py-3 text-label-sm uppercase">{t.category}</th>
                      <th className="px-3 py-3 text-label-sm uppercase">Description</th>
                      <th className="px-3 py-3 text-label-sm uppercase">Paid By · Source</th>
                      <th className="px-4 py-3 text-label-sm uppercase text-right">{t.amount}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-body-sm">
                    {filteredExpenses.map((e) => (
                      <tr key={e.id} className="hover:bg-light-surface-container-low/40">
                        <td className="px-4 py-3 font-mono text-mono-sm text-light-primary whitespace-nowrap">
                          {e.id}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-light-on-surface-variant">{e.date}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-light-on-surface">{e.category}</td>
                        <td className="px-3 py-3 text-light-on-surface">{e.description}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-light-on-surface-variant">
                          {e.paidBy} · {e.paymentSource}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-light-error whitespace-nowrap">
                          {formatINRDecimals(e.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: MONTHLY P&L */}
        {activeTab === 'pnl' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
              <div className="p-4 border-b border-light-outline-variant flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Trading Account (December 2026)
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant">
                    Revenue vs Weighted-Average Cost of Goods Sold (WAC)
                  </p>
                </div>
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
              <div className="p-5 flex flex-col gap-3 text-body-md">
                <div className="flex justify-between">
                  <span className="text-light-on-surface">Gross Sales Revenue</span>
                  <span className="font-mono tabular-nums">₹18,42,600.00</span>
                </div>
                <div className="flex justify-between text-light-error">
                  <span>Less: Sales Returns &amp; Credit Notes</span>
                  <span className="font-mono tabular-nums">− ₹24,100.00</span>
                </div>
                <div className="pt-2 border-t border-light-outline-variant flex justify-between font-semibold">
                  <span>Net Revenue</span>
                  <span className="font-mono tabular-nums">₹18,18,500.00</span>
                </div>
                <div className="flex justify-between text-light-on-surface-variant">
                  <span>Less: Cost of Goods Sold (WAC)</span>
                  <span className="font-mono tabular-nums">− ₹13,67,510.00</span>
                </div>
                <div className="pt-3 border-t border-light-outline-variant flex justify-between items-baseline">
                  <div>
                    <p className="font-headline text-title-md text-light-on-surface">Gross Profit</p>
                    <p className="text-body-sm text-success">24.8% gross margin</p>
                  </div>
                  <span className="font-headline text-headline-lg text-success tabular-nums">
                    ₹4,50,990.00
                  </span>
                </div>
              </div>
            </section>

            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
              <div className="p-4 border-b border-light-outline-variant">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Operating Expenses &amp; Net Profit
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Monthly store overheads deducted from gross margin
                </p>
              </div>
              <div className="p-5 flex flex-col gap-3 text-body-md">
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Shop &amp; Godown Rent</span>
                  <span className="font-mono tabular-nums">₹48,000.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Staff Salaries &amp; Incentives</span>
                  <span className="font-mono tabular-nums">₹58,500.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Freight, Packing &amp; Petty Cash</span>
                  <span className="font-mono tabular-nums">₹36,050.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Utilities, Power &amp; Software</span>
                  <span className="font-mono tabular-nums">₹8,400.00</span>
                </div>
                <div className="pt-2 border-t border-light-outline-variant flex justify-between text-light-error">
                  <span>Total Operating Expenses</span>
                  <span className="font-mono tabular-nums">− ₹1,50,950.00</span>
                </div>
                <div className="pt-3 border-t border-light-outline-variant flex justify-between items-baseline">
                  <div>
                    <p className="font-headline text-title-md text-light-on-surface">Net Operating Profit</p>
                    <p className="text-body-sm text-light-primary">16.5% net profit margin</p>
                  </div>
                  <span className="font-headline text-headline-lg text-light-primary tabular-nums">
                    ₹3,00,040.00
                  </span>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </>
  );
};
