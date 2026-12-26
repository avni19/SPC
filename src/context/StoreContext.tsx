import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_APPROVALS,
  INITIAL_AUDIT_EVENTS,
  INITIAL_CLOSINGS,
  INITIAL_CUSTOMERS,
  INITIAL_EMPLOYEES,
  INITIAL_EXPENSES,
  INITIAL_GRNS,
  INITIAL_INVOICES,
  INITIAL_PRODUCTS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_SUPPLIER_RETURNS,
  INITIAL_SUPPLIERS,
} from '../data/seedData';
import {
  AppRoute,
  ApprovalRequest,
  AuditEvent,
  AuthUser,
  Customer,
  DailyClosingRecord,
  Employee,
  ExpenseVoucher,
  GoodsReceiptRecord,
  Invoice,
  PaymentMethod,
  Product,
  PurchaseOrder,
  RolePermissionRow,
  Supplier,
  SupplierReturn,
} from '../types';
import { formatINR, nowShortTime, nowTimestampLabel } from '../utils/format';

const STORAGE_KEY = 'spc_ledger_state_v6';

const REGISTERED_USERS: Array<AuthUser & { password: string }> = [
  { username: 'rahul', password: 'staff123', name: 'Rahul', initials: 'R', role: 'staff' },
  { username: 'karan', password: 'staff123', name: 'Karan', initials: 'K', role: 'staff' },
  { username: 'vijay', password: 'owner123', name: 'Vijay', initials: 'V', role: 'owner' },
];

interface PersistedState {
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  invoices: Invoice[];
  purchaseOrders: PurchaseOrder[];
  grns: GoodsReceiptRecord[];
  supplierReturns: SupplierReturn[];
  expenses: ExpenseVoucher[];
  closings: DailyClosingRecord[];
  employees: Employee[];
  approvals: ApprovalRequest[];
  auditEvents: AuditEvent[];
  rolePermissions: RolePermissionRow[];
  todayShiftLocked: boolean;
  nextInvoiceSeq: number;
  nextGrnSeq: number;
  nextExpenseSeq: number;
  nextPoSeq: number;
  nextReqSeq: number;
}

const DEFAULT_STATE: PersistedState = {
  products: INITIAL_PRODUCTS,
  customers: INITIAL_CUSTOMERS,
  suppliers: INITIAL_SUPPLIERS,
  invoices: INITIAL_INVOICES,
  purchaseOrders: INITIAL_PURCHASE_ORDERS,
  grns: INITIAL_GRNS,
  supplierReturns: INITIAL_SUPPLIER_RETURNS,
  expenses: INITIAL_EXPENSES,
  closings: INITIAL_CLOSINGS,
  employees: INITIAL_EMPLOYEES,
  approvals: INITIAL_APPROVALS,
  auditEvents: INITIAL_AUDIT_EVENTS,
  rolePermissions: INITIAL_ROLE_PERMISSIONS,
  todayShiftLocked: false,
  nextInvoiceSeq: 843,
  nextGrnSeq: 220,
  nextExpenseSeq: 413,
  nextPoSeq: 414,
  nextReqSeq: 905,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    const state: PersistedState = { ...DEFAULT_STATE, ...parsed };
    // Auto-release shift lock when a new calendar day begins
    if (state.todayShiftLocked) {
      const todayFull = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      const lastClosing = state.closings?.[0];
      if (!lastClosing || lastClosing.date !== todayFull) {
        state.todayShiftLocked = false;
      }
    }
    return state;
  } catch {
    return DEFAULT_STATE;
  }
}

export interface CreateSalePayload {
  customerId: string;
  items: { productId: string; qty: number; rate: number; discPct: number }[];
  paymentMode: PaymentMethod;
  amountPaid: number;
  billedBy?: string;
  noGst?: boolean;
}

export interface ConfirmGrnPayload {
  poRef: string;
  supplierId: string;
  supplierInvoiceNo: string;
  invoiceDate: string;
  receiptDate: string;
  receivedBy: string;
  freight: number;
  paymentStatus: 'Pending Credit' | 'Partial' | 'Paid';
  paymentMethod: 'Bank NEFT' | 'UPI' | 'Cash';
  attachmentName: string;
  lines: { productId: string; ordered: number; received: number; damaged: number; cost: number; gst: number }[];
}

interface ToastState {
  message: string;
  tone: 'success' | 'warning' | 'error';
  id: number;
}

