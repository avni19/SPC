import React, { useMemo, useRef, useState } from 'react';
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
  Camera,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { COMPANY_INFO, PRODUCT_CATEGORIES } from '../data/seedData';
import { Product } from '../types';
import { downloadCSV, formatINR } from '../utils/format';

const L = {
  en: {
    title: 'Product Master',
    subtitleSuffix: 'Active Pneumatic SKUs · HSN/GST, Rack Locations & Stock Limits',
    importCsv: 'Import CSV/Excel',
    exportCsv: 'Export',
    addProduct: 'Add Product',
    totalSkus: 'Total SKUs',
    stockValuation: 'Stock Valuation (WAC)',
    lowStockAlert: 'Low Stock Alert',
    outOfStock: 'Out of Stock',
    searchPlaceholder: 'Search by name, SKU, barcode, HSN, or rack (e.g. A1, 8483)...',
    allCategories: 'All Categories',
    tableView: 'Table',
    gridView: 'Grid',
    allItems: 'All Items',
    inStock: 'In Stock',
    lowStock: 'Low Stock',
    skuBarcode: 'SKU / Barcode',
    productBrand: 'Product & Brand',
    category: 'Category',
    hsnGst: 'HSN / GST',
    purchase: 'Purchase (₹)',
    selling: 'Selling (₹)',
    rack: 'Rack',
    stock: 'Stock',
    ledger: 'Ledger',
    minSelling: 'Min. Selling',
    noProductsFilter: 'No products match the current search and filter.',
    showing: 'showing',
    outOf: 'out of',
    total: 'total',
    stockOut: '(out)',
    stockLow: '(low)',
    openingStock: 'Opening Stock',
    purchaseInward: '+ Purchase Inward (Confirmed GRN)',
    customerReturn: '+ Customer Returns',
    salesOutward: '− Sales Outward',
    damagedReturn: '− Damaged / Supplier Returns',
    approvedAdj: '± Approved Adjustments',
    closingStock: 'Closing Available Stock',
    stockFormula:
      'Formula: Closing = Opening + Purchase + Customer Returns − Sales − Supplier Returns − Damaged ± Approved Adjustments.',
    done: 'Done',
    closeLedger: 'Close Ledger',
    minStockLabel: 'Min. Stock',
    bulkImport: 'Bulk Product Import (CSV / Excel)',
    duplicateDetect: 'Automatic duplicate SKU and barcode detection enabled',
    sampleBatch: 'Sample batch ready: SPC_Catalog_Batch.xlsx',
    sampleBatchDesc:
      'Checks HSN codes, GST %, minimum selling price, and duplicate barcodes (3 sample rows, 1 intentional duplicate).',
    duplicateGuard: 'Duplicate Guard:',
    duplicateGuardDesc:
      'Matching SKUs or barcodes are flagged and skipped instead of creating duplicate catalogue entries.',
    cancel: 'Cancel',
    runImport: 'Run Import Check',
    closeImport: 'Close Import Modal',
    addNewProduct: 'Add New Pneumatic Product',
    addProductDescPre: 'Checks existing',
    addProductDescPost: 'SKUs for duplicates in real time',
    productName: 'Product Name',
    skuCode: 'SKU Code',
    rackShelf: 'Rack / Shelf',
    hsnGstPct: 'HSN / GST %',
    purchasePrice: 'Purchase Price (₹)',
    sellingPrice: 'Selling Price (₹)',
    openingStock2: 'Opening Stock',
    unit: 'Unit',
    duplicateSkuError: 'Duplicate SKU detected in catalogue!',
    save: 'Save Product',
    closeAddModal: 'Close add modal',
    exportedToastSuffix: 'SKUs exported to SPC_Product_Master_2026-12-25.csv',
    nameSkuRequired: 'Enter product name and SKU code',
    saveFailed: 'Product could not be saved',
    addPhoto: 'Add Photo',
    changePhoto: 'Change Photo',
    removePhoto: 'Remove Photo',
    photoHint: 'JPG/PNG up to 2 MB · will be resized to 400px',
    noPhoto: 'No photo',
  },
  hi: {
    title: 'उत्पाद मास्टर',
    subtitleSuffix: 'सक्रिय न्यूमेटिक SKUs · HSN/GST, रैक स्थान और स्टॉक सीमाएं',
    importCsv: 'CSV/Excel आयात करें',
    exportCsv: 'निर्यात करें',
    addProduct: 'उत्पाद जोड़ें',
    totalSkus: 'कुल SKUs',
    stockValuation: 'स्टॉक मूल्यांकन (WAC)',
    lowStockAlert: 'कम स्टॉक अलर्ट',
    outOfStock: 'स्टॉक खत्म',
    searchPlaceholder: 'उत्पाद का नाम, SKU, बारकोड, HSN, या रैक से खोजें (जैसे A1, 8483)...',
    allCategories: 'सभी श्रेणियां',
    tableView: 'तालिका',
    gridView: 'ग्रिड',
    allItems: 'सब आइटम',
    inStock: 'स्टॉक में',
    lowStock: 'कम स्टॉक',
    skuBarcode: 'SKU / बारकोड',
    productBrand: 'उत्पाद और ब्रांड',
    category: 'श्रेणी',
    hsnGst: 'HSN / GST',
    purchase: 'खरीद (₹)',
    selling: 'बिक्री (₹)',
    rack: 'रैक',
    stock: 'स्टॉक',
    ledger: 'बही',
    minSelling: 'न्यूनतम बिक्री',
    noProductsFilter: 'कोई उत्पाद वर्तमान खोज और फ़िल्टर से मेल नहीं खाता।',
    showing: 'दिखाए जा रहे हैं',
    outOf: 'में से',
    total: 'कुल',
    stockOut: '(खत्म)',
    stockLow: '(कम)',
    openingStock: 'प्रारंभिक स्टॉक',
    purchaseInward: '+ खरीद माल आया (पुष्टि GRN)',
    customerReturn: '+ ग्राहक वापसी',
    salesOutward: '− बिक्री बाहर',
    damagedReturn: '− क्षतिग्रस्त / आपूर्तिकर्ता वापसी',
    approvedAdj: '± अनुमोदित समायोजन',
    closingStock: 'अंत उपलब्ध स्टॉक',
    stockFormula:
      'सूत्र: अंत = प्रारंभिक + खरीद + ग्राहक वापसी − बिक्री − आपूर्तिकर्ता वापसी − क्षतिग्रस्त ± अनुमोदित समायोजन।',
    done: 'हो गया',
    closeLedger: 'बही बंद करें',
    minStockLabel: 'न्यूनतम स्टॉक',
    bulkImport: 'थोक उत्पाद आयात (CSV / Excel)',
    duplicateDetect: 'स्वचालित डुप्लिकेट SKU और बारकोड पहचान सक्षम',
    sampleBatch: 'नमूना बैच तैयार: SPC_Catalog_Batch.xlsx',
    sampleBatchDesc:
      'HSN कोड, GST %, न्यूनतम बिक्री मूल्य, और डुप्लिकेट बारकोड की जांच करता है (3 नमूना पंक्तियां, 1 जानबूझकर डुप्लिकेट)।',
    duplicateGuard: 'डुप्लिकेट गार्ड:',
    duplicateGuardDesc:
      'मिलते-जुलते SKU या बारकोड को डुप्लिकेट कैटलॉग प्रविष्टि बनाने के बजाय फ्लैग करके छोड़ दिया जाता है।',
    cancel: 'रद्द करें',
    runImport: 'आयात जांच चलाएं',
    closeImport: 'आयात मॉडल बंद करें',
    addNewProduct: 'नया न्यूमेटिक उत्पाद जोड़ें',
    addProductDescPre: 'वास्तविक समय में',
    addProductDescPost: 'मौजूदा SKUs में डुप्लिकेट की जांच करता है',
    productName: 'उत्पाद का नाम',
    skuCode: 'SKU कोड',
    rackShelf: 'रैक / शेल्फ',
    hsnGstPct: 'HSN / GST %',
    purchasePrice: 'खरीद मूल्य (₹)',
    sellingPrice: 'बिक्री मूल्य (₹)',
    openingStock2: 'प्रारंभिक स्टॉक',
    unit: 'यूनिट',
    duplicateSkuError: 'कैटलॉग में डुप्लिकेट SKU मिला!',
    save: 'उत्पाद सहेजें',
    closeAddModal: 'जोड़ें मॉडल बंद करें',
    exportedToastSuffix: 'SKUs SPC_Product_Master_2026-12-25.csv में निर्यात किए',
    nameSkuRequired: 'उत्पाद का नाम और SKU कोड दर्ज करें',
    saveFailed: 'उत्पाद सहेजा नहीं जा सका',
    addPhoto: 'फ़ोटो जोड़ें',
    changePhoto: 'फ़ोटो बदलें',
    removePhoto: 'फ़ोटो हटाएं',
    photoHint: 'JPG/PNG अधिकतम 2 MB · 400px तक बदलेगा',
    noPhoto: 'फ़ोटो नहीं',
  },
};

