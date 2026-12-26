import {
  ApprovalRequest,
  AuditEvent,
  Customer,
  DailyClosingRecord,
  Employee,
  ExpenseVoucher,
  GoodsReceiptRecord,
  Invoice,
  Product,
  PurchaseOrder,
  RolePermissionRow,
  Supplier,
  SupplierReturn,
} from '../types';

// Images live in public/products/ — BASE_URL switches between / (dev) and /SPC/ (GitHub Pages)
const IMG = (name: string) => `${import.meta.env.BASE_URL}products/${name}`;

export const COMPANY_INFO = {
  shortName: 'SPC Ledger',
  companyName: 'Shiv Pneumatic Co.',
  legalName: 'SHIV PNEUMATIC COMPANY (SPC)',
  address: 'Chandrappa Circle Road, Chikkanahalli, Bengaluru, Karnataka 562130',
  gstin: '29AABCS1429B1Z5',
  stateCode: '29',
  phone: '099001 02842',
  email: 'sales@shivpneumatic.com',
  bankName: 'HDFC Bank · S.J.P. Road, Bengaluru',
  accountNo: '50200048192011',
  ifsc: 'HDFC0000142',
  upiId: 'shivpneumatic@hdfcbank',
  totalCatalogueBaseline: 0,
};

export const INITIAL_PRODUCTS: Product[] = [
  // ── Air Cylinders ──────────────────────────────────────────────────────────
  {
    id: 'SPC-CYL-001', barcode: '8901234560001', name: 'Air Cylinder 32×100 (Janatics)', brand: 'Janatics',
    category: 'Air Cylinders', hsn: '84124100', gst: 18,
    purchase: 820, selling: 1100, minSelling: 950, rack: 'A1',
    stock: 24, minStock: 6, unit: 'Pcs',
    opening: 0, inward: 24, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('cyl-tierod.jpg'),
  },
  {
    id: 'SPC-CYL-002', barcode: '8901234560002', name: 'Air Cylinder 50×150 (Janatics)', brand: 'Janatics',
    category: 'Air Cylinders', hsn: '84124100', gst: 18,
    purchase: 1350, selling: 1800, minSelling: 1550, rack: 'A1',
    stock: 15, minStock: 4, unit: 'Pcs',
    opening: 0, inward: 15, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('cyl-double.jpg'),
  },
  {
    id: 'SPC-CYL-003', barcode: '8901234560003', name: 'Mini Cylinder 10×15 (SMC)', brand: 'SMC',
    category: 'Air Cylinders', hsn: '84124100', gst: 18,
    purchase: 480, selling: 680, minSelling: 580, rack: 'A2',
    stock: 30, minStock: 10, unit: 'Pcs',
    opening: 0, inward: 30, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('cyl-mini.jpg'),
  },
  {
    id: 'SPC-CYL-004', barcode: '8901234560004', name: 'Air Cylinder 63×200 (Festo)', brand: 'Festo',
    category: 'Air Cylinders', hsn: '84124100', gst: 18,
    purchase: 2850, selling: 3800, minSelling: 3300, rack: 'A1',
    stock: 8, minStock: 3, unit: 'Pcs',
    opening: 0, inward: 8, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('cyl-double.jpg'),
  },
  // ── Solenoid Valves ────────────────────────────────────────────────────────
  {
    id: 'SPC-VLV-001', barcode: '8901234561001', name: '5/2 Solenoid Valve 1/4" (Janatics)', brand: 'Janatics',
    category: 'Solenoid Valves', hsn: '84818090', gst: 18,
    purchase: 1200, selling: 1650, minSelling: 1400, rack: 'B1',
    stock: 20, minStock: 5, unit: 'Pcs',
    opening: 0, inward: 20, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('valve-solenoid.jpg'),
  },
  {
    id: 'SPC-VLV-002', barcode: '8901234561002', name: '3/2 Solenoid Valve 1/4" (Mindman)', brand: 'Mindman',
    category: 'Solenoid Valves', hsn: '84818090', gst: 18,
    purchase: 950, selling: 1300, minSelling: 1100, rack: 'B1',
    stock: 18, minStock: 5, unit: 'Pcs',
    opening: 0, inward: 18, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('valve-solenoid.jpg'),
  },
  {
    id: 'SPC-VLV-003', barcode: '8901234561003', name: '5/2 Solenoid Valve 1/2" (Festo MFH)', brand: 'Festo',
    category: 'Solenoid Valves', hsn: '84818090', gst: 18,
    purchase: 2600, selling: 3500, minSelling: 3000, rack: 'B2',
    stock: 10, minStock: 3, unit: 'Pcs',
    opening: 0, inward: 10, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('valve-solenoid.jpg'),
  },
  // ── FRL Units ──────────────────────────────────────────────────────────────
  {
    id: 'SPC-FRL-001', barcode: '8901234562001', name: 'Air Filter 1/4" (Janatics)', brand: 'Janatics',
    category: 'FRL Units', hsn: '84213920', gst: 18,
    purchase: 580, selling: 820, minSelling: 700, rack: 'C1',
    stock: 25, minStock: 8, unit: 'Pcs',
    opening: 0, inward: 25, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('frl-filter.jpg'),
  },
  {
    id: 'SPC-FRL-002', barcode: '8901234562002', name: 'Air Regulator 1/4" (Janatics)', brand: 'Janatics',
    category: 'FRL Units', hsn: '84813000', gst: 18,
    purchase: 480, selling: 680, minSelling: 580, rack: 'C1',
    stock: 22, minStock: 8, unit: 'Pcs',
    opening: 0, inward: 22, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('frl-regulator.jpg'),
  },
  {
    id: 'SPC-FRL-003', barcode: '8901234562003', name: 'Lubricator 1/4" (Janatics)', brand: 'Janatics',
    category: 'FRL Units', hsn: '84813000', gst: 18,
    purchase: 420, selling: 600, minSelling: 500, rack: 'C2',
    stock: 20, minStock: 6, unit: 'Pcs',
    opening: 0, inward: 20, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('frl-lubricator.jpg'),
  },
  {
    id: 'SPC-FRL-004', barcode: '8901234562004', name: 'FRL Combo 1/2" (Festo)', brand: 'Festo',
    category: 'FRL Units', hsn: '84213920', gst: 18,
    purchase: 3200, selling: 4300, minSelling: 3800, rack: 'C2',
    stock: 6, minStock: 2, unit: 'Pcs',
    opening: 0, inward: 6, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('frl-combo.jpg'),
  },
  // ── Push-In Fittings ───────────────────────────────────────────────────────
  {
    id: 'SPC-FIT-001', barcode: '8901234563001', name: 'Push-In Straight 4mm (Parker)', brand: 'Parker',
    category: 'Air Fittings', hsn: '73079990', gst: 18,
    purchase: 22, selling: 38, minSelling: 30, rack: 'D1',
    stock: 200, minStock: 50, unit: 'Pcs',
    opening: 0, inward: 200, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('fit-straight.jpg'),
  },
  {
    id: 'SPC-FIT-002', barcode: '8901234563002', name: 'Push-In Elbow 6mm (Parker)', brand: 'Parker',
    category: 'Air Fittings', hsn: '73079990', gst: 18,
    purchase: 28, selling: 48, minSelling: 38, rack: 'D1',
    stock: 180, minStock: 50, unit: 'Pcs',
    opening: 0, inward: 180, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('fit-elbow.jpg'),
  },
  {
    id: 'SPC-FIT-003', barcode: '8901234563003', name: 'Push-In T-Fitting 8mm (Parker)', brand: 'Parker',
    category: 'Air Fittings', hsn: '73079990', gst: 18,
    purchase: 42, selling: 68, minSelling: 55, rack: 'D2',
    stock: 150, minStock: 40, unit: 'Pcs',
    opening: 0, inward: 150, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('fit-tee.jpg'),
  },
  {
    id: 'SPC-FIT-004', barcode: '8901234563004', name: 'Male Stud Coupling 10mm×3/8" (Legris)', brand: 'Legris',
    category: 'Air Fittings', hsn: '73079990', gst: 18,
    purchase: 55, selling: 90, minSelling: 72, rack: 'D2',
    stock: 120, minStock: 30, unit: 'Pcs',
    opening: 0, inward: 120, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('fit-union.jpg'),
  },
  // ── Pneumatic Hose / Tube ──────────────────────────────────────────────────
  {
    id: 'SPC-HSE-001', barcode: '8901234564001', name: 'PU Hose 4mm OD (Blue, per mtr)', brand: 'Festo',
    category: 'Pneumatic Hose', hsn: '39173200', gst: 18,
    purchase: 12, selling: 20, minSelling: 16, rack: 'E1',
    stock: 500, minStock: 100, unit: 'Mtr',
    opening: 0, inward: 500, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('hose-pu.jpg'),
  },
  {
    id: 'SPC-HSE-002', barcode: '8901234564002', name: 'PU Hose 6mm OD (Blue, per mtr)', brand: 'Festo',
    category: 'Pneumatic Hose', hsn: '39173200', gst: 18,
    purchase: 16, selling: 26, minSelling: 20, rack: 'E1',
    stock: 400, minStock: 80, unit: 'Mtr',
    opening: 0, inward: 400, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('hose-pu.jpg'),
  },
  {
    id: 'SPC-HSE-003', barcode: '8901234564003', name: 'PU Hose 8mm OD (Blue, per mtr)', brand: 'Festo',
    category: 'Pneumatic Hose', hsn: '39173200', gst: 18,
    purchase: 22, selling: 35, minSelling: 28, rack: 'E2',
    stock: 300, minStock: 60, unit: 'Mtr',
    opening: 0, inward: 300, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('hose-pu.jpg'),
  },
  {
    id: 'SPC-HSE-004', barcode: '8901234564004', name: 'Nylon Hose 12mm OD (Black, per mtr)', brand: 'Parker',
    category: 'Pneumatic Hose', hsn: '39173200', gst: 18,
    purchase: 32, selling: 52, minSelling: 42, rack: 'E2',
    stock: 200, minStock: 50, unit: 'Mtr',
    opening: 0, inward: 200, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('hose-nylon.jpg'),
  },
  // ── Counter Shafts ─────────────────────────────────────────────────────────
  {
    id: 'SPC-CS-001', barcode: '8901234565001', name: 'Counter Shaft 25mm (Standard)', brand: 'SPC',
    category: 'Counter Shafts', hsn: '84839000', gst: 18,
    purchase: 850, selling: 1200, minSelling: 1000, rack: 'F1',
    stock: 15, minStock: 5, unit: 'Pcs',
    opening: 0, inward: 15, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('counter-shaft.jpg'),
  },
  {
    id: 'SPC-CS-002', barcode: '8901234565002', name: 'Counter Shaft 30mm (Heavy Duty)', brand: 'SPC',
    category: 'Counter Shafts', hsn: '84839000', gst: 18,
    purchase: 1050, selling: 1450, minSelling: 1250, rack: 'F1',
    stock: 12, minStock: 4, unit: 'Pcs',
    opening: 0, inward: 12, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('counter-shaft.jpg'),
  },
  // ── Seals & O-Rings ────────────────────────────────────────────────────────
  {
    id: 'SPC-SEL-001', barcode: '8901234566001', name: 'NBR O-Ring 32mm (Cylinder Seal Kit)', brand: 'SPC',
    category: 'Seals & O-Rings', hsn: '40169300', gst: 12,
    purchase: 85, selling: 150, minSelling: 120, rack: 'G1',
    stock: 60, minStock: 20, unit: 'Set',
    opening: 0, inward: 60, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('oring.png'),
  },
  {
    id: 'SPC-SEL-002', barcode: '8901234566002', name: 'NBR O-Ring 50mm (Cylinder Seal Kit)', brand: 'SPC',
    category: 'Seals & O-Rings', hsn: '40169300', gst: 12,
    purchase: 110, selling: 190, minSelling: 155, rack: 'G1',
    stock: 50, minStock: 15, unit: 'Set',
    opening: 0, inward: 50, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('oring.png'),
  },
  // ── Flow Control Valves ────────────────────────────────────────────────────
  {
    id: 'SPC-NV-001', barcode: '8901234567001', name: 'Needle Valve 1/4" (Flow Control)', brand: 'Janatics',
    category: 'Flow Control Valves', hsn: '84818090', gst: 18,
    purchase: 320, selling: 480, minSelling: 400, rack: 'H1',
    stock: 30, minStock: 8, unit: 'Pcs',
    opening: 0, inward: 30, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('valve-flow.jpg'),
  },
  {
    id: 'SPC-NV-002', barcode: '8901234567002', name: 'Quick Exhaust Valve 1/4"', brand: 'Mindman',
    category: 'Flow Control Valves', hsn: '84818090', gst: 18,
    purchase: 280, selling: 420, minSelling: 350, rack: 'H1',
    stock: 25, minStock: 8, unit: 'Pcs',
    opening: 0, inward: 25, outward: 0, customerReturns: 0, supplierReturns: 0, damaged: 0, adjustments: 0, soldQty: 0, revenue: 0,
    image: IMG('valve-qev.jpg'),
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'CUS-0001',
    name: 'Walk-in Retail Customers',
    contact: 'Counter Cash / UPI',
    phone: 'Counter Sale',
    address: 'Store Counter',
    type: 'B2C',
    gstin: 'Unregistered (B2C)',
    state: 'Karnataka (29)',
    totalPurchases: 0,
    due: 0,
  },
];

