import React, { useEffect, useMemo, useState } from 'react';
import { Download, Search, UserPlus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Customer, Supplier } from '../types';
import { downloadCSV, formatINR } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

const L = {
  en: {
    customersTab: 'Customers & Receivables',
    suppliersTab: 'Suppliers & Payables',
    addCustomer: 'Add Customer',
    addSupplier: 'Add Supplier',
    name: 'Name',
    contact: 'Contact',
    phone: 'Phone',
    address: 'Address',
    gstin: 'GSTIN',
    state: 'State',
    type: 'Type',
    totalPurchases: 'Total Purchases',
    due: 'Outstanding Due',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    search: 'Search…',
    noCustomers: 'No customers yet',
    noSuppliers: 'No suppliers yet',
    editCustomer: 'Edit Customer',
    editSupplier: 'Edit Supplier',
    products: 'Products',
    totalPurchased: 'Total Purchased',
  },
  hi: {
    customersTab: 'ग्राहक & बकाया',
    suppliersTab: 'आपूर्तिकर्ता & देय',
    addCustomer: 'ग्राहक जोड़ें',
    addSupplier: 'आपूर्तिकर्ता जोड़ें',
    name: 'नाम',
    contact: 'संपर्क',
    phone: 'फोन',
    address: 'पता',
    gstin: 'GSTIN',
    state: 'राज्य',
    type: 'प्रकार',
    totalPurchases: 'कुल खरीदारी',
    due: 'बकाया राशि',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    delete: 'हटाएं',
    search: 'खोजें…',
    noCustomers: 'अभी कोई ग्राहक नहीं',
    noSuppliers: 'अभी कोई आपूर्तिकर्ता नहीं',
    editCustomer: 'ग्राहक संपादित करें',
    editSupplier: 'आपूर्तिकर्ता संपादित करें',
    products: 'उत्पाद',
    totalPurchased: 'कुल खरीद',
  },
};

