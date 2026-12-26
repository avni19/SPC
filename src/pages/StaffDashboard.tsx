import React, { useMemo } from 'react';
import {
  ScanBarcode,
  Package,
  Warehouse,
  Users,
  Truck,
  FileText,
  Clock,
  IndianRupee,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { formatINR } from '../utils/format';

const L = {
  en: {
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    fallbackName: 'Staff',
    todayBills: "Today's Bills",
    todaySales: "Today's Sales",
    invoicesCreated: 'invoices created',
    collectedToday: 'collected today',
    quickActions: 'Quick actions',
    recentActivity: 'Recent activity',
    newInvoice: 'New Invoice',
    products: 'Products',
    stock: 'Stock',
    customers: 'Customers',
    purchaseGrn: 'Purchase / GRN',
    myInvoices: 'My Invoices',
  },
  hi: {
    goodMorning: 'सुप्रभात',
    goodAfternoon: 'नमस्ते',
    goodEvening: 'शुभ संध्या',
    fallbackName: 'स्टाफ',
    todayBills: 'आज के बिल',
    todaySales: 'आज की बिक्री',
    invoicesCreated: 'बिल बनाए गए',
    collectedToday: 'आज की वसूली',
    quickActions: 'त्वरित क्रियाएं',
    recentActivity: 'हाल की गतिविधि',
    newInvoice: 'नया बिल',
    products: 'उत्पाद',
    stock: 'स्टॉक',
    customers: 'ग्राहक',
    purchaseGrn: 'खरीद / GRN',
    myInvoices: 'मेरे बिल',
  },
};

export const StaffDashboard: React.FC = () => {
  const { currentUser, invoices, auditEvents, setActiveRoute } = useStore();
  const { lang } = useLanguage();
  const t = L[lang];
  const name = currentUser?.name ?? t.fallbackName;

  const todayStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const myInvoices = useMemo(
    () => invoices.filter(inv => inv.billedBy === name),
    [invoices, name]
  );

  const todayInvoices = useMemo(
    () => myInvoices.filter(inv => inv.date === todayStr),
    [myInvoices, todayStr]
  );

  const todayTotal = todayInvoices.reduce((s, inv) => s + inv.grandTotal, 0);

  const recentActivity = useMemo(
    () => auditEvents.filter(e => e.user === name).slice(0, 8),
    [auditEvents, name]
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t.goodMorning : hour < 17 ? t.goodAfternoon : t.goodEvening;

  const quickActions = [
    { label: t.newInvoice, icon: ScanBarcode, route: 'sales-pos' as const, color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' },
    { label: t.products, icon: Package, route: 'products' as const, color: 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100' },
    { label: t.stock, icon: Warehouse, route: 'inventory-ledger' as const, color: 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100' },
    { label: t.customers, icon: Users, route: 'customers' as const, color: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100' },
    { label: t.purchaseGrn, icon: Truck, route: 'purchases' as const, color: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100' },
    { label: t.myInvoices, icon: FileText, route: 'invoice-preview' as const, color: 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100' },
  ];

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-headline text-headline-sm text-light-on-surface">
          {greeting}, {name}
        </h1>
        <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Today's Stats */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveRoute('invoice-preview')}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 text-left hover:bg-light-surface-container-low transition-colors"
        >
          <div className="flex items-center gap-2 text-light-on-surface-variant mb-1">
            <FileText className="w-4 h-4" />
            <span className="font-body text-label-sm uppercase tracking-wide">{t.todayBills}</span>
          </div>
          <p className="font-headline text-display-sm text-light-on-surface">{todayInvoices.length}</p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{t.invoicesCreated}</p>
        </button>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4">
          <div className="flex items-center gap-2 text-light-on-surface-variant mb-1">
            <IndianRupee className="w-4 h-4" />
            <span className="font-body text-label-sm uppercase tracking-wide">{t.todaySales}</span>
          </div>
          <p className="font-headline text-title-lg text-light-on-surface">{formatINR(todayTotal)}</p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{t.collectedToday}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="font-headline text-title-sm text-light-on-surface mb-3">{t.quickActions}</h2>
        <div className="grid grid-cols-3 gap-2">
          {quickActions.map(a => {
            const Icon = a.icon;
            return (
              <button
                key={a.route}
                type="button"
                onClick={() => setActiveRoute(a.route)}
                className={`flex flex-col items-center gap-2 py-4 px-2 rounded-xl border font-body text-label-md transition-colors ${a.color}`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-center leading-tight">{a.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <div>
          <h2 className="font-headline text-title-sm text-light-on-surface mb-3">{t.recentActivity}</h2>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl divide-y divide-light-outline-variant">
            {recentActivity.map(event => (
              <div key={event.id} className="flex items-start gap-3 p-3">
                <div className="w-7 h-7 rounded-full bg-light-surface-container flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-light-on-surface-variant" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-body text-label-md text-light-on-surface truncate">{event.title}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">{event.detail}</p>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">{event.shortTime}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