export const INITIAL_SUPPLIERS: Supplier[] = [];

export const INITIAL_INVOICES: Invoice[] = [];

export const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [];

export const INITIAL_GRNS: GoodsReceiptRecord[] = [];

export const INITIAL_SUPPLIER_RETURNS: SupplierReturn[] = [];

export const INITIAL_EXPENSES: ExpenseVoucher[] = [];

export const INITIAL_CLOSINGS: DailyClosingRecord[] = [];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'EMP-01',
    initials: 'V',
    name: 'Vijay',
    roleTitle: 'Owner',
    roleKey: 'Owner',
    status: 'Off Shift',
    loginTime: '—',
    billsToday: 0,
    salesToday: 0,
    cashCollected: 0,
    grnsToday: 0,
    discountLimit: 'Full Access',
    costVisibility: 'Full',
    gstExports: true,
    lastActive: '—',
  },
  {
    id: 'EMP-02',
    initials: 'R',
    name: 'Rahul',
    roleTitle: 'Counter & POS Staff',
    roleKey: 'Counter Lead',
    status: 'Off Shift',
    loginTime: '—',
    billsToday: 0,
    salesToday: 0,
    cashCollected: 0,
    grnsToday: 0,
    discountLimit: 'Up to 5%',
    costVisibility: 'Hidden',
    gstExports: false,
    lastActive: '—',
  },
  {
    id: 'EMP-03',
    initials: 'K',
    name: 'Karan',
    roleTitle: 'Counter & POS Staff',
    roleKey: 'Counter Lead',
    status: 'Off Shift',
    loginTime: '—',
    billsToday: 0,
    salesToday: 0,
    cashCollected: 0,
    grnsToday: 0,
    discountLimit: 'Up to 5%',
    costVisibility: 'Hidden',
    gstExports: false,
    lastActive: '—',
  },
];

