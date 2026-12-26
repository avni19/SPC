import React, { useState } from 'react';
import {
  LayoutDashboard,
  ScanBarcode,
  Package,
  Truck,
  Warehouse,
  Users,
  Factory,
  Wallet,
  FileSpreadsheet,
  IdCard,
  ShieldCheck,
  X,
  Menu,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  LogOut,
  RotateCcw,
  Languages,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { AppRoute } from '../types';
import { BrandMark } from './BrandMark';

const L = {
  en: {
    dashboard: 'Control Centre',
    salesPos: 'Sales & Billing (POS)',
    products: 'Product Master',
    purchases: 'Purchase & Inward',
    inventory: 'Stock Ledger',
    customers: 'Customers (B2B/B2C)',
    suppliers: 'Suppliers',
    financials: 'Financials & Closing',
    reports: 'Reports & GST',
    employees: 'Employees & Roles',
    audit: 'Audit & Approvals',
    myDashboard: 'My Dashboard',
    demoTour: '🎬 Demo Tour',
    factoryReset: 'Factory Reset',
    factoryResetConfirm: 'Factory Reset: delete ALL data and start blank?\nThis cannot be undone.',
    signOut: 'Sign out',
    closeNav: 'Close navigation',
    openNav: 'Open navigation',
    dismiss: 'Dismiss message',
  },
  hi: {
    dashboard: 'कंट्रोल सेंटर',
    salesPos: 'बिक्री & बिलिंग (POS)',
    products: 'उत्पाद मास्टर',
    purchases: 'खरीद & माल आवक',
    inventory: 'स्टॉक बही',
    customers: 'ग्राहक (B2B/B2C)',
    suppliers: 'आपूर्तिकर्ता',
    financials: 'वित्त & क्लोज़िंग',
    reports: 'रिपोर्ट & GST',
    employees: 'कर्मचारी & भूमिकाएं',
    audit: 'ऑडिट & अनुमोदन',
    myDashboard: 'मेरा डैशबोर्ड',
    demoTour: '🎬 डेमो टूर देखें',
    factoryReset: 'फ़ैक्टरी रीसेट',
    factoryResetConfirm: 'फ़ैक्टरी रीसेट: सभी डेटा हटाएं?\nयह क्रिया पूर्ववत नहीं की जा सकती।',
    signOut: 'साइन आउट',
    closeNav: 'नेविगेशन बंद करें',
    openNav: 'नेविगेशन खोलें',
    dismiss: 'संदेश बंद करें',
  },
};


interface NavItem {
  route: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeType?: 'sku' | 'approvals';
  onClickExtra?: () => void;
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeRoute,
    setActiveRoute,
    pendingApprovalCount,
    products,
    toast,
    dismissToast,
    activeOperator,
    setAuditTabTarget,
    currentUser,
    logout,
    resetDemoData,
  } = useStore();
  const { lang, setLang } = useLanguage();
  const t = L[lang];
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const skuDisplayCount = (COMPANY_INFO.totalCatalogueBaseline + Math.max(0, products.length - 10)).toLocaleString('en-IN');

  const navItems: NavItem[] = [
    { route: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { route: 'sales-pos', label: t.salesPos, icon: ScanBarcode },
    { route: 'products', label: t.products, icon: Package, badgeType: 'sku' },
    { route: 'purchases', label: t.purchases, icon: Truck },
    { route: 'inventory-ledger', label: t.inventory, icon: Warehouse },
    { route: 'customers', label: t.customers, icon: Users },
    { route: 'suppliers', label: t.suppliers, icon: Factory },
    { route: 'financials', label: t.financials, icon: Wallet },
    { route: 'reports', label: t.reports, icon: FileSpreadsheet },
    { route: 'employees', label: t.employees, icon: IdCard, onClickExtra: () => setAuditTabTarget('staff') },
    { route: 'audit', label: t.audit, icon: ShieldCheck, badgeType: 'approvals', onClickExtra: () => setAuditTabTarget('approvals') },
  ];

  const isOwner = currentUser?.role === 'owner';

  const visibleNavItems = isOwner
    ? navItems
    : navItems.filter(item =>
        ['sales-pos', 'products', 'inventory-ledger', 'customers', 'purchases'].includes(item.route)
      );

  const handleNav = (item: NavItem) => {
    item.onClickExtra?.();
    setActiveRoute(item.route);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const isNavActive = (route: AppRoute) => {
    if (activeRoute === 'invoice-preview' && route === 'sales-pos') return true;
    return activeRoute === route;
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-light-scrim/40 z-30 lg:hidden no-print"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Persistent Left Navigation Rail */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-40 w-64 shrink-0 h-screen bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between transition-transform duration-200 ease-out ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 flex flex-col gap-5 overflow-y-auto">
          {/* Brand Header */}
          <div className="flex items-center justify-between gap-3 px-2 py-1">
            <button
              type="button"
              onClick={() => handleNav(navItems[0])}
              className="flex items-center gap-3 text-left"
            >
              <div className="w-9 h-9 rounded bg-light-primary flex items-center justify-center text-light-on-primary shrink-0">
                <BrandMark size={22} />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-light-on-surface leading-tight">
                  {COMPANY_INFO.shortName}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {COMPANY_INFO.companyName}
                </span>
              </div>
            </button>
            <button
              type="button"
              aria-label={t.closeNav}
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Staff home button */}
          {!isOwner && (
            <button
              type="button"
              onClick={() => { setActiveRoute('dashboard'); setMobileNavOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-left transition-colors duration-100 ${
                activeRoute === 'dashboard'
                  ? 'bg-light-surface-container-low text-light-primary font-semibold text-label-lg'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface text-body-md'
              }`}
            >
              <LayoutDashboard className="w-[18px] h-[18px] shrink-0" />
              <span>{t.myDashboard}</span>
            </button>
          )}

          {/* Demo Tour Button — owner only */}
          {isOwner && (
          <button
            type="button"
            onClick={() => { setActiveRoute('demo'); setMobileNavOpen(false); window.scrollTo({ top: 0, behavior: 'auto' }); }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-left font-semibold text-label-lg transition-colors duration-100 ${
              activeRoute === 'demo'
                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <span className="text-lg">🎬</span>
            <span>{t.demoTour}</span>
          </button>
          )}

          {/* Primary Navigation */}
          <nav aria-label="Main modules" className="flex flex-col gap-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.route);
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-sm text-left transition-colors duration-100 whitespace-nowrap ${
                    active
                      ? 'bg-light-surface-container-low text-light-primary font-semibold text-label-lg'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface text-body-md'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badgeType === 'sku' && (
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        active ? 'text-light-primary' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {skuDisplayCount}
                    </span>
                  )}
                  {item.badgeType === 'approvals' && pendingApprovalCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full bg-light-error-container text-light-on-error-container text-label-sm tabular-nums">
                      {pendingApprovalCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Session Footer */}
        <div className="p-4 border-t border-light-outline-variant bg-light-surface-container-low/50 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-label-lg shrink-0">
              {activeOperator.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-body text-label-lg text-light-on-surface truncate">
                {activeOperator.name}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                {activeOperator.role}
              </p>
            </div>
          </div>
          {isOwner && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t.factoryResetConfirm)) {
                  resetDemoData();
                }
              }}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-body-sm text-light-on-surface-variant hover:text-light-error hover:border-light-error hover:bg-light-error-container/30 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.factoryReset}</span>
            </button>
          )}
          {/* Language Toggle */}
          <div className="flex items-center justify-center gap-1 p-0.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`flex-1 py-1 px-2 rounded-xs text-body-sm font-medium transition-colors ${lang === 'en' ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant hover:bg-light-surface-container'}`}
            >
              EN
            </button>
            <Languages className="w-3.5 h-3.5 text-light-on-surface-variant shrink-0" />
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`flex-1 py-1 px-2 rounded-xs text-body-sm font-medium transition-colors ${lang === 'hi' ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant hover:bg-light-surface-container'}`}
            >
              हिं
            </button>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-body-sm text-light-on-surface-variant hover:text-light-error hover:border-light-error hover:bg-light-error-container/30 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
              <span>{t.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Pass mobile menu trigger via context or render slim mobile bar */}
        <div className="lg:hidden no-print sticky top-0 z-20 flex items-center justify-between px-4 py-2.5 bg-light-surface-container-lowest border-b border-light-outline-variant">
          <button
            type="button"
            aria-label={t.openNav}
            onClick={() => setMobileNavOpen(true)}
            className="p-2 -ml-2 rounded-sm text-light-on-surface hover:bg-light-surface-container-low"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-headline text-title-md text-light-on-surface">
            {COMPANY_INFO.shortName}
          </span>
          <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-label-sm">
            {activeOperator.initials}
          </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col">{children}</div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-4 py-3 rounded shadow-lg font-body text-body-sm flex items-center gap-2.5 max-w-md"
        >
          {toast.tone === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-[#5CE19E] shrink-0" />
          )}
          {toast.tone === 'warning' && (
            <AlertTriangle className="w-4 h-4 text-[#FFD07A] shrink-0" />
          )}
          {toast.tone === 'error' && (
            <AlertCircle className="w-4 h-4 text-[#FFB4AB] shrink-0" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label={t.dismiss}
            className="opacity-70 hover:opacity-100 p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
