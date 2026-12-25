/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Layout } from './components/Layout';
import { StoreProvider, useStore } from './context/StoreContext';
import { ControlCentre } from './pages/ControlCentre';
import { CustomersSuppliers } from './pages/CustomersSuppliers';
import { EmployeesAudit } from './pages/EmployeesAudit';
import { FinancialsClosing } from './pages/FinancialsClosing';
import { ProductMaster } from './pages/ProductMaster';
import { PurchaseInward } from './pages/PurchaseInward';
import { ReportsGST } from './pages/ReportsGST';
import { SalesPOS } from './pages/SalesPOS';
import { StockLedger } from './pages/StockLedger';
import { TaxInvoicePreview } from './pages/TaxInvoicePreview';

const AppContent: React.FC = () => {
  const { activeRoute } = useStore();

  switch (activeRoute) {
    case 'dashboard':
      return <ControlCentre />;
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
    default:
      return <ControlCentre />;
  }
};

export default function App() {
  return (
    <StoreProvider>
      <Layout>
        <AppContent />
      </Layout>
    </StoreProvider>
  );
}