export const INITIAL_APPROVALS: ApprovalRequest[] = [];

export const INITIAL_AUDIT_EVENTS: AuditEvent[] = [];

export const INITIAL_ROLE_PERMISSIONS: RolePermissionRow[] = [
  {
    id: 'perm-cost',
    capability: 'View Purchase Cost & Profit Margins',
    owner: true,
    counterLead: false,
    warehouseClerk: false,
    gstAssistant: true,
  },
  {
    id: 'perm-pos',
    capability: 'Create POS Invoices & Collect Payments',
    owner: true,
    counterLead: true,
    warehouseClerk: false,
    gstAssistant: true,
  },
  {
    id: 'perm-grn',
    capability: 'Confirm Goods Receipt (GRN) & Rack Put-Away',
    owner: true,
    counterLead: true,
    warehouseClerk: true,
    gstAssistant: false,
  },
  {
    id: 'perm-approve',
    capability: 'Approve Stock Write-offs & Invoice Voids',
    owner: true,
    counterLead: false,
    warehouseClerk: false,
    gstAssistant: false,
  },
];

export const SLOW_MOVING_ITEMS: { id: string; name: string; idleDays: number; qty: string; value: number }[] = [];

export const CATEGORY_VALUATIONS: { name: string; value: number; pct: number; colorClass: string }[] = [];

export const PRODUCT_CATEGORIES: string[] = [
  'Pneumatic Spare Parts',
  'Industrial Valves & Cylinders',
  'Air Compressors & Accessories',
  'PU Hoses & Fittings',
  'Jackhammers & Button Bits',
  'Grinding Motors',
  'FRL Units',
  'Engine Oils & Lubricants',
  'Other',
];
