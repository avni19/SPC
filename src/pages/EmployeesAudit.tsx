import React, { useMemo, useState } from 'react';
import { Check, Download, Save, Search, ShieldCheck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { downloadCSV, formatINR } from '../utils/format';

export const EmployeesAudit: React.FC = () => {
  const {
    employees,
    approvals,
    auditEvents,
    rolePermissions,
    pendingApprovalCount,
    auditTabTarget,
    setAuditTabTarget,
    resolveApproval,
    toggleEmployeeShift,
    toggleRolePermission,
    saveRolePermissions,
    showToast,
  } = useStore();

  const [auditSearch, setAuditSearch] = useState('');
  const [auditModuleFilter, setAuditModuleFilter] = useState('All');

  const filteredAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditEvents.filter((ev) => {
      const matchMod = auditModuleFilter === 'All' || ev.module === auditModuleFilter;
      const matchQ =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.detail.toLowerCase().includes(q) ||
        ev.user.toLowerCase().includes(q) ||
        ev.terminal.toLowerCase().includes(q);
      return matchMod && matchQ;
    });
  }, [auditEvents, auditSearch, auditModuleFilter]);

  const handleExportAudit = () => {
    downloadCSV(
      'SPC_Immutable_Audit_Trail_2026-12-25.csv',
      ['Timestamp', 'User', 'Module', 'Action', 'Details', 'Terminal'],
      filteredAudit.map((ev) => [ev.timestamp, ev.user, ev.module, ev.title, ev.detail, ev.terminal])
    );
    showToast('Exported immutable audit log CSV');
  };

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Employees, Roles &amp; Audit Log
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Shift monitoring, role-based access control, owner approvals, and immutable event trail
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Employees and Audit sections"
            className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant"
          >
            <button
              role="tab"
              type="button"
              aria-selected={auditTabTarget === 'staff'}
              onClick={() => setAuditTabTarget('staff')}
              className={`px-3 py-1.5 rounded-sm font-body text-label-sm transition-colors ${
                auditTabTarget === 'staff'
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Staff &amp; Roles
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={auditTabTarget === 'approvals'}
              onClick={() => setAuditTabTarget('approvals')}
              className={`px-3 py-1.5 rounded-sm font-body text-label-sm transition-colors inline-flex items-center gap-1.5 ${
                auditTabTarget === 'approvals'
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span>Approvals</span>
              {pendingApprovalCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-light-error-container text-light-on-error-container font-mono text-[11px] tabular-nums">
                  {pendingApprovalCount}
                </span>
              )}
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={auditTabTarget === 'log'}
              onClick={() => setAuditTabTarget('log')}
              className={`px-3 py-1.5 rounded-sm font-body text-label-sm transition-colors ${
                auditTabTarget === 'log'
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Audit Log
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6 pb-20 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        {/* KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">Active Team</span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {employees.length} Staff · 1 Owner
            </span>
            <span className="text-body-sm text-success">
              {employees.filter((e) => e.status === 'On Shift').length} currently clocked in
            </span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">Pending Approvals</span>
            <span
              className={`font-headline text-headline-md tabular-nums ${
                pendingApprovalCount > 0 ? 'text-light-error' : 'text-success'
              }`}
            >
              {pendingApprovalCount}
            </span>
            <span className="text-body-sm text-light-on-surface-variant">
              {pendingApprovalCount > 0 ? 'Requires owner decision' : 'All requests cleared'}
            </span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">Discount Cap Enforcement</span>
            <span className="font-headline text-headline-md text-light-primary tabular-nums">Max 5.0%</span>
            <span className="text-body-sm text-light-on-surface-variant">Above cap requires sign-off</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase">Audit Events Logged</span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {auditEvents.length}
            </span>
            <span className="text-body-sm text-light-on-surface-variant">Immutable append-only trail</span>
          </div>
        </section>

        {/* TAB 1: STAFF & ROLES */}
        {auditTabTarget === 'staff' && (
          <div className="flex flex-col gap-6">
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {employees.map((emp) => (
                <div
                  key={emp.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary font-headline text-title-md flex items-center justify-center shrink-0">
                        {emp.initials}
                      </div>
                      <div>
                        <h3 className="font-headline text-title-md text-light-on-surface">{emp.name}</h3>
                        <p className="text-body-sm text-light-on-surface-variant">{emp.roleTitle}</p>
                      </div>
                    </div>
                    <span
                      className={`text-label-sm font-medium ${
                        emp.status === 'On Shift' ? 'text-success' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {emp.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-body-sm pt-3 border-t border-light-outline-variant">
                    <div>
                      <span className="text-light-on-surface-variant">Bills Today</span>
                      <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">{emp.billsToday}</p>
                    </div>
                    <div>
                      <span className="text-light-on-surface-variant">Sales Today</span>
                      <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {formatINR(emp.salesToday)}
                      </p>
                    </div>
                    <div>
                      <span className="text-light-on-surface-variant">Discount Limit</span>
                      <p className="font-body text-light-on-surface">{emp.discountLimit}</p>
                    </div>
                    <div>
                      <span className="text-light-on-surface-variant">Cost Visibility</span>
                      <p className="font-body text-light-on-surface">{emp.costVisibility}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2 text-body-sm">
                    <span className="text-light-on-surface-variant">
                      {emp.loginTime !== '—' ? `In: ${emp.loginTime} · ${emp.lastActive}` : emp.lastActive}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleEmployeeShift(emp.id)}
                      className="px-3 py-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-label-sm hover:bg-light-surface-container-low"
                    >
                      {emp.status === 'On Shift' ? 'Clock Out' : 'Start Shift'}
                    </button>
                  </div>
                </div>
              ))}
            </section>

            {/* RBAC Matrix */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
              <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-light-primary" />
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      Role-Based Access Control (RBAC) Matrix
                    </h2>
                    <p className="text-body-sm text-light-on-surface-variant">
                      Control margin visibility, billing actions, and override authority across terminals
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={saveRolePermissions}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-sm hover:bg-light-primary-container"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Permissions</span>
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                    <tr>
                      <th className="px-4 py-3 text-label-sm uppercase">Capability</th>
                      <th className="px-4 py-3 text-label-sm uppercase text-center">Owner</th>
                      <th className="px-4 py-3 text-label-sm uppercase text-center">Counter Lead</th>
                      <th className="px-4 py-3 text-label-sm uppercase text-center">Warehouse Clerk</th>
                      <th className="px-4 py-3 text-label-sm uppercase text-center">GST Assistant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-body-sm">
                    {rolePermissions.map((row) => (
                      <tr key={row.id} className="hover:bg-light-surface-container-low/40">
                        <td className="px-4 py-3 font-body text-title-md text-light-on-surface">
                          {row.capability}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={row.owner}
                            disabled
                            aria-label={`${row.capability} Owner`}
                            className="w-4 h-4 rounded accent-light-primary opacity-60 cursor-not-allowed"
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={row.counterLead}
                            onChange={() => toggleRolePermission(row.id, 'counterLead')}
                            aria-label={`${row.capability} Counter Lead`}
                            className="w-4 h-4 rounded accent-light-primary cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={row.warehouseClerk}
                            onChange={() => toggleRolePermission(row.id, 'warehouseClerk')}
                            aria-label={`${row.capability} Warehouse Clerk`}
                            className="w-4 h-4 rounded accent-light-primary cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={row.gstAssistant}
                            onChange={() => toggleRolePermission(row.id, 'gstAssistant')}
                            aria-label={`${row.capability} GST Assistant`}
                            className="w-4 h-4 rounded accent-light-primary cursor-pointer"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: OWNER APPROVAL QUEUE */}
        {auditTabTarget === 'approvals' && (
          <section className="flex flex-col gap-3">
            {approvals.map((req) => (
              <div
                key={req.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex flex-col gap-1 min-w-[260px] flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-body-sm">
                    <span className="font-mono text-mono-sm text-light-primary font-semibold">{req.ref}</span>
                    <span className="text-light-on-surface-variant">·</span>
                    <span
                      className={`font-medium ${
                        req.tone === 'error' ? 'text-light-error' : 'text-warning'
                      }`}
                    >
                      {req.category}
                    </span>
                    <span className="text-light-on-surface-variant">·</span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {req.impactLabel}
                    </span>
                  </div>
                  <h3 className="font-headline text-title-md text-light-on-surface">{req.title}</h3>
                  <p className="text-body-sm text-light-on-surface-variant">{req.details}</p>
                </div>

                {req.status === 'Pending' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => resolveApproval(req.id, 'Rejected')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-light-outline-variant text-light-error hover:bg-light-error-container/40 text-label-sm"
                    >
                      <X className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveApproval(req.id, 'Approved')}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container text-label-sm"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve</span>
                    </button>
                  </div>
                ) : (
                  <span
                    className={`font-label text-label-sm ${
                      req.status === 'Approved' ? 'text-success' : 'text-light-error'
                    }`}
                  >
                    {req.status}
                  </span>
                )}
              </div>
            ))}
          </section>
        )}

        {/* TAB 3: IMMUTABLE AUDIT LOG */}
        {auditTabTarget === 'log' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
            <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder="Search user, action, invoice, or terminal..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface text-body-sm focus:border-light-primary"
                  />
                </div>
                <select
                  value={auditModuleFilter}
                  onChange={(e) => setAuditModuleFilter(e.target.value)}
                  className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-1.5 text-body-sm focus:border-light-primary"
                >
                  <option value="All">All Modules</option>
                  <option value="Sales POS">Sales POS</option>
                  <option value="GRN Inward">GRN Inward</option>
                  <option value="Stock Adjust">Stock Adjust</option>
                  <option value="Daily Close">Daily Close</option>
                  <option value="Parties">Parties</option>
                  <option value="Approvals">Approvals</option>
                  <option value="Catalogue">Catalogue</option>
                  <option value="RBAC">RBAC</option>
                </select>
              </div>
              <button
                type="button"
                onClick={handleExportAudit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant text-light-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3 text-label-sm uppercase">Timestamp</th>
                    <th className="px-3 py-3 text-label-sm uppercase">User</th>
                    <th className="px-3 py-3 text-label-sm uppercase">Module</th>
                    <th className="px-3 py-3 text-label-sm uppercase">Event &amp; Detail</th>
                    <th className="px-4 py-3 text-label-sm uppercase text-right">Terminal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-sm">
                  {filteredAudit.map((ev) => (
                    <tr key={ev.id} className="hover:bg-light-surface-container-low/40">
                      <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {ev.timestamp}
                      </td>
                      <td className="px-3 py-3 font-body text-light-on-surface whitespace-nowrap">{ev.user}</td>
                      <td className="px-3 py-3 text-light-primary whitespace-nowrap">{ev.module}</td>
                      <td className="px-3 py-3">
                        <p className="font-body text-title-md text-light-on-surface">{ev.title}</p>
                        <p className="text-body-sm text-light-on-surface-variant">{ev.detail}</p>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                        {ev.terminal}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </>
  );
};