export const ProductMaster: React.FC = () => {
  const { products, addProduct, bulkImportProducts, showToast, currentUser, setProductImage } = useStore();
  const { lang } = useLanguage();
  const t = L[lang];
  const isOwner = currentUser?.role === 'owner';

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'healthy' | 'low' | 'out'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const [ledgerProductId, setLedgerProductId] = useState<string | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Image change modal for existing products
  const [imageTargetId, setImageTargetId] = useState<string | null>(null);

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
  const [newProductImage, setNewProductImage] = useState<string | null>(null);

  const addFileRef = useRef<HTMLInputElement>(null);
  const editFileRef = useRef<HTMLInputElement>(null);

  // Compress and convert image file to base64 (max 400px, JPEG quality 0.8)
  const processImageFile = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      if (file.size > 2 * 1024 * 1024) {
        reject(new Error('Image must be under 2 MB'));
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const MAX = 400;
          const scale = Math.min(1, MAX / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => reject(new Error('Invalid image'));
        img.src = ev.target!.result as string;
      };
      reader.onerror = () => reject(new Error('File read error'));
      reader.readAsDataURL(file);
    });

  const handleAddImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processImageFile(file);
      setNewProductImage(dataUrl);
    } catch (err: unknown) {
      showToast((err as Error).message, 'error');
    }
    e.target.value = '';
  };

  const handleEditImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !imageTargetId) return;
    try {
      const dataUrl = await processImageFile(file);
      setProductImage(imageTargetId, dataUrl);
      setImageTargetId(null);
      showToast('Photo updated');
    } catch (err: unknown) {
      showToast((err as Error).message, 'error');
    }
    e.target.value = '';
  };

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
      return <span className="font-mono text-mono-sm font-semibold text-light-error tabular-nums">0 {p.unit} {t.stockOut}</span>;
    }
    if (p.stock < p.minStock) {
      return <span className="font-mono text-mono-sm font-semibold text-warning tabular-nums">{p.stock} {p.unit} {t.stockLow}</span>;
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
    showToast(`${totalSkuLabel} ${t.exportedToastSuffix}`);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) {
      showToast(t.nameSkuRequired, 'warning');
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
      image: newProductImage ?? undefined,
    });
    if (!res.ok) {
      showToast(res.error ?? t.saveFailed, 'error');
      return;
    }
    setName('');
    setSku('');
    setBarcode('');
    setNewProductImage(null);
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
              {t.title}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {totalSkuLabel} {t.subtitleSuffix}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowImportModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>{t.importCsv}</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{t.exportCsv}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addProduct}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6 pb-16 max-w-[1440px] w-full mx-auto flex flex-col gap-5">
        {/* Summary Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-stretch">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">{t.totalSkus}</span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">{totalSkuLabel}</span>
          </div>
          {isOwner && (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">{t.stockValuation}</span>
            <span className="font-headline text-headline-md text-light-primary tabular-nums">₹48,92,600</span>
          </div>
          )}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">{t.lowStockAlert}</span>
            <span className="font-headline text-headline-md text-warning tabular-nums">{lowCount} SKUs</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 flex flex-col justify-between gap-1">
            <span className="font-body text-label-sm text-light-on-surface-variant uppercase">{t.outOfStock}</span>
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
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface focus:border-light-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-sm border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface px-3 py-2 focus:border-light-primary"
              >
                <option value="all">{t.allCategories}</option>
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
                  <span>{t.tableView}</span>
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
                  <span>{t.gridView}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant">
              {(
                [
                  ['all', t.allItems],
                  ['healthy', t.inStock],
                  ['low', t.lowStock],
                  ['out', t.outOfStock],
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
              {filteredProducts.length} {t.showing} {products.length} {t.outOf} ({totalSkuLabel} {t.total})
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
                    <th className="px-3 py-3 text-label-sm uppercase w-14"></th>
                    <th className="px-4 py-3 text-label-sm uppercase">{t.skuBarcode}</th>
                    <th className="px-4 py-3 text-label-sm uppercase">{t.productBrand}</th>
                    <th className="px-3 py-3 text-label-sm uppercase">{t.category}</th>
                    <th className="px-3 py-3 text-label-sm uppercase">{t.hsnGst}</th>
                    {isOwner && <th className="px-3 py-3 text-label-sm uppercase text-right">{t.purchase}</th>}
                    <th className="px-3 py-3 text-label-sm uppercase text-right">{t.selling}</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-center">{t.rack}</th>
                    <th className="px-3 py-3 text-label-sm uppercase text-right">{t.stock}</th>
                    <th className="px-4 py-3 text-label-sm uppercase text-right">{t.ledger}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-sm">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => setImageTargetId(p.id)}
                          title={p.image ? t.changePhoto : t.addPhoto}
                          className="w-10 h-10 rounded overflow-hidden border border-light-outline-variant flex items-center justify-center bg-light-surface-container-low hover:opacity-80 transition-opacity shrink-0"
                        >
                          {p.image ? (
                            <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <Camera className="w-4 h-4 text-light-on-surface-variant opacity-50" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-mono text-mono-sm text-light-primary">{p.id}</p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant">{p.barcode}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-body text-title-md text-light-on-surface">{p.name}</p>
                        <p className="text-body-sm text-light-on-surface-variant">
                          {p.brand} · {t.minSelling}: {formatINR(p.minSelling)}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-light-on-surface-variant">{p.category}</td>
                      <td className="px-3 py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                        {p.hsn} · {p.gst}%
                      </td>
                      {isOwner && (
                      <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatINR(p.purchase)}
                      </td>
                      )}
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
                          {t.ledger}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={isOwner ? 10 : 9} className="px-4 py-10 text-center text-light-on-surface-variant">
                        {t.noProductsFilter}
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
                {/* Product photo */}
                <button
                  type="button"
                  onClick={() => setImageTargetId(p.id)}
                  title={p.image ? t.changePhoto : t.addPhoto}
                  className="w-full h-36 rounded overflow-hidden border border-light-outline-variant flex items-center justify-center bg-light-surface-container-low hover:opacity-80 transition-opacity"
                >
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="w-full h-full object-contain" />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-light-on-surface-variant opacity-40">
                      <Camera className="w-7 h-7" />
                      <span className="text-label-sm">{t.addPhoto}</span>
                    </div>
                  )}
                </button>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-primary">{p.id}</span>
                    {renderStockText(p)}
                  </div>
                  <h3 className="font-body text-title-md text-light-on-surface">{p.name}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {p.category} · {t.rack} {p.rack}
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
                    {t.ledger}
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
                  {ledgerProduct.id} · {t.rack} {ledgerProduct.rack} · {t.minStockLabel}: {ledgerProduct.minStock} {ledgerProduct.unit}
                </p>
              </div>
              <button
                type="button"
                aria-label={t.closeLedger}
                onClick={() => setLedgerProductId(null)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-light-surface-container-low rounded-sm p-4 flex flex-col gap-2 text-body-sm">
              <div className="flex justify-between">
                <span>{t.openingStock}</span>
                <span className="font-mono tabular-nums">{ledgerProduct.opening} {ledgerProduct.unit}</span>
              </div>
              <div className="flex justify-between text-success">
                <span>{t.purchaseInward}</span>
                <span className="font-mono tabular-nums">+{ledgerProduct.inward} {ledgerProduct.unit}</span>
              </div>
              <div className="flex justify-between text-success">
                <span>{t.customerReturn}</span>
                <span className="font-mono tabular-nums">+{ledgerProduct.customerReturns} {ledgerProduct.unit}</span>
              </div>
              <div className="flex justify-between text-light-error">
                <span>{t.salesOutward}</span>
                <span className="font-mono tabular-nums">−{ledgerProduct.outward} {ledgerProduct.unit}</span>
              </div>
              <div className="flex justify-between text-light-error">
                <span>{t.damagedReturn}</span>
                <span className="font-mono tabular-nums">
                  −{ledgerProduct.damaged + ledgerProduct.supplierReturns} {ledgerProduct.unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{t.approvedAdj}</span>
                <span className="font-mono tabular-nums">
                  {ledgerProduct.adjustments >= 0 ? `+${ledgerProduct.adjustments}` : ledgerProduct.adjustments} {ledgerProduct.unit}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-outline-variant font-semibold text-light-on-surface">
                <span>{t.closingStock}</span>
                <span className="font-mono tabular-nums">{ledgerProduct.stock} {ledgerProduct.unit}</span>
              </div>
            </div>
            <p className="text-body-sm text-light-on-surface-variant">
              {t.stockFormula}
            </p>
            <div className="flex justify-end pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setLedgerProductId(null)}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                {t.done}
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
                  {t.bulkImport}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.duplicateDetect}
                </p>
              </div>
              <button
                type="button"
                aria-label={t.closeImport}
                onClick={() => setShowImportModal(false)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="border-2 border-dashed border-light-outline-variant rounded p-6 text-center bg-light-surface flex flex-col items-center gap-2">
              <CloudUpload className="w-8 h-8 text-light-primary" />
              <p className="font-body text-title-md text-light-on-surface">
                {t.sampleBatch}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {t.sampleBatchDesc}
              </p>
            </div>
            <div className="bg-warning-container rounded-sm p-3 text-body-sm text-on-warning-container flex items-start gap-2">
              <Copy className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>{t.duplicateGuard}</strong> {t.duplicateGuardDesc}
              </span>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface text-label-sm"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleRunSampleImport}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
              >
                {t.runImport}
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
                  {t.addNewProduct}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t.addProductDescPre} {totalSkuLabel} {t.addProductDescPost}
                </p>
              </div>
              <button
                type="button"
                aria-label={t.closeAddModal}
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
              <div className="sm:col-span-2">
                <label className="block text-label-sm text-light-on-surface-variant mb-1">
                  {t.productName}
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
                <label className="block text-label-sm text-light-on-surface-variant mb-1">{t.skuCode}</label>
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
                    {t.duplicateSkuError}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">{t.rackShelf}</label>
                <input
                  type="text"
                  value={rack}
                  onChange={(e) => setRack(e.target.value)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">{t.category}</label>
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
                <label className="block text-label-sm text-light-on-surface-variant mb-1">{t.hsnGstPct}</label>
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
              {isOwner && (
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">{t.purchasePrice}</label>
                <input
                  type="number"
                  min="1"
                  value={purchase}
                  onChange={(e) => setPurchase(Number(e.target.value) || 0)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                />
              </div>
              )}
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">{t.sellingPrice}</label>
                <input
                  type="number"
                  min="1"
                  value={selling}
                  onChange={(e) => setSelling(Number(e.target.value) || 0)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">{t.openingStock2}</label>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(Number(e.target.value) || 0)}
                  className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-label-sm text-light-on-surface-variant mb-1">{t.unit}</label>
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
              <div className="sm:col-span-2">
                <label className="block text-label-sm text-light-on-surface-variant mb-1">{t.addPhoto}</label>
                <div className="flex items-center gap-3">
                  {newProductImage ? (
                    <img
                      src={newProductImage}
                      alt="preview"
                      className="w-16 h-16 object-cover rounded border border-light-outline-variant"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded border border-dashed border-light-outline-variant flex items-center justify-center bg-light-surface-container-low">
                      <Camera className="w-6 h-6 text-light-on-surface-variant opacity-40" />
                    </div>
                  )}
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => addFileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-light-outline-variant text-label-sm text-light-on-surface hover:bg-light-surface-container-low"
                    >
                      <Camera className="w-4 h-4" />
                      {newProductImage ? t.changePhoto : t.addPhoto}
                    </button>
                    {newProductImage && (
                      <button
                        type="button"
                        onClick={() => setNewProductImage(null)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-label-sm text-light-error hover:bg-light-error-container"
                      >
                        <Trash2 className="w-4 h-4" />
                        {t.removePhoto}
                      </button>
                    )}
                    <p className="text-body-sm text-light-on-surface-variant">{t.photoHint}</p>
                  </div>
                </div>
                <input
                  ref={addFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAddImagePick}
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3.5 py-2 rounded-sm border border-light-outline-variant text-light-on-surface text-label-sm"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={isDuplicateSku}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm disabled:opacity-50"
              >
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Hidden file input for editing existing product images */}
      <input
        ref={editFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleEditImagePick}
      />

      {/* Change-image modal for existing products */}
      {imageTargetId && (() => {
        const targetProd = products.find((p) => p.id === imageTargetId);
        if (!targetProd) return null;
        return (
          <div className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md max-w-sm w-full p-6 flex flex-col gap-4 shadow-xl">
              <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
                <div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface">{targetProd.name}</h3>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">{targetProd.id}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setImageTargetId(null)}
                  className="p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {targetProd.image && (
                <img
                  src={targetProd.image}
                  alt={targetProd.name}
                  className="w-full h-48 object-contain rounded border border-light-outline-variant bg-light-surface-container-low"
                />
              )}
              <p className="text-body-sm text-light-on-surface-variant">{t.photoHint}</p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => editFileRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-light-primary text-light-on-primary text-label-sm"
                >
                  <Camera className="w-4 h-4" />
                  {targetProd.image ? t.changePhoto : t.addPhoto}
                </button>
                {targetProd.image && (
                  <button
                    type="button"
                    onClick={() => { setProductImage(imageTargetId, null); setImageTargetId(null); showToast('Photo removed'); }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm border border-light-error text-light-error text-label-sm hover:bg-light-error-container"
                  >
                    <Trash2 className="w-4 h-4" />
                    {t.removePhoto}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
};
