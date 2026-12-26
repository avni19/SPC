export type UserRole = 'owner' | 'staff';

export interface AuthUser {
  username: string;
  name: string;
  initials: string;
  role: UserRole;
}

export type AppRoute =
  | 'dashboard'
  | 'sales-pos'
  | 'products'
  | 'purchases'
  | 'inventory-ledger'
  | 'customers'
  | 'suppliers'
  | 'financials'
  | 'reports'
  | 'employees'
  | 'audit'
  | 'invoice-list'
  | 'invoice-preview'
  | 'demo';

export type PaymentMethod = 'UPI' | 'Cash' | 'Bank NEFT' | 'Credit';

export type DateRangeKey = 'today' | 'yesterday' | 'week' | 'month' | 'year' | 'custom';

export interface Product {
  id: string;
  barcode: string;
  name: string;
  brand: string;
  category: string;
  hsn: string;
  gst: number;
  purchase: number;
  selling: number;
  minSelling: number;
  rack: string;
  stock: number;
  minStock: number;
  unit: string;
  opening: number;
  inward: number;
  outward: number;
  customerReturns: number;
  supplierReturns: number;
  damaged: number;
  adjustments: number;
  soldQty: number;
  revenue: number;
  image?: string;
}

export interface Customer {
  id: string;
  name: string;
  contact: string;
  phone: string;
  address: string;
  type: 'B2B' | 'B2C';
  gstin: string;
  state: string;
  totalPurchases: number;
  due: number;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  gstin: string;
  products: string;
  totalPurchased: number;
  due: number;
}

export interface InvoiceItem {
  productId: string;
  name: string;
  rack: string;
  hsn: string;
  qty: number;
  unit: string;
  rate: number;
  discPct: number;
  gstPct: number;
  taxable: number;
  gstAmount: number;
  lineTotal: number;
}

export interface Invoice {
  id: string;
  date: string;
  time: string;
  customerId: string;
  customerName: string;
  customerAddress: string;
  customerGstin: string;
  customerType: 'B2B' | 'B2C';
  placeOfSupply: string;
  paymentMode: PaymentMethod;
  utrRef: string;
  billedBy: string;
  dispatch: string;
  items: InvoiceItem[];
  subtotal: number;
  discountTotal: number;
  taxableTotal: number;
  cgst: number;
  sgst: number;
  roundOff: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  status: 'Paid' | 'Partial' | 'Credit' | 'Returned' | 'Voided';
  highDiscountFlag?: boolean;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  expectedDate: string;
  value: number;
  status: 'Awaiting Receipt' | 'In Transit' | 'Received';
  items: {
    productId: string;
    name: string;
    ordered: number;
    cost: number;
    gst: number;
    unit: string;
  }[];
}

export interface GoodsReceiptRecord {
  id: string;
  poRef: string;
  supplierInvoiceNo: string;
  supplierId: string;
  supplierName: string;
  invoiceDate: string;
  receiptDate: string;
  receivedBy: string;
  summary: string;
  unitsAdded: number;
  damagedUnits: number;
  taxableValue: number;
  gstAmount: number;
  freight: number;
  grandTotal: number;
  paymentStatus: 'Pending Credit' | 'Partial' | 'Paid';
  paymentMethod: 'Bank NEFT' | 'UPI' | 'Cash';
  attachmentName: string;
}

export interface SupplierReturn {
  id: string;
  supplierName: string;
  productName: string;
  qty: number;
  unit: string;
  reason: string;
  debitAmount: number;
  loggedBy: string;
  date: string;
}

export interface ExpenseVoucher {
  id: string;
  date: string;
  category: 'Freight & Transport' | 'Packing & Supplies' | 'Utilities & Rent' | 'Staff Welfare';
  description: string;
  paidBy: string;
  paymentSource: 'Petty Cash' | 'HDFC UPI' | 'Bank NEFT';
  amount: number;
}

export interface DailyClosingRecord {
  id: string;
  date: string;
  closedBy: string;
  time: string;
  openingFloat: number;
  cashInflow: number;
  cashExpenses: number;
  expectedCash: number;
  countedCash: number;
  variance: number;
  retainedFloat: number;
  remarks: string;
  status: 'Balanced' | 'Excess' | 'Shortage';
}

export interface Employee {
  id: string;
  initials: string;
  name: string;
  roleTitle: string;
  roleKey: 'Owner' | 'Counter Lead' | 'Warehouse Clerk' | 'GST Assistant';
  status: 'On Shift' | 'Off Shift';
  loginTime: string;
  billsToday: number;
  salesToday: number;
  cashCollected: number;
  grnsToday: number;
  discountLimit: string;
  costVisibility: 'Full' | 'Hidden';
  gstExports: boolean;
  lastActive: string;
}

export interface ApprovalRequest {
  id: string;
  ref: string;
  category: 'Damaged Stock Write-off' | 'Discount Override' | 'Invoice Void Request' | 'Stock Adjustment';
  title: string;
  details: string;
  requestedBy: string;
  timestamp: string;
  impactLabel: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  tone: 'error' | 'warning';
  linkedProductId?: string;
  stockDelta?: number;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  shortTime: string;
  user: string;
  module: 'Sales POS' | 'GRN Inward' | 'Stock Adjust' | 'Daily Close' | 'Parties' | 'Approvals' | 'Catalogue' | 'RBAC';
  title: string;
  detail: string;
  terminal: string;
}

export interface RolePermissionRow {
  id: string;
  capability: string;
  owner: boolean;
  counterLead: boolean;
  warehouseClerk: boolean;
  gstAssistant: boolean;
}