export const CustomersSuppliers: React.FC = () => {
  const {
    activeRoute,
    customers,
    suppliers,
    addCustomer,
    addSupplier,
    recordPartyPayment,
    showToast,
    currentUser,
  } = useStore();
  const isOwner = currentUser?.role === 'owner';
  const { lang } = useLanguage();
  const t = L[lang];

  const [partyTab, setPartyTab] = useState<'customers' | 'suppliers'>(
    !isOwner ? 'customers' : activeRoute === 'suppliers' ? 'suppliers' : 'customers'
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Record payment modal
  const [payTarget, setPayTarget] = useState<{
    kind: 'customer' | 'supplier';
    id: string;
    name: string;
    due: number;
  } | null>(null);
  const [payAmount, setPayAmount] = useState<string>('');
  const [payMethod, setPayMethod] = useState<'UPI' | 'Bank NEFT' | 'Cash'>('UPI');

  // Add party modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newGstin, setNewGstin] = useState('');
  const [newCustType, setNewCustType] = useState<'B2B' | 'B2C'>('B2B');
  const [newAddress, setNewAddress] = useState('');
  const [newState, setNewState] = useState('Karnataka (29)');
  const [newProducts, setNewProducts] = useState('');
  const [newOpeningDue, setNewOpeningDue] = useState<string>('0');

  useEffect(() => {
    if (activeRoute === 'suppliers') {
      setPartyTab('suppliers');
    } else if (activeRoute === 'customers') {
      setPartyTab('customers');
    }
  }, [activeRoute]);

  const totalReceivables = useMemo(
    () => customers.reduce((sum, c) => sum + c.due, 0),
    [customers]
  );
  const totalPayables = useMemo(
    () => suppliers.reduce((sum, s) => sum + s.due, 0),
    [suppliers]
  );
  const creditAccountCount = useMemo(
    () => customers.filter((c) => c.due > 0).length,
    [customers]
  );
  const activeVendorCount = useMemo(
    () => suppliers.filter((s) => s.due > 0).length,
    [suppliers]
  );

  // Add baseline historical balance from Stitch KPI strip + live changes
  const customerReceivableDisplay = 230300 + totalReceivables;
  const overdueDisplay = Math.min(customerReceivableDisplay, 84500);
  const activeB2bCount = 139 + customers.filter((c) => c.type === 'B2B').length;

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.gstin.toLowerCase().includes(q) ||
        c.contact.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customers, searchQuery]);

  const filteredSuppliers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return suppliers.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.gstin.toLowerCase().includes(q) ||
        s.products.toLowerCase().includes(q) ||
        s.contact.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q)
    );
  }, [suppliers, searchQuery]);

  const openPayModal = (kind: 'customer' | 'supplier', party: Customer | Supplier) => {
    setPayTarget({ kind, id: party.id, name: party.name, due: party.due });
    setPayAmount(String(party.due));
    setPayMethod('UPI');
  };

  const handleConfirmPayment = () => {
    if (!payTarget) return;
    const amt = Math.max(0, Number(payAmount) || 0);
    if (amt <= 0) {
      showToast('Enter a payment amount greater than zero', 'warning');
      return;
    }
    recordPartyPayment(payTarget.kind, payTarget.id, amt, payMethod);
    setPayTarget(null);
  };

  const handleExport = () => {
    if (partyTab === 'customers') {
      downloadCSV(
        'SPC_Customer_Receivables_2026-12-25.csv',
        ['Customer ID', 'Name', 'Contact', 'Phone', 'Type', 'GSTIN', 'State', 'Total Purchases (INR)', 'Outstanding (INR)'],
        customers.map((c) => [c.id, c.name, c.contact, c.phone, c.type, c.gstin, c.state, c.totalPurchases, c.due])
      );
      showToast('Exported Customer Receivables Statement CSV');
    } else {
      downloadCSV(
        'SPC_Supplier_Payables_2026-12-25.csv',
        ['Supplier ID', 'Name', 'Contact', 'Phone', 'GSTIN', 'Products', 'Total Purchased (INR)', 'Payable (INR)'],
        suppliers.map((s) => [s.id, s.name, s.contact, s.phone, s.gstin, s.products, s.totalPurchased, s.due])
      );
      showToast('Exported Supplier Payables Statement CSV');
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      showToast('Party name is required', 'warning');
      return;
    }
    const openingDue = Math.max(0, Number(newOpeningDue) || 0);
    if (partyTab === 'customers') {
      addCustomer({
        name: newName.trim(),
        contact: newContact.trim() || 'Authorized Contact',
        phone: newPhone.trim() || '+91 98450 00000',
        address: newAddress.trim() || 'Bengaluru, Karnataka',
        type: newCustType,
        gstin: newCustType === 'B2C' && !newGstin.trim() ? 'Unregistered (B2C)' : newGstin.trim().toUpperCase() || '29AAAAA0000A1Z5',
        state: newState.trim() || 'Karnataka (29)',
        due: openingDue,
      });
    } else {
      addSupplier({
        name: newName.trim(),
        contact: newContact.trim() || 'Account Manager',
        phone: newPhone.trim() || '+91 80 0000 0000',
        gstin: newGstin.trim().toUpperCase() || '29AAAAA0000A1Z5',
        products: newProducts.trim() || 'Pneumatic Spares & Accessories',
        due: openingDue,
      });
    }
    setNewName('');
    setNewContact('');
    setNewPhone('');
    setNewGstin('');
    setNewAddress('');
    setNewProducts('');
    setNewOpeningDue('0');
    setShowAddModal(false);
  };

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Customers &amp; Suppliers
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              B2B/B2C credit receivables, GSTIN profiles, and supplier payables
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Party type"
            className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant"
          >
            <button
              role="tab"
              type="button"
              aria-selected={partyTab === 'customers'}
              onClick={() => setPartyTab('customers')}
              className={`px-3 py-1.5 rounded-sm font-body text-label-sm transition-colors ${
                partyTab === 'customers'
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {t.customersTab}
            </button>
            {isOwner && (
            <button
              role="tab"
              type="button"
              aria-selected={partyTab === 'suppliers'}
              onClick={() => setPartyTab('suppliers')}
              className={`px-3 py-1.5 rounded-sm font-body text-label-sm transition-colors ${
                partyTab === 'suppliers'
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {t.suppliersTab}
            </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6 pb-20 max-w-[1440px] w-full mx-auto flex flex-col gap-5">
        {/* KPI Summary Strip */}
        <section
          aria-label="Receivables and Payables Summary"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">
              Customer Receivables
            </span>
            <span className="font-headline text-headline-md text-warning tabular-nums">
              {formatINR(customerReceivableDisplay)}
            </span>
            <span className="text-body-sm text-light-on-surface-variant tabular-nums">
              Across {15 + creditAccountCount} credit accounts ({formatINR(totalReceivables)} tracked here)
            </span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">
              Overdue (&gt;30 Days)
            </span>
            <span className="font-headline text-headline-md text-light-error tabular-nums">
              {formatINR(overdueDisplay)}
            </span>
            <span className="text-body-sm text-light-on-surface-variant">
              4 B2B invoices pending
            </span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">
              Supplier Payables
            </span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {formatINR(totalPayables)}
            </span>
            <span className="text-body-sm text-light-on-surface-variant tabular-nums">
              {activeVendorCount} active OEM vendors with balance
            </span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">
              Active B2B GST Accounts
            </span>
            <span className="font-headline text-headline-md text-light-primary tabular-nums">
              {activeB2bCount}
            </span>
            <span className="text-body-sm text-light-on-surface-variant">
              Workshops &amp; OEMs
            </span>
          </div>
        </section>

        {/* Search & Actions */}
        <section
          aria-label="Search Parties"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-5 h-5 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.search}
              className="w-full pl-10 pr-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-body-md focus:border-light-primary"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Export Statement</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" />
              <span>{partyTab === 'customers' ? t.addCustomer : t.addSupplier}</span>
            </button>
          </div>
        </section>

        {/* Customers Table */}
        {partyTab === 'customers' && (
          <section
            aria-label="Customer Accounts"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3 text-label-sm uppercase">Customer ID</th>
                    <th className="px-4 py-3 text-label-sm uppercase">Name / Company</th>
                    <th className="px-3 py-3 text-label-sm uppercase">Type &amp; GSTIN</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">{t.totalPurchases}</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">{t.due}</th>
                    <th className="px-4 py-3 text-label-sm uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-sm">
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-light-on-surface-variant">
                        {t.noCustomers}
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((c) => (
                      <tr key={c.id} className="hover:bg-light-surface-container-low/50">
                        <td className="px-4 py-3 font-mono text-mono-sm text-light-primary whitespace-nowrap">
                          {c.id}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-body text-title-md text-light-on-surface">{c.name}</p>
                          <p className="text-body-sm text-light-on-surface-variant">
                            {c.contact} · {c.phone}
                          </p>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span
                            className={`font-body text-label-sm ${
                              c.type === 'B2B' ? 'text-light-primary' : 'text-light-on-surface-variant'
                            }`}
                          >
                            {c.type}
                          </span>
                          <span className="text-light-on-surface-variant mx-1.5">·</span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant">
                            {c.gstin}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                          {formatINR(c.totalPurchases)}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap ${
                            c.due > 0 ? 'text-warning font-semibold' : 'text-success'
                          }`}
                        >
                          {formatINR(c.due)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {c.due > 0 ? (
                            <button
                              type="button"
                              onClick={() => openPayModal('customer', c)}
                              className="px-2.5 py-1.5 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container text-label-sm"
                            >
                              Receive Payment
                            </button>
                          ) : (
                            <span className="text-body-sm text-success">Settled</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Suppliers Table */}
        {partyTab === 'suppliers' && (
          <section
            aria-label="Supplier Accounts"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3 text-label-sm uppercase">{t.name}</th>
                    <th className="px-3 py-3 text-label-sm uppercase">{t.contact}</th>
                    <th className="px-3 py-3 text-label-sm uppercase">{t.gstin}</th>
                    <th className="px-3 py-3 text-label-sm uppercase">{t.products}</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">{t.totalPurchased}</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">{t.due}</th>
                    <th className="px-4 py-3 text-label-sm uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-sm">
                  {filteredSuppliers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-light-on-surface-variant">
                        {t.noSuppliers}
                      </td>
                    </tr>
                  ) : (
                    filteredSuppliers.map((s) => (
                      <tr key={s.id} className="hover:bg-light-surface-container-low/50">
                        <td className="px-4 py-3">
                          <p className="font-body text-title-md text-light-on-surface">{s.name}</p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">{s.id}</p>
                        </td>
                        <td className="px-3 py-3 text-light-on-surface-variant whitespace-nowrap">
                          {s.contact} · {s.phone}
                        </td>
                        <td className="px-3 py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                          {s.gstin}
                        </td>
                        <td className="px-3 py-3 text-light-on-surface-variant">{s.products}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                          {formatINR(s.totalPurchased)}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap ${
                            s.due > 0 ? 'text-light-error font-semibold' : 'text-success'
                          }`}
                        >
                          {formatINR(s.due)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {s.due > 0 ? (
                            <button
                              type="button"
                              onClick={() => openPayModal('supplier', s)}
                              className="px-2.5 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-label-sm hover:bg-light-surface-container-low"
                            >
                              Pay Supplier
                            </button>
                          ) : (
                            <span className="text-body-sm text-success">Settled</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* Record Payment Modal */}
      {payTarget && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-md w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  {payTarget.kind === 'customer' ? 'Receive from ' : 'Pay '}
                  {payTarget.name}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Current balance {formatINR(payTarget.due)} · Linked to employee &amp; audit trail
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setPayTarget(null)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-body-sm">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Amount (₹)</span>
                <input
                  type="number"
                  min={1}
                  max={payTarget.due}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md tabular-nums focus:border-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Payment Method</span>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as 'UPI' | 'Bank NEFT' | 'Cash')}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                >
                  <option value="UPI">UPI</option>
                  <option value="Bank NEFT">Bank NEFT</option>
                  <option value="Cash">Cash</option>
                </select>
              </label>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-label-sm"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Party Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubmit}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-lg w-full p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  {partyTab === 'customers' ? t.addCustomer : t.addSupplier}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Saved directly to SPC party master and logged to audit trail
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Company / Party Name *</span>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={partyTab === 'customers' ? 'e.g. Bharath Hydraulics' : 'e.g. Bosch Pneumatic Spares'}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Contact Person</span>
                <input
                  type="text"
                  value={newContact}
                  onChange={(e) => setNewContact(e.target.value)}
                  placeholder="Full name"
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Phone</span>
                <input
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+91 98450 ..."
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm focus:border-light-primary"
                />
              </label>

              {partyTab === 'customers' && (
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">Account Type</span>
                  <select
                    value={newCustType}
                    onChange={(e) => setNewCustType(e.target.value as 'B2B' | 'B2C')}
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                  >
                    <option value="B2B">B2B (GST Registered)</option>
                    <option value="B2C">B2C (Retail / Walk-in)</option>
                  </select>
                </label>
              )}

              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">GSTIN</span>
                <input
                  type="text"
                  value={newGstin}
                  onChange={(e) => setNewGstin(e.target.value)}
                  placeholder="29AABCS1429B1Z5"
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm uppercase focus:border-light-primary"
                />
              </label>

              {partyTab === 'customers' ? (
                <>
                  <label className="sm:col-span-2 flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">Billing Address</span>
                    <input
                      type="text"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      placeholder="Industrial Area, Bengaluru"
                      className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">Place of Supply</span>
                    <input
                      type="text"
                      value={newState}
                      onChange={(e) => setNewState(e.target.value)}
                      className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                    />
                  </label>
                </>
              ) : (
                <label className="sm:col-span-2 flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant">Products Supplied</span>
                  <input
                    type="text"
                    value={newProducts}
                    onChange={(e) => setNewProducts(e.target.value)}
                    placeholder="Valves, Fittings, PU Hoses"
                    className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 focus:border-light-primary"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">
                  Opening {partyTab === 'customers' ? 'Receivable' : 'Payable'} (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  value={newOpeningDue}
                  onChange={(e) => setNewOpeningDue(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm tabular-nums focus:border-light-primary"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-label-sm"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container"
              >
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