interface StoreContextValue extends PersistedState {
  activeRoute: AppRoute;
  setActiveRoute: (route: AppRoute) => void;
  selectedInvoiceId: string;
  openInvoicePreview: (invoiceId: string) => void;
  pendingApprovalCount: number;
  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'warning' | 'error') => void;
  dismissToast: () => void;
  createSaleInvoice: (payload: CreateSalePayload) => Invoice | null;
  createSalesReturn: (invoiceId: string, reason: string) => void;
  addProduct: (product: Omit<Product, 'opening' | 'inward' | 'outward' | 'customerReturns' | 'supplierReturns' | 'damaged' | 'adjustments' | 'soldQty' | 'revenue'>) => { ok: boolean; error?: string };
  setProductImage: (productId: string, imageDataUrl: string | null) => void;
  requestStockAdjustment: (productId: string, delta: number, reason: string, requestedBy: string) => void;
  bulkImportProducts: (items: Product[]) => number;
  confirmGRN: (payload: ConfirmGrnPayload) => GoodsReceiptRecord;
  createPurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'status'>) => PurchaseOrder;
  logSupplierReturn: (entry: Omit<SupplierReturn, 'id' | 'date'>) => void;
  addCustomer: (cust: Omit<Customer, 'id' | 'totalPurchases'>) => Customer;
  addSupplier: (sup: Omit<Supplier, 'id' | 'totalPurchased'>) => Supplier;
  recordPartyPayment: (kind: 'customer' | 'supplier', id: string, amount: number, method: string) => void;
  addExpense: (exp: Omit<ExpenseVoucher, 'id' | 'date'>) => ExpenseVoucher;
  submitDailyClosing: (countedCash: number, retainedFloat: number, remarks: string) => void;
  resolveApproval: (id: string, status: 'Approved' | 'Rejected') => void;
  toggleEmployeeShift: (id: string) => void;
  toggleRolePermission: (rowId: string, role: 'counterLead' | 'warehouseClerk' | 'gstAssistant') => void;
  saveRolePermissions: () => void;
  resetDemoData: () => void;
  activeOperator: { name: string; initials: string; role: string };
  setActiveOperator: (op: { name: string; initials: string; role: string }) => void;
  auditTabTarget: 'staff' | 'approvals' | 'log';
  setAuditTabTarget: (tab: 'staff' | 'approvals' | 'log') => void;
  selectedPoForGrn: string;
  setSelectedPoForGrn: (poId: string) => void;
  currentUser: AuthUser | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(INITIAL_INVOICES[0]?.id ?? '');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [auditTabTarget, setAuditTabTarget] = useState<'staff' | 'approvals' | 'log'>('staff');
  const [selectedPoForGrn, setSelectedPoForGrn] = useState<string>('');
  const [activeOperator, setActiveOperator] = useState({
    name: 'Owner · Bengaluru',
    initials: 'SP',
    role: 'Shop Counter 1 Live',
  });
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  const login = useCallback((username: string, password: string): boolean => {
    const found = REGISTERED_USERS.find(u => u.username === username && u.password === password);
    if (!found) return false;
    const { password: _pw, ...authUser } = found;
    setCurrentUser(authUser);
    setActiveOperator({
      name: authUser.name,
      initials: authUser.initials,
      role: authUser.role === 'owner' ? 'Owner' : 'Staff',
    });
    setActiveRoute(authUser.role === 'staff' ? 'sales-pos' : 'dashboard');
    return true;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setActiveRoute('dashboard');
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = useCallback((message: string, tone: 'success' | 'warning' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ message, tone, id });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const appendAudit = (
    prev: PersistedState,
    event: Omit<AuditEvent, 'id' | 'timestamp' | 'shortTime'>
  ): AuditEvent[] => [
    {
      ...event,
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      timestamp: nowTimestampLabel(),
      shortTime: nowShortTime(),
    },
    ...prev.auditEvents,
  ];

  const openInvoicePreview = useCallback((invoiceId: string) => {
    setSelectedInvoiceId(invoiceId);
    setActiveRoute('invoice-preview');
  }, []);

  const createSaleInvoice = useCallback((payload: CreateSalePayload): Invoice | null => {
    let created: Invoice | null = null;
    setState((prev) => {
      const customer = prev.customers.find((c) => c.id === payload.customerId) ?? prev.customers[0];
      const invoiceId = `INV-2026-${String(prev.nextInvoiceSeq).padStart(4, '0')}`;

      let subtotal = 0;
      let discountTotal = 0;
      let taxableTotal = 0;
      let gstTotal = 0;
      let highDiscountFlag = false;

      const updatedProducts = [...prev.products];
      const items = payload.items.map((line) => {
        const pIdx = updatedProducts.findIndex((p) => p.id === line.productId);
        const prod = updatedProducts[pIdx];
        const gross = line.qty * line.rate;
        const discAmt = gross * (line.discPct / 100);
        const taxable = gross - discAmt;
        const gstAmount = payload.noGst ? 0 : taxable * (prod.gst / 100);
        const lineTotal = taxable + gstAmount;

        subtotal += gross;
        discountTotal += discAmt;
        taxableTotal += taxable;
        gstTotal += gstAmount;
        if (line.discPct > 10 || line.rate < prod.minSelling) {
          highDiscountFlag = true;
        }

        updatedProducts[pIdx] = {
          ...prod,
          stock: Math.max(0, prod.stock - line.qty),
          outward: prod.outward + line.qty,
          soldQty: prod.soldQty + line.qty,
          revenue: prod.revenue + taxable,
        };

        return {
          productId: prod.id,
          name: prod.name,
          rack: prod.rack,
          hsn: prod.hsn,
          qty: line.qty,
          unit: prod.unit,
          rate: line.rate,
          discPct: line.discPct,
          gstPct: prod.gst,
          taxable,
          gstAmount,
          lineTotal,
        };
      });

      const exactTotal = taxableTotal + gstTotal;
      const grandTotal = Math.round(exactTotal);
      const roundOff = Number((grandTotal - exactTotal).toFixed(2));
      const cgst = Number((gstTotal / 2).toFixed(2));
      const sgst = Number((gstTotal / 2).toFixed(2));
      const paid = Math.min(grandTotal, Math.max(0, payload.amountPaid));
      const balanceDue = Math.max(0, grandTotal - paid);

      const status: Invoice['status'] =
        balanceDue === 0 ? 'Paid' : paid === 0 ? 'Credit' : 'Partial';

      created = {
        id: invoiceId,
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase(),
        customerId: customer.id,
        customerName: customer.name,
        customerAddress: customer.address,
        customerGstin: customer.gstin,
        customerType: customer.type,
        placeOfSupply: customer.state,
        paymentMode: payload.paymentMode,
        utrRef:
          payload.paymentMode === 'UPI'
            ? `UPI${Math.floor(10000000000 + Math.random() * 89999999999)}`
            : payload.paymentMode === 'Bank NEFT'
            ? `NEFT${Math.floor(10000000 + Math.random() * 89999999)}`
            : 'COUNTER',
        billedBy: payload.billedBy ?? 'Suresh Gowda',
        dispatch: 'Counter Handover',
        items,
        subtotal,
        discountTotal,
        taxableTotal,
        cgst,
        sgst,
        roundOff,
        grandTotal,
        amountPaid: paid,
        balanceDue,
        status,
        highDiscountFlag,
      };

      const updatedCustomers = prev.customers.map((c) =>
        c.id === customer.id
          ? {
              ...c,
              totalPurchases: c.totalPurchases + grandTotal,
              due: c.due + balanceDue,
            }
          : c
      );

      let updatedApprovals = prev.approvals;
      let nextReqSeq = prev.nextReqSeq;
      if (highDiscountFlag) {
        const ref = `REQ-${nextReqSeq}`;
        nextReqSeq += 1;
        updatedApprovals = [
          {
            id: ref,
            ref,
            category: 'Discount Override',
            title: `${invoiceId} · ${customer.name} · Discount/price guardrail exceeded`,
            details: `Requested by ${payload.billedBy ?? 'Suresh Gowda'} · Today · Total ${formatINR(grandTotal)}`,
            requestedBy: payload.billedBy ?? 'Suresh Gowda',
            timestamp: 'Just now',
            impactLabel: 'Disc > 10%',
            status: 'Pending',
            tone: 'warning',
          },
          ...updatedApprovals,
        ];
      }

      const updatedEmployees = prev.employees.map((e) =>
        e.name === (payload.billedBy ?? 'Ramesh Kumar')
          ? {
              ...e,
              billsToday: e.billsToday + 1,
              salesToday: e.salesToday + grandTotal,
              cashCollected: payload.paymentMode === 'Cash' ? e.cashCollected + paid : e.cashCollected,
            }
          : e
      );

      return {
        ...prev,
        products: updatedProducts,
        customers: updatedCustomers,
        invoices: [created!, ...prev.invoices],
        approvals: updatedApprovals,
        employees: updatedEmployees,
        nextInvoiceSeq: prev.nextInvoiceSeq + 1,
        nextReqSeq,
        auditEvents: appendAudit(prev, {
          user: payload.billedBy ?? 'Suresh Gowda',
          module: 'Sales POS',
          title: `GST Sale Completed · ${invoiceId}`,
          detail: `${customer.name} · ${formatINR(grandTotal)} (${payload.paymentMode})${highDiscountFlag ? ' · Flagged for owner review' : ''}`,
          terminal: 'Counter-PC-01',
        }),
      };
    });

    if (created) {
      setSelectedInvoiceId((created as Invoice).id);
    }
    return created;
  }, []);

  const createSalesReturn = useCallback((invoiceId: string, reason: string) => {
    setState((prev) => {
      const inv = prev.invoices.find((i) => i.id === invoiceId);
      if (!inv || inv.status === 'Returned') return prev;
      const updatedProducts = prev.products.map((p) => {
        const line = inv.items.find((it) => it.productId === p.id);
        if (!line) return p;
        return {
          ...p,
          stock: p.stock + line.qty,
          customerReturns: p.customerReturns + line.qty,
          soldQty: Math.max(0, p.soldQty - line.qty),
          outward: Math.max(0, p.outward - line.qty),
          revenue: Math.max(0, p.revenue - line.taxable),
        };
      });
      const updatedInvoices = prev.invoices.map((i) =>
        i.id === invoiceId ? { ...i, status: 'Returned' as const } : i
      );
      const updatedCustomers = prev.customers.map((c) =>
        c.id === inv.customerId
          ? {
              ...c,
              due: Math.max(0, c.due - inv.balanceDue),
              totalPurchases: Math.max(0, c.totalPurchases - inv.grandTotal),
            }
          : c
      );
      return {
        ...prev,
        products: updatedProducts,
        invoices: updatedInvoices,
        customers: updatedCustomers,
        auditEvents: appendAudit(prev, {
          user: activeOperator.name,
          module: 'Sales POS',
          title: `Sales Return Processed · ${invoiceId}`,
          detail: `${inv.customerName} · ${formatINR(inv.grandTotal)} · ${reason}`,
          terminal: 'Counter-PC-01',
        }),
      };
    });
    showToast(`Sales return recorded for ${invoiceId}. Stock restored.`);
  }, [activeOperator.name, showToast]);

  const addProduct = useCallback(
    (
      product: Omit<
        Product,
        | 'opening'
        | 'inward'
        | 'outward'
        | 'customerReturns'
        | 'supplierReturns'
        | 'damaged'
        | 'adjustments'
        | 'soldQty'
        | 'revenue'
      >
    ) => {
      let result: { ok: boolean; error?: string } = { ok: true };
      setState((prev) => {
        const dupSku = prev.products.some((p) => p.id.toLowerCase() === product.id.trim().toLowerCase());
        const dupBar = product.barcode && prev.products.some((p) => p.barcode === product.barcode.trim());
        if (dupSku) {
          result = { ok: false, error: 'Duplicate SKU detected in catalogue!' };
          return prev;
        }
        if (dupBar) {
          result = { ok: false, error: 'Duplicate barcode detected in catalogue!' };
          return prev;
        }
        const newProd: Product = {
          ...product,
          id: product.id.trim().toUpperCase(),
          opening: product.stock,
          inward: 0,
          outward: 0,
          customerReturns: 0,
          supplierReturns: 0,
          damaged: 0,
          adjustments: 0,
          soldQty: 0,
          revenue: 0,
        };
        return {
          ...prev,
          products: [newProd, ...prev.products],
          auditEvents: appendAudit(prev, {
            user: activeOperator.name,
            module: 'Catalogue',
            title: `Product Added · ${newProd.id}`,
            detail: `${newProd.name} · Rack ${newProd.rack} · Selling ${formatINR(newProd.selling)}`,
            terminal: 'Counter-PC-01',
          }),
        };
      });
      if (result.ok) {
        showToast(`Product ${product.id.toUpperCase()} saved to SPC Master Catalogue & logged`);
      }
      return result;
    },
    [activeOperator.name, showToast]
  );

  const setProductImage = useCallback(
    (productId: string, imageDataUrl: string | null) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, image: imageDataUrl ?? undefined } : p
        ),
      }));
    },
    []
  );

  const requestStockAdjustment = useCallback(
    (productId: string, delta: number, reason: string, requestedBy: string) => {
      setState((prev) => {
        const prod = prev.products.find((p) => p.id === productId);
        if (!prod) return prev;
        const ref = `REQ-${prev.nextReqSeq}`;
        const impact = Math.abs(delta) * prod.purchase;
        const req: ApprovalRequest = {
          id: ref,
          ref,
          category: delta < 0 ? 'Damaged Stock Write-off' : 'Stock Adjustment',
          title: `${delta > 0 ? '+' : ''}${delta} ${prod.unit} × ${prod.name} — ${reason}`,
          details: `Requested by ${requestedBy} · Just now · Impact: ${formatINR(impact)} WAC`,
          requestedBy,
          timestamp: 'Just now',
          impactLabel: `${formatINR(impact)} WAC`,
          status: 'Pending',
          tone: delta < 0 ? 'error' : 'warning',
          linkedProductId: productId,
          stockDelta: delta,
        };
        return {
          ...prev,
          approvals: [req, ...prev.approvals],
          nextReqSeq: prev.nextReqSeq + 1,
          auditEvents: appendAudit(prev, {
            user: requestedBy,
            module: 'Stock Adjust',
            title: `Adjustment Requested · ${ref}`,
            detail: `${prod.id} (${delta > 0 ? '+' : ''}${delta} ${prod.unit}) · ${reason}`,
            terminal: 'Warehouse-Tab',
          }),
        };
      });
      showToast('Stock adjustment submitted to Owner Approval Queue');
    },
    [showToast]
  );

  const bulkImportProducts = useCallback(
    (items: Product[]) => {
      let added = 0;
      setState((prev) => {
        const existingIds = new Set(prev.products.map((p) => p.id.toLowerCase()));
        const unique = items.filter((it) => !existingIds.has(it.id.toLowerCase()));
        added = unique.length;
        if (added === 0) return prev;
        return {
          ...prev,
          products: [...unique, ...prev.products],
          auditEvents: appendAudit(prev, {
            user: activeOperator.name,
            module: 'Catalogue',
            title: `Bulk CSV Import · ${added} SKUs`,
            detail: `Imported ${added} validated rows (${items.length - added} duplicates skipped)`,
            terminal: 'Counter-PC-01',
          }),
        };
      });
      showToast(`Validated ${items.length} rows: ${added} added, ${items.length - added} duplicate SKUs flagged`);
      return added;
    },
    [activeOperator.name, showToast]
  );

  const confirmGRN = useCallback(
    (payload: ConfirmGrnPayload): GoodsReceiptRecord => {
      let record!: GoodsReceiptRecord;
      setState((prev) => {
        const sup = prev.suppliers.find((s) => s.id === payload.supplierId) ?? prev.suppliers[0];
        const grnId = `GRN-2026-${prev.nextGrnSeq}`;

        let taxable = 0;
        let gst = 0;
        let unitsAdded = 0;
        let damagedUnits = 0;

        const updatedProducts = prev.products.map((p) => {
          const line = payload.lines.find((l) => l.productId === p.id);
          if (!line) return p;
          const saleable = Math.max(0, line.received - line.damaged); // net units fit for shelf
          const damaged = Math.max(0, line.damaged);
          unitsAdded += saleable;
          damagedUnits += damaged;
          const lineTaxable = saleable * line.cost;
          taxable += lineTaxable;
          gst += lineTaxable * (line.gst / 100);

          const prevVal = p.stock * p.purchase;
          const newVal = saleable * line.cost;
          const newStock = p.stock + saleable;
          const newWac = newStock > 0 ? Math.round((prevVal + newVal) / newStock) : p.purchase;

          return {
            ...p,
            stock: newStock,
            inward: p.inward + saleable,
            damaged: p.damaged + damaged,
            purchase: newWac,
          };
        });

        const grandTotal = Math.round(taxable + gst + payload.freight);
        const firstLine = payload.lines.find((l) => l.received > 0);
        const firstProd = prev.products.find((p) => p.id === firstLine?.productId);
        const summary =
          payload.lines.length === 1 && firstProd
            ? `+${unitsAdded} ${firstProd.unit} ${firstProd.name}`
            : `+${unitsAdded} units across ${payload.lines.filter((l) => l.received > 0).length} SKUs`;

        record = {
          id: grnId,
          poRef: payload.poRef,
          supplierInvoiceNo: payload.supplierInvoiceNo,
          supplierId: sup.id,
          supplierName: sup.name,
          invoiceDate: payload.invoiceDate,
          receiptDate: payload.receiptDate,
          receivedBy: payload.receivedBy,
          summary,
          unitsAdded,
          damagedUnits,
          taxableValue: taxable,
          gstAmount: gst,
          freight: payload.freight,
          grandTotal,
          paymentStatus: payload.paymentStatus,
          paymentMethod: payload.paymentMethod,
          attachmentName: payload.attachmentName,
        };

        // Partial GRN: record full amount owed; actual partial payment is settled via recordPartyPayment
        const addPayable = payload.paymentStatus === 'Paid' ? 0 : grandTotal;
        const updatedSuppliers = prev.suppliers.map((s) =>
          s.id === sup.id
            ? { ...s, totalPurchased: s.totalPurchased + grandTotal, due: s.due + addPayable }
            : s
        );

        const updatedPOs = prev.purchaseOrders.map((po) =>
          po.id === payload.poRef ? { ...po, status: 'Received' as const } : po
        );

        return {
          ...prev,
          products: updatedProducts,
          suppliers: updatedSuppliers,
          purchaseOrders: updatedPOs,
          grns: [record, ...prev.grns],
          nextGrnSeq: prev.nextGrnSeq + 1,
          auditEvents: appendAudit(prev, {
            user: payload.receivedBy,
            module: 'GRN Inward',
            title: `Goods Receipt Confirmed · ${grnId}`,
            detail: `Confirmed ${grnId} from ${sup.name} (+${unitsAdded} units added, ${formatINR(grandTotal)})`,
            terminal: 'Warehouse-Tab',
          }),
        };
      });
      showToast(`${record.id} confirmed! +${record.unitsAdded} units added to stock & payable updated.`);
      return record;
    },
    [showToast]
  );

  const createPurchaseOrder = useCallback(
    (po: Omit<PurchaseOrder, 'id' | 'status'>): PurchaseOrder => {
      let created!: PurchaseOrder;
      setState((prev) => {
        const id = `PO-2026-0${prev.nextPoSeq}`;
        created = { ...po, id, status: 'Awaiting Receipt' };
        return {
          ...prev,
          purchaseOrders: [created, ...prev.purchaseOrders],
          nextPoSeq: prev.nextPoSeq + 1,
          auditEvents: appendAudit(prev, {
            user: activeOperator.name,
            module: 'GRN Inward',
            title: `Purchase Order Created · ${id}`,
            detail: `${po.supplierName} · ${formatINR(po.value)} (non-stock commitment)`,
            terminal: 'Counter-PC-01',
          }),
        };
      });
      showToast(`New Purchase Order ${created.id} created (stock unchanged until GRN)`);
      return created;
    },
    [activeOperator.name, showToast]
  );

  const logSupplierReturn = useCallback(
    (entry: Omit<SupplierReturn, 'id' | 'date'>) => {
      setState((prev) => {
        const id = `DN-2026-0${19 + prev.supplierReturns.length}`;
        const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        const created: SupplierReturn = { ...entry, id, date: today };
        const updatedSuppliers = prev.suppliers.map((s) =>
          s.name === entry.supplierName ? { ...s, due: Math.max(0, s.due - entry.debitAmount) } : s
        );
        return {
          ...prev,
          supplierReturns: [created, ...prev.supplierReturns],
          suppliers: updatedSuppliers,
          auditEvents: appendAudit(prev, {
            user: entry.loggedBy,
            module: 'GRN Inward',
            title: `Supplier Debit Note · ${id}`,
            detail: `${entry.supplierName} · ${entry.qty} ${entry.unit} ${entry.productName} (−${formatINR(entry.debitAmount)})`,
            terminal: 'Warehouse-Tab',
          }),
        };
      });
      showToast(`Supplier Debit Note generated and payable adjusted`);
    },
    [showToast]
  );

  const addCustomer = useCallback(
    (cust: Omit<Customer, 'id' | 'totalPurchases'>): Customer => {
      let created!: Customer;
      setState((prev) => {
        const id = `CUS-0${210 + prev.customers.length}`;
        created = { ...cust, id, totalPurchases: 0 };
        return {
          ...prev,
          customers: [created, ...prev.customers],
          auditEvents: appendAudit(prev, {
            user: activeOperator.name,
            module: 'Parties',
            title: `Customer Added · ${id}`,
            detail: `${cust.name} (${cust.type}) · ${cust.gstin}`,
            terminal: 'Counter-PC-01',
          }),
        };
      });
      showToast(`Added customer ${cust.name}`);
      return created;
    },
    [activeOperator.name, showToast]
  );

  const addSupplier = useCallback(
    (sup: Omit<Supplier, 'id' | 'totalPurchased'>): Supplier => {
      let created!: Supplier;
      setState((prev) => {
        const id = `SUP-0${prev.suppliers.length + 1}`;
        created = { ...sup, id, totalPurchased: 0 };
        return {
          ...prev,
          suppliers: [created, ...prev.suppliers],
          auditEvents: appendAudit(prev, {
            user: activeOperator.name,
            module: 'Parties',
            title: `Supplier Added · ${id}`,
            detail: `${sup.name} · ${sup.gstin}`,
            terminal: 'Counter-PC-01',
          }),
        };
      });
      showToast(`Added supplier ${sup.name}`);
      return created;
    },
    [activeOperator.name, showToast]
  );

  const recordPartyPayment = useCallback(
    (kind: 'customer' | 'supplier', id: string, amount: number, method: string) => {
      let partyName = '';
      setState((prev) => {
        if (kind === 'customer') {
          const updated = prev.customers.map((c) => {
            if (c.id !== id) return c;
            partyName = c.name;
            return { ...c, due: Math.max(0, c.due - amount) };
          });
          return {
            ...prev,
            customers: updated,
            auditEvents: appendAudit(prev, {
              user: activeOperator.name,
              module: 'Parties',
              title: `Payment Received · ${partyName}`,
              detail: `Recorded ${formatINR(amount)} (${method}) against customer receivable`,
              terminal: 'Counter-PC-01',
            }),
          };
        } else {
          const updated = prev.suppliers.map((s) => {
            if (s.id !== id) return s;
            partyName = s.name;
            return { ...s, due: Math.max(0, s.due - amount) };
          });
          return {
            ...prev,
            suppliers: updated,
            auditEvents: appendAudit(prev, {
              user: activeOperator.name,
              module: 'Parties',
              title: `Supplier Paid · ${partyName}`,
              detail: `Paid ${formatINR(amount)} (${method}) against supplier payable`,
              terminal: 'Counter-PC-01',
            }),
          };
        }
      });
      showToast(`Recorded ${formatINR(amount)} (${method}) for ${partyName} & logged to audit trail`);
    },
    [activeOperator.name, showToast]
  );

  const addExpense = useCallback(
    (exp: Omit<ExpenseVoucher, 'id' | 'date'>): ExpenseVoucher => {
      let created!: ExpenseVoucher;
      setState((prev) => {
        const id = `EXP-2026-${prev.nextExpenseSeq}`;
        const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        created = { ...exp, id, date: today };
        return {
          ...prev,
          expenses: [created, ...prev.expenses],
          nextExpenseSeq: prev.nextExpenseSeq + 1,
          auditEvents: appendAudit(prev, {
            user: exp.paidBy,
            module: 'Daily Close',
            title: `Expense Voucher · ${id}`,
            detail: `${exp.category} · ${exp.description} (${formatINR(exp.amount)})`,
            terminal: 'Counter-PC-01',
          }),
        };
      });
      showToast(`Expense voucher ${created.id} recorded`);
      return created;
    },
    [showToast]
  );

  const submitDailyClosing = useCallback(
    (countedCash: number, retainedFloat: number, remarks: string) => {
      setState((prev) => {
        const todayLabel = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        const todayFull = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        const closingId = `CLS-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;

        const todayExpenses = prev.expenses
          .filter((e) => e.date === todayLabel && e.paymentSource === 'Petty Cash')
          .reduce((acc, e) => acc + e.amount, 0);

        const cashInflow = prev.invoices
          .filter((inv) => {
            const invDate = inv.date ?? '';
            return invDate === todayLabel && (inv.paymentMode === 'Cash' || inv.paymentMode === 'UPI');
          })
          .reduce((acc, inv) => acc + inv.amountPaid, 0);

        const lastClosing = prev.closings[0];
        const openingFloat = lastClosing ? lastClosing.retainedFloat : 0;

        const expectedCash = openingFloat + cashInflow - todayExpenses;
        const variance = countedCash - expectedCash;
        const status: DailyClosingRecord['status'] =
          variance === 0 ? 'Balanced' : variance > 0 ? 'Excess' : 'Shortage';

        const rec: DailyClosingRecord = {
          id: closingId,
          date: todayFull,
          closedBy: activeOperator.name,
          time: new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }),
          openingFloat,
          cashInflow,
          cashExpenses: todayExpenses,
          expectedCash,
          countedCash,
          variance,
          retainedFloat,
          remarks,
          status,
        };
        return {
          ...prev,
          todayShiftLocked: true,
          closings: [rec, ...prev.closings.filter((c) => c.id !== closingId)],
          auditEvents: appendAudit(prev, {
            user: activeOperator.name,
            module: 'Daily Close',
            title: `Daily Close Locked · ${todayLabel}`,
            detail: `Counted ${formatINR(countedCash)} vs Expected ${formatINR(expectedCash)} (${status})`,
            terminal: 'Remote-Web',
          }),
        };
      });
      showToast('Daily close locked & synced with Owner Control Centre');
    },
    [activeOperator.name, showToast]
  );

  const resolveApproval = useCallback(
    (id: string, status: 'Approved' | 'Rejected') => {
      if (currentUser?.role !== 'owner') return;
      setState((prev) => {
        const target = prev.approvals.find((a) => a.id === id);
        if (!target || target.status !== 'Pending') return prev;
        const updatedApprovals = prev.approvals.map((a) =>
          a.id === id ? { ...a, status } : a
        );
        let updatedProducts = prev.products;
        if (status === 'Approved' && target.linkedProductId && target.stockDelta) {
          updatedProducts = prev.products.map((p) =>
            p.id === target.linkedProductId
              ? {
                  ...p,
                  stock: Math.max(0, p.stock + (target.stockDelta ?? 0)),
                  adjustments: p.adjustments + (target.stockDelta ?? 0),
                  damaged: (target.stockDelta ?? 0) < 0 ? p.damaged + Math.abs(target.stockDelta ?? 0) : p.damaged,
                }
              : p
          );
        }
        return {
          ...prev,
          products: updatedProducts,
          approvals: updatedApprovals,
          auditEvents: appendAudit(prev, {
            user: 'Owner (Bengaluru)',
            module: 'Approvals',
            title: `Owner ${status} · ${target.ref}`,
            detail: `${target.category} · ${target.title}`,
            terminal: 'Remote-Web',
          }),
        };
      });
      showToast(`${id} marked as ${status} and logged to audit trail`, status === 'Approved' ? 'success' : 'warning');
    },
    [showToast]
  );

  const toggleEmployeeShift = useCallback(
    (id: string) => {
      if (currentUser?.role !== 'owner') return;
      setState((prev) => ({
        ...prev,
        employees: prev.employees.map((e) =>
          e.id === id
            ? {
                ...e,
                status: e.status === 'On Shift' ? 'Off Shift' : 'On Shift',
                lastActive: e.status === 'On Shift' ? 'Clocked out just now' : 'Active now',
              }
            : e
        ),
      }));
      showToast('Employee shift status updated');
    },
    [showToast]
  );

  const toggleRolePermission = useCallback(
    (rowId: string, role: 'counterLead' | 'warehouseClerk' | 'gstAssistant') => {
      if (currentUser?.role !== 'owner') return;
      setState((prev) => ({
        ...prev,
        rolePermissions: prev.rolePermissions.map((r) =>
          r.id === rowId ? { ...r, [role]: !r[role] } : r
        ),
      }));
    },
    []
  );

  const saveRolePermissions = useCallback(() => {
    setState((prev) => ({
      ...prev,
      auditEvents: appendAudit(prev, {
        user: 'Owner (Bengaluru)',
        module: 'RBAC',
        title: 'Permission Matrix Updated',
        detail: 'Synced updated role-based access rules to shop terminals',
        terminal: 'Remote-Web',
      }),
    }));
    showToast('Permission matrix saved and synced to shop terminals');
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    showToast('Demo data restored to initial snapshot');
  }, [showToast]);

  const pendingApprovalCount = state.approvals.filter((a) => a.status === 'Pending').length;

  return (
    <StoreContext.Provider
      value={{
        ...state,
        activeRoute,
        setActiveRoute,
        selectedInvoiceId,
        openInvoicePreview,
        pendingApprovalCount,
        toast,
        showToast,
        dismissToast,
        createSaleInvoice,
        createSalesReturn,
        addProduct,
        setProductImage,
        requestStockAdjustment,
        bulkImportProducts,
        confirmGRN,
        createPurchaseOrder,
        logSupplierReturn,
        addCustomer,
        addSupplier,
        recordPartyPayment,
        addExpense,
        submitDailyClosing,
        resolveApproval,
        toggleEmployeeShift,
        toggleRolePermission,
        saveRolePermissions,
        resetDemoData,
        activeOperator,
        setActiveOperator,
        auditTabTarget,
        setAuditTabTarget,
        selectedPoForGrn,
        setSelectedPoForGrn,
        currentUser,
        login,
        logout,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
