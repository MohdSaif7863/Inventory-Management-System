import React, { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { Card, Btn, Badge, Table, Modal } from "../components/shared/UI";

const SEV_MAP = {
  critical: { bg: "#fef2f2", border: "#fecaca", dot: "#ef4444", label: "Critical", icon: "🔴", badgeType: "danger" },
  warning:  { bg: "#fffbeb", border: "#fde68a", dot: "#f59e0b", label: "Warning",  icon: "🟡", badgeType: "warning" },
  info:     { bg: "#eff6ff", border: "#bfdbfe", dot: "#3b82f6", label: "Info",     icon: "🔵", badgeType: "info" },
};

const TYPE_LABELS = {
  low_stock:    { icon: "📉", label: "Low Stock" },
  out_of_stock: { icon: "❌", label: "Out of Stock" },
  overstock:    { icon: "📦", label: "Overstock" },
  expiry:       { icon: "⏰", label: "Near Expiry" },
};

export default function StockAlerts() {
  const { state, dispatch, showToast, getProductById, getVendorById } = useApp();

  const [filterSev,      setFilterSev]      = useState("");
  const [filterType,     setFilterType]     = useState("");
  const [filterResolved, setFilterResolved] = useState("unresolved");
  const [selected,       setSelected]       = useState(null);

  const filtered = useMemo(() => {
    return state.stockAlerts.filter(a => {
      const matchS = !filterSev      || a.severity === filterSev;
      const matchT = !filterType     || a.type     === filterType;
      const matchR = filterResolved === ""           ? true
                   : filterResolved === "resolved"   ? a.resolved
                   : !a.resolved;
      return matchS && matchT && matchR;
    }).sort((a, b) => {
      const sevOrder = { critical: 0, warning: 1, info: 2 };
      return (sevOrder[a.severity] ?? 9) - (sevOrder[b.severity] ?? 9);
    });
  }, [state.stockAlerts, filterSev, filterType, filterResolved]);

  const unresolved = state.stockAlerts.filter(a => !a.resolved);
  const critical   = unresolved.filter(a => a.severity === "critical");
  const warnings   = unresolved.filter(a => a.severity === "warning");

  const resolve = (id) => {
    dispatch({ type: "RESOLVE_ALERT", payload: id });
    showToast("Alert marked as resolved ✓", "success");
  };
  const resolveAll = () => {
    unresolved.forEach(a => dispatch({ type: "RESOLVE_ALERT", payload: a.id }));
    showToast(`${unresolved.length} alerts resolved`, "success");
  };

  const columns = [
    {
      label: "Severity", key: "severity",
      render: a => {
        const s = SEV_MAP[a.severity] || SEV_MAP.info;
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ fontSize: 16 }}>{s.icon}</span>
            <Badge type={s.badgeType}>{s.label}</Badge>
          </div>
        );
      }
    },
    {
      label: "Type", key: "type",
      render: a => {
        const t = TYPE_LABELS[a.type] || { icon: "⚠", label: a.type };
        return <span style={{ fontSize: 13 }}>{t.icon} {t.label}</span>;
      }
    },
    {
      label: "Product", key: "product",
      render: a => {
        const p = getProductById(a.productId);
        return p ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 18 }}>{p.images[0]}</span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 12, color: "#0f172a" }}>{p.name.substring(0, 30)}{p.name.length > 30 ? "…" : ""}</div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{p.sku}</div>
            </div>
          </div>
        ) : <span style={{ color: "#94a3b8", fontSize: 12 }}>{a.productId}</span>;
      }
    },
    {
      label: "Vendor", key: "vendor",
      render: a => {
        const p = getProductById(a.productId);
        const v = p ? getVendorById(p.vendorId) : null;
        return v ? <span style={{ fontSize: 12 }}>{v.logo} {v.name}</span> : "—";
      }
    },
    {
      label: "Message", key: "message",
      render: a => <span style={{ fontSize: 12, color: "#374151" }}>{a.message}</span>
    },
    { label: "Date", key: "date", render: a => <span style={{ fontSize: 11, color: "#94a3b8" }}>{a.date}</span> },
    {
      label: "Status", key: "resolved",
      render: a => a.resolved
        ? <Badge type="success">✓ Resolved</Badge>
        : <Badge type="danger">● Active</Badge>
    },
    {
      label: "Actions", key: "actions",
      render: a => (
        <div style={{ display: "flex", gap: 4 }}>
          <Btn variant="ghost" size="sm" onClick={() => setSelected(a)}>👁</Btn>
          {!a.resolved && (
            <Btn variant="success" size="sm" onClick={() => resolve(a.id)}>✓ Resolve</Btn>
          )}
        </div>
      )
    },
  ];

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>🔔 Stock Alerts</div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>
            {unresolved.length} active alerts — {critical.length} critical
          </div>
        </div>
        {unresolved.length > 0 && (
          <Btn variant="success" size="md" onClick={resolveAll}>✓ Resolve All ({unresolved.length})</Btn>
        )}
      </div>

      {/* Summary banner if critical */}
      {critical.length > 0 && (
        <div style={{
          background: "#fef2f2", border: "1px solid #fecaca",
          borderRadius: 12, padding: "14px 20px",
          display: "flex", alignItems: "center", gap: 14,
        }}>
          <span style={{ fontSize: 28 }}>🚨</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: "#dc2626", fontSize: 14 }}>
              {critical.length} Critical Alert{critical.length > 1 ? "s" : ""} Require Immediate Action
            </div>
            <div style={{ fontSize: 12, color: "#ef4444", marginTop: 2 }}>
              {critical.map(a => getProductById(a.productId)?.name || a.productId).join(" · ")}
            </div>
          </div>
          <Btn variant="danger" size="sm" onClick={() => setFilterSev("critical")}>View Critical</Btn>
        </div>
      )}

      {/* Metric cards */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { label: "Critical",   value: critical.length,                            color: "#ef4444", bg: "#fef2f2", border: "#fecaca", icon: "🔴" },
          { label: "Warnings",   value: warnings.length,                            color: "#f59e0b", bg: "#fffbeb", border: "#fde68a", icon: "🟡" },
          { label: "Total Active", value: unresolved.length,                        color: "#6366f1", bg: "#f5f3ff", border: "#c4b5fd", icon: "⚠️" },
          { label: "Resolved",   value: state.stockAlerts.filter(a => a.resolved).length, color: "#22c55e", bg: "#f0fdf4", border: "#bbf7d0", icon: "✅" },
          { label: "Out of Stock Items", value: state.products.filter(p => p.status === "out_of_stock").length, color: "#dc2626", bg: "#fef2f2", border: "#fecaca", icon: "❌" },
        ].map(s => (
          <div key={s.label} style={{
            flex: 1, background: s.bg,
            border: `1px solid ${s.border}`,
            borderRadius: 12, padding: "14px 18px",
          }}>
            <div style={{ fontSize: 20 }}>{s.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color, marginTop: 6 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <div style={{ padding: "14px 20px", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <select value={filterResolved} onChange={e => setFilterResolved(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151" }}>
            <option value="unresolved">🔴 Active Only</option>
            <option value="resolved">✅ Resolved Only</option>
            <option value="">All Alerts</option>
          </select>
          <select value={filterSev} onChange={e => setFilterSev(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151" }}>
            <option value="">All Severities</option>
            <option value="critical">🔴 Critical</option>
            <option value="warning">🟡 Warning</option>
            <option value="info">🔵 Info</option>
          </select>
          <select value={filterType} onChange={e => setFilterType(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151" }}>
            <option value="">All Types</option>
            <option value="low_stock">📉 Low Stock</option>
            <option value="out_of_stock">❌ Out of Stock</option>
            <option value="overstock">📦 Overstock</option>
            <option value="expiry">⏰ Near Expiry</option>
          </select>
          {(filterSev || filterType || filterResolved) && (
            <Btn variant="ghost" size="sm" onClick={() => { setFilterSev(""); setFilterType(""); setFilterResolved("unresolved"); }}>✕ Clear</Btn>
          )}
        </div>
      </Card>

      {/* Alert Cards (visual) — show top 3 critical */}
      {filtered.filter(a => a.severity === "critical" && !a.resolved).length > 0 && (
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#dc2626", marginBottom: 10 }}>🚨 Critical Alerts — Action Required</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
            {filtered.filter(a => a.severity === "critical" && !a.resolved).map(alert => {
              const p = getProductById(alert.productId);
              const v = p ? getVendorById(p.vendorId) : null;
              return (
                <div key={alert.id} style={{
                  background: "#fff", border: "1px solid #fecaca",
                  borderLeft: "4px solid #ef4444",
                  borderRadius: 12, padding: "16px",
                  boxShadow: "0 2px 8px rgba(239,68,68,0.08)",
                }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ fontSize: 22 }}>{p?.images[0] || "📦"}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 12, color: "#0f172a" }}>
                          {p?.name?.substring(0, 22) || alert.productId}{p?.name?.length > 22 ? "…" : ""}
                        </div>
                        <div style={{ fontSize: 11, color: "#94a3b8" }}>{v?.name}</div>
                      </div>
                    </div>
                    <Badge type="danger">Critical</Badge>
                  </div>
                  <div style={{ fontSize: 12, color: "#374151", marginBottom: 12, lineHeight: 1.5 }}>{alert.message}</div>
                  {p && (
                    <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                      <div style={{ flex: 1, background: "#fef2f2", borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: "#ef4444" }}>{p.stock}</div>
                        <div style={{ fontSize: 10, color: "#94a3b8" }}>Current</div>
                      </div>
                      <div style={{ flex: 1, background: "#f0fdf4", borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: "#22c55e" }}>{p.minStock}</div>
                        <div style={{ fontSize: 10, color: "#94a3b8" }}>Minimum</div>
                      </div>
                      <div style={{ flex: 1, background: "#eff6ff", borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: "#3b82f6" }}>{Math.max(0, p.minStock * 3 - p.stock)}</div>
                        <div style={{ fontSize: 10, color: "#94a3b8" }}>Reorder</div>
                      </div>
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 6 }}>
                    <Btn variant="danger" size="sm" style={{ flex: 1, justifyContent: "center" }} onClick={() => resolve(alert.id)}>✓ Resolve</Btn>
                    <Btn variant="secondary" size="sm" onClick={() => setSelected(alert)}>Details</Btn>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* All Alerts Table */}
      <Card title={`All Alerts (${filtered.length})`}>
        <Table columns={columns} data={filtered} emptyMessage="No alerts match your current filters" />
      </Card>

      {/* Detail Modal */}
      {selected && (
        <Modal open={!!selected} onClose={() => setSelected(null)} title="⚠️ Alert Detail" width={480}>
          {(() => {
            const p  = getProductById(selected.productId);
            const v  = p ? getVendorById(p.vendorId) : null;
            const sv = SEV_MAP[selected.severity] || SEV_MAP.info;
            const tp = TYPE_LABELS[selected.type] || { icon: "⚠", label: selected.type };
            return (
              <div>
                <div style={{
                  background: sv.bg, border: `1px solid ${sv.border}`,
                  borderRadius: 12, padding: "16px", marginBottom: 18, textAlign: "center"
                }}>
                  <div style={{ fontSize: 36 }}>{sv.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: "#0f172a", marginTop: 8 }}>
                    {tp.icon} {tp.label}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>{selected.message}</div>
                </div>
                {p && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 700, marginBottom: 8 }}>PRODUCT DETAILS</div>
                    <div style={{ background: "#f8fafc", borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 32 }}>{p.images[0]}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: "#94a3b8" }}>SKU: {p.sku}</div>
                        {v && <div style={{ fontSize: 12, color: "#6366f1", marginTop: 2 }}>{v.logo} {v.name}</div>}
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 12 }}>
                      {[["Current Stock", p.stock, "#ef4444"], ["Min Stock", p.minStock, "#f59e0b"], ["Max Stock", p.maxStock, "#22c55e"]].map(([l, val, col]) => (
                        <div key={l} style={{ textAlign: "center", background: "#f8fafc", borderRadius: 8, padding: "10px 8px" }}>
                          <div style={{ fontSize: 20, fontWeight: 800, color: col }}>{val}</div>
                          <div style={{ fontSize: 10, color: "#94a3b8" }}>{l}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 24px", marginBottom: 16 }}>
                  {[
                    ["Alert ID",  selected.id],
                    ["Date",      selected.date],
                    ["Status",    selected.resolved ? "✓ Resolved" : "● Active"],
                  ].map(([k, val]) => (
                    <div key={k}>
                      <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700 }}>{k}</div>
                      <div style={{ fontSize: 13, color: "#0f172a", fontWeight: 500, marginTop: 2 }}>{val}</div>
                    </div>
                  ))}
                </div>
                {!selected.resolved && (
                  <Btn variant="success" size="md" style={{ width: "100%", justifyContent: "center" }} onClick={() => { resolve(selected.id); setSelected(null); }}>
                    ✓ Mark as Resolved
                  </Btn>
                )}
              </div>
            );
          })()}
        </Modal>
      )}
    </div>
  );
}
