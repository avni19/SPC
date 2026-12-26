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

export const COMPANY_INFO = {
  shortName: 'SPC Ledger',
  companyName: 'Shiv Pneumatic Co.',
  legalName: 'SHIV PNEUMATIC COMPANY (SPC)',
  address: 'No. 42, S.J.P. Road, Bengaluru - 560002, Karnataka',
  gstin: '29AABCS1429B1Z5',
  stateCode: '29',
  phone: '+91 80 2223 4890',
  email: 'sales@shivpneumatic.com',
  bankName: 'HDFC Bank · S.J.P. Road, Bengaluru',
  accountNo: '50200048192011',
  ifsc: 'HDFC0000142',
  upiId: 'shivpneumatic@hdfcbank',
  totalCatalogueBaseline: 0,
};

export const INITIAL_PRODUCTS: Product[] = [];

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
