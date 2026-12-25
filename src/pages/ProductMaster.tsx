import React, { useMemo, useState } from 'react';
import {
  Upload,
  Download,
  Plus,
  Search,
  Table as TableIcon,
  LayoutGrid,
  X,
  Copy,
  CloudUpload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COMPANY_INFO, PRODUCT_CATEGORIES } from '../data/seedData';
import { Product } from '../types';
import { downloadCSV, formatINR } from '../utils/format';

export const ProductMaster: React.FC = () => {
  const { products, addProduct, bulkImportProducts, showToast } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'healthy' | 'low' | 'out'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const [ledgerProductId, setLedgerProductId] = useState<string | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Add Product form state
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [brand, setBrand] = useState('SPC Heavy');
  const [category, setCategory] = useState(PRODUCT_CATEGORIES[0]);
  const [hsn, setHsn] = useState('8481');
  const [gst, setGst] = useState(18);
  const [rack, setRack] = useState('B2-04');
  const [purchase, setPurchase] = useState(950);
  const [selling, setSelling] = useState(1350);
  const [stock, setStock] = useState(20);
  const [unit, setUnit] = useState('pcs');

  const isDuplicateSku = useMemo(
    () => sku.trim().length > 0 && products.some((p) => p.id.toLowerCase() === sku.trim().toLowerCase()),
    [products, sku]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.hsn.includes(q) ||
        p.rack.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'all' || p.category === categoryFilter;
      let matchStock = true;
      if (stockFilter === 'healthy') matchStock = p.stock >= p.minStock;
      if (stockFilter === 'low') matchStock = p.stock > 0 && p.stock < p.minStock;
      if (stockFilter === 'out') matchStock = p.stock === 0;
      return matchQ && matchCat && matchStock;
    });
  }, [products, searchQuery, categoryFilter, stockFilter]);

  const lowCount = 16 + products.filter((p) => p.stock > 0 && p.stock < p.minStock).length;
  const outCount = 4 + products.filter((p) => p.stock === 0).length;
  const totalSkuLabel = (COMPANY_INFO.totalCatalogueBaseline + Math.max(0, products.length - 10)).toLocaleString('en-IN');

  const ledgerProduct = products.find((p) => p.id === ledgerProductId) ?? null;

  const renderStockText = (p: Product) => {
    if (p.stock === 0) {
      return <span className="font-mono text-mono-sm font-semibold text-light-error tabular-nums">0 {p.unit} (Out)</span>;
    }
    if (p.stock < p.minStock) {
      return <span className="font-mono text-mono-sm font-semibold text-warning tabular-nums">{p.stock} {p.unit} (Low)</span>;
    }
    return <span className="font-mono text-mono-sm font-semibold text-success tabular-nums">{p.stock} {p.unit}</span>;
  };

  const handleExport = () => {
    downloadCSV(
      'SPC_Product_Master_2026-12-25.csv',
      ['SKU', 'Barcode', 'Name', 'Brand', 'Category', 'HSN', 'GST %', 'Purchase (INR)', 'Selling (INR)', 'Rack', 'Stock', 'Unit'],
      products.map((p) => [
        p.id,
        p.barcode,
        p.name,
        p.brand,
        p.category,
        p.hsn,
        p.gst,
        p.purchase,
        p.selling,
        p.rack,
        p.stock,
        p.unit,
      ])
    );
    showToast(`Exported ${totalSkuLabel} SKUs to SPC_Product_Master_2026-12-25.csv`);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) {
      showToast('Enter product name and SKU code', 'warning');
      return;
    }
    const res = addProduct({
      id: sku.trim().toUpperCase(),
      barcode: barcode.trim() || `8904100${Math.floor(1000 + Math.random() * 8999)}`,
      name: name.trim(),
      brand: brand.trim() || 'SPC Heavy',
      category,
      hsn: hsn.trim() || '8481',
      gst,
      purchase,
      selling,
      minSelling: Math.round(selling * 0.9),
      rack: rack.trim().toUpperCase() || 'A1-01',
      stock,
      minStock: Math.max(5, Math.round(stock * 0.25)),
      unit,
    });
    if (!res.ok) {
      showToast(res.error ?? 'Could not save product', 'error');
      return;
    }
    setName('');
    setSku('');
    setBarcode('');
    setShowAddModal(false);
  };

  const handleRunSampleImport = () => {
    const sampleBatch: Product[] = [
      {
        id: 'SPC-FRL-050',
        barcode: '89041001050',
        name: 'FRL Air Prep Unit 3/4" (Heavy Duty)',
        brand: 'Janatics',
        category: 'FRL Units',
        hsn: '8481',
        gst: 18,
        purchase: 1780,
        selling: 2450,
        minSelling: 2200,
        rack: 'C1-09',
        stock: 16,
        minStock: 6,
        unit: 'set',
        opening: 16,
        inward: 0,
        outward: 0,
        customerReturns: 0,
        supplierReturns: 0,
        damaged: 0,
        adjustments: 0,
        soldQty: 0,
        revenue: 0,
      },
      {
        id: 'SPC-QC-088',
        barcode: '89041001088',
        name: 'Quick Release Coupling 1/4" BSP',
        brand: 'Festo',
        category: 'Industrial Valves & Cylinders',
        hsn: '7307',
        gst: 18,
        purchase: 145,
        selling: 220,
        minSelling: 195,
        rack: 'B1-14',
        stock: 85,
        minStock: 20,
        unit: 'pcs',
        opening: 85,
        inward: 0,
        outward: 0,
        customerReturns: 0,
        supplierReturns: 0,
        damaged: 0,
        adjustments: 0,
        soldQty: 0,
        revenue: 0,
      },
      // Intentional duplicate to prove duplicate guard
      products[0],
    ];
    bulkImportProducts(sampleBatch);
    setShowImportModal(false);
  };

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Product Master &amp; Inventory
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {totalSkuLabel} active pneumatic SKUs · HSN/GST, rack locations &amp; stock guardrails
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowImportModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Import CSV/Excel</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6 pb-16 max-w-[1440px] w-full mx-auto flex flex-col gap-5">
        {/* Summary Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-stretch">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">Total SKUs</span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">{totalSkuLabel}</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">Stock Valuation (WAC)</span>
            <span className="font-headline text-headline-md text-light-primary tabular-nums">₹48,92,600</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">Low-Stock Alerts</span>
            <span className="font-headline text-headline-md text-warning tabular-nums">{lowCount} SKUs</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">Out of Stock</span>
            <span className="font-headline text-headline-md text-light-error tabular-nums">{outCount} SKUs</span>
          </div>
        </section>

        {/* Filters */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-5 h-5 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Product Name, SKU, Barcode, HSN, or Rack (e.g., A1, 8483)..."
                className="w-full pl-10 pr-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface focus:border-light-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-sm border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface px-3 py-2 focus:border-light-primary"
              >
                <option value="all">All Categories</option>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <div className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-label-sm transition-colors ${
                    viewMode === 'table'
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <TableIcon className="w-4 h-4" />
                  <span>Table</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-label-sm transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Grid</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant">
              {(
                [
                  ['all', 'All Items'],
                  ['healthy', 'In Stock'],
                  ['low', 'Low Stock'],
                  ['out', 'Out of Stock'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStockFilter(key)}
                  className={`px-3 py-1 rounded-sm text-label-sm whitespace-nowrap transition-colors ${
                    stockFilter === key
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              Showing {filteredProducts.length} of {products.length} loaded SKUs ({totalSkuLabel} total)
            </span>
          </div>
        </section>

        {/* TABLE VIEW */}
        {viewMode === 'table' ? (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3 text-label-sm uppercase">SKU / Barcode</th>
                    <th className="px-4 py-3 text-label-sm uppercase">Product &amp; Brand</th>
                    <th className="px-3 py-3 text-label-sm uppercase">Category</th>
                    <th className="px-3 py-3 text-label-sm uppercase">HSN / GST</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">Purchase (₹)</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">Selling (₹)</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-center">Rack</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">Stock</th>
                    <th className="px-4 py-3 text-label-sm uppercase text-right">Ledger</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-sm">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-mono text-mono-sm text-light-primary">{p.id}</p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant">{p.barcode}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-body text-title-md text-light-on-surface">{p.name}</p>
                        <p className="text-body-sm text-light-on-surface-variant">
                          {p.brand} · Min sell: {formatINR(p.minSelling)}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-light-on-surface-variant">{p.category}</td>
                      <td className="px-3 py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                        {p.hsn} · {p.gst}%
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatINR(p.purchase)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums font-semibold text-light-on-surface whitespace-nowrap">
                        {formatINR(p.selling)}
                      </td>
                      <td className="px-3 py-3 text-center font-mono text-mono-sm whitespace-nowrap">{p.rack}</td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">{renderStockText(p)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setLedgerProductId(p.id)}
                          className="px-2.5 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-label-sm text-light-primary hover:bg-light-surface-container-low"
                        >
                          Ledger
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-4 py-10 text-center text-light-on-surface-variant">
                        No products match the current search and filter criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-stretch">
            {filteredProducts.map((p) => (
              <article
                key={p.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-primary">{p.id}</span>
                    {renderStockText(p)}
                  </div>
                  <h3 className="font-body text-title-md text-light-on-surface">{p.name}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {p.category} · Rack {p.rack}
                  </p>
                </div>
                <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-mono-md text-light-on-surface font-semibold tabular-nums">
                      {formatINR(p.selling)}{' '}
                      <span className="text-body-sm font-normal text-light-on-surface-variant">
                        / {p.unit}
                      </span>
                    </p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant">
                      HSN {p.hsn} · {p.gst}% GST
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLedgerProductId(p.id)}
                    className="px-2.5 py-1.5 rounded-sm border border-light-outline-variant text-label-sm text-light-primary hover:bg-light-surface-container-low"
                  >
                    Ledger
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {/* Stock Ledger Drill-down Modal */}
      {ledgerProduct && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-lg w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  {ledgerProduct.name}
                </h3>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">
                  {ledgerProduct.id} · Rack {ledgerProduct.rack} · Min Stock: {ledgerProduct.minStock} {ledgerProduct.unit}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close ledger"
                onClick={() => setLedgerProductId(null)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-light-surface-container-low rounded-sm p-4 flex flex-col gap-2 text-body-sm">
              <div className="flex justify-between">
                <span>Opening Stock</span>
                <span className="font-mono tabular-nums">{ledgerProduct.opening} {ledgerProduct.unit}</span>
              </div>
              <div className="flex justify-between text-success">
                <span>+ Purchases Inward (Confirmed GRN)</span>
                <span className="font-mono tabular-nums">+{ledgerProduct.inward} {ledgerProduct.unit}</span>
              </div>
              <div className="flex justify-between text-success">
                <span>+ Customer Returns</span>
                <span className="font-mono tabular-nums">+{ledgerProduct.customerReturns} {ledgerProduct.unit}</span>
              </div>
              <div className="flex justify-between text-light-error">
                <span>− Sales Outward</span>
                <span className="font-mono tabular-nums">−{ledgerProduct.outward} {ledgerProduct.unit}</span>
              </div>
              <div className="flex justify-between text-light-error">
                <span>− Damaged / Supplier Returns</span>
                <span className="font-mono tabular-nums">
                  −{ledgerProduct.damaged + ledgerProduct.supplierReturns} {ledgerProduct.unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span>± Approved Adjustments</span>
                <span className="font-mono tabular-nums">
                  {ledgerProduct.adjustments >= 0 ? `+${ledgerProduct.adjustments}` : ledgerProduct.adjustments} {ledgerProduct.unit}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-outline-variant font-semibold text-light-on-surface">
                <span>Closing Available Stock</span>
                <span className="font-mono tabular-nums">{ledgerProduct.stock} {ledgerProduct.unit}</span>
              </div>
            </div>
            <p className="text-body-sm text-light-on-surface-variant">
              Formula: Closing = Opening + Purchases + Customer Returns − Sales − Supplier Returns − Damaged ± Approved Adjustments.
            </p>
            <div className="flex justify-end pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setLedgerProductId(null)}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-lg w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Bulk Import Products (CSV / Excel)
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Automatic duplicate SKU &amp; barcode detection enabled
                </p>
              </div>
              <button
                type="button"
                aria-label="Close import modal"
                onClick={() => setShowImportModal(false)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="border-2 border-dashed border-light-outline-variant rounded p-6 text-center bg-light-surface flex flex-col items-center gap-2">
              <CloudUpload className="w-8 h-8 text-light-primary" />
              <p className="font-body text-title-md text-light-on-surface">
                Sample batch ready: SPC_Catalog_Batch.xlsx
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Validates HSN codes, GST %, Minimum Selling Price, and duplicate barcodes (3 sample rows, 1 intentional duplicate).
              </p>
            </div>
            <div className="bg-warning-container rounded-sm p-3 text-body-sm text-on-warning-container flex items-start gap-2">
              <Copy className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Duplicate Guard:</strong> Matching SKUs or barcodes are flagged and skipped instead of creating duplicate catalogue entries.
              </span>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRunSampleImport}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                Run Import Check
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubmit}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-lg w-full p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Add New Pneumatic Product
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Checks existing {totalSkuLabel} SKUs for duplicates in real time
                </p>
              </div>
              <button
                type="button"
                aria-label="Close add modal"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
              <div className="sm:col-span-2">
                <label className="block text-label-sm text-light-on-surface-variant mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., FRL Unit 1/2 Inch"
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">SKU Code</label>
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SPC-FRL-050"
                  className={`w-full rounded-sm border bg-light-surface px-3 py-2 font-mono uppercase ${
                    isDuplicateSku ? 'border-light-error' : 'border-light-outline-variant'
                  }`}
                />
                {isDuplicateSku && (
                  <p className="text-body-sm text-light-error mt-1">
                    Duplicate SKU detected in catalogue!
                  </p>
                )}
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">Rack / Shelf</label>
                <input
                  type="text"
                  value={rack}
                  onChange={(e) => setRack(e.target.value)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">HSN / GST %</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={hsn}
                    onChange={(e) => setHsn(e.target.value)}
                    className="flex-1 rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                  />
                  <input
                    type="number"
                    value={gst}
                    onChange={(e) => setGst(Number(e.target.value) || 0)}
                    className="w-16 rounded-sm border border-light-outline-variant bg-light-surface px-2 py-2 font-mono text-center"
                  />
                </div>
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">Purchase Price (₹)</label>
                <input
                  type="number"
                  min="1"
                  value={purchase}
                  onChange={(e) => setPurchase(Number(e.target.value) || 0)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">Selling Price (₹)</label>
                <input
                  type="number"
                  min="1"
                  value={selling}
                  onChange={(e) => setSelling(Number(e.target.value) || 0)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">Opening Stock</label>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(Number(e.target.value) || 0)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2"
                >
                  <option value="pcs">pcs</option>
                  <option value="set">set</option>
                  <option value="m">m</option>
                  <option value="can">can</option>
                  <option value="roll">roll</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface text-label-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isDuplicateSku}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm disabled:opacity-50"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
