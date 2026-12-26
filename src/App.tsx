/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Layout } from './components/Layout';
import { StoreProvider, useStore } from './context/StoreContext';
import { LanguageProvider } from './context/LanguageContext';
import { ControlCentre } from './pages/ControlCentre';
import { CustomersSuppliers } from './pages/CustomersSuppliers';
import { EmployeesAudit } from './pages/EmployeesAudit';
import { FinancialsClosing } from './pages/FinancialsClosing';
import { Login } from './pages/Login';
import { ProductMaster } from './pages/ProductMaster';
import { PurchaseInward } from './pages/PurchaseInward';
import { ReportsGST } from './pages/ReportsGST';
import { SalesPOS } from './pages/SalesPOS';
import { StaffDashboard } from './pages/StaffDashboard';
import { StockLedger } from './pages/StockLedger';
import { TaxInvoicePreview } from './pages/TaxInvoicePreview';
import { InvoiceList } from './pages/InvoiceList';
import { Demo } from './pages/Demo';

const STAFF_ALLOWED: string[] = ['dashboard', 'sales-pos', 'products', 'inventory-ledger', 'customers', 'purchases', 'invoice-preview', 'invoice-list'];

const AppContent: React.FC = () => {
  const { activeRoute, currentUser, setActiveRoute } = useStore();

  const isStaff = currentUser?.role === 'staff';

  if (isStaff && !STAFF_ALLOWED.includes(activeRoute)) {
    setActiveRoute('dashboard');
    return null;
  }

  switch (activeRoute) {
    case 'demo':
      return <Demo />;
    case 'dashboard':
      return isStaff ? <StaffDashboard /> : <ControlCentre />;
    case 'sales-pos':
      return <SalesPOS />;
    case 'products':
      return <ProductMaster />;
    case 'purchases':
      return <PurchaseInward />;
    case 'inventory-ledger':
      return <StockLedger />;
    case 'customers':
    case 'suppliers':
      return <CustomersSuppliers />;
    case 'financials':
      return <FinancialsClosing />;
    case 'reports':
      return <ReportsGST />;
    case 'employees':
    case 'audit':
      return <EmployeesAudit />;
    case 'invoice-preview':
      return <TaxInvoicePreview />;
    case 'invoice-list':
      return <InvoiceList />;
    default:
      return isStaff ? <StaffDashboard /> : <ControlCentre />;
  }
};

const AppRoot: React.FC = () => {
  const { currentUser } = useStore();
  if (!currentUser) return <Login />;
  return (
    <Layout>
      <AppContent />
    </Layout>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <StoreProvider>
        <AppRoot />
      </StoreProvider>
    </LanguageProvider>
  );
}
