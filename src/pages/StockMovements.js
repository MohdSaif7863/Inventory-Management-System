import React, { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import {
  Table, StatusBadge, Btn, Modal, Field, Input, Select,
  Card, SearchBar, Pagination, Badge
} from "../components/shared/UI";

export default function StockMovements() {
  const { visibleMovements, state, dispatch, showToast, getVendorById, getProductById, getWarehouseById } = useApp();

  const [search, setSearch]           = useState("");
  const [filterType, setFilterType]   = useState("");
  const [filterVendor, setFilterVendor] = useState("");
  const [filterWH, setFilterWH]       = useState("");
  const [page, setPage]               = useState(1);
  const [modal, setModal]             = useState(false);
  const [viewItem, setViewItem]       = useState(null);
  const PER = 10;

  // ── Form state ───────────────────────────────────────────────
  const EMPTY = { productId: "", vendorId: "", type: "inbound", qty: "", reason: "", warehouse: "", ref: "", user: "Admin" };
  const [form, setForm] = useState(EMPTY);
  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // ── Filtered data ────────────────────────────────────────────
  const filtered = useMemo(() => {
    return visibleMovements.filter(m => {
      const prod = getProductById(m.productId);
      const q = search.toLowerCase();
      const matchQ  = !q || m.id.toLowerCase().includes(q) || m.ref?.toLowerCase().includes(q)
                        || prod?.name.toLowerCase().includes(q) || prod?.sku.toLowerCase().includes(q);
      const matchT  = !filterType   || m.type === filterType;
      const matchV  = !filterVendor || m.vendorId === filterVendor;
      const matchW  = !filterWH     || m.warehouse === filterWH;
      return matchQ && matchT && matchV && matchW;
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [visibleMovements, search, filterType, filterVendor, filterWH, getProductById]);

  const paginated = filtered.slice((page - 1) * PER, page * PER);

  // ── Summary tiles ────────────────────────────────────────────
  const inboundTotal  = filtered.filter(m => m.type === "inbound").reduce((s, m) => s + Math.abs(m.qty), 0);
  const outboundTotal = filtered.filter(m => m.type === "outbound").reduce((s, m) => s + Math.abs(m.qty), 0);
  const adjTotal      = filtered.filter(m => m.type === "adjustment").length;
  const transferTotal = filtered.filter(m => m.type === "transfer").length;

  // ── Save movement ────────────────────────────────────────────
  const handleSave = () => {
    if (!form.productId || !form.vendorId || !form.qty || !form.warehouse) {
      return showToast("Product, Vendor, Qty & Warehouse are required", "error");
    }
    const delta = form.type === "outbound" ? -Math.abs(+form.qty) : +form.qty;
    const prod  = getProductById(form.productId);
    dispatch({
      type: "ADD_MOVEMENT",
      payload: {
        ...form,
        qty: +form.qty,
        balanceAfter: (prod?.stock || 0) + delta,
        date: new Date().toISOString().split("T")[0],
      }
    });
    if (prod) {
      dispatch({ type: "UPDATE_STOCK", payload: { productId: form.productId, delta } });
    }
    showToast(`Movement recorded — ${form.type} of ${form.qty} units`);
    setModal(false);
    setForm(EMPTY);
  };

  // ── Type badge colours ────────────────────────────────────────
  const typeBadge = (type) => {
    const map = {
      inbound:    { emoji: "↓", label: "Inbound",    type: "success" },
      outbound:   { emoji: "↑", label: "Outbound",   type: "danger"  },
      adjustment: { emoji: "⊕", label: "Adjustment", type: "purple"  },
      transfer:   { emoji: "⇄", label: "Transfer",   type: "info"    },
    };
    const m = map[type] || { emoji: "?", label: type, type: "gray" };
    return <Badge type={m.type}>{m.emoji} {m.label}</Badge>;
  };

  // ── Table columns ────────────────────────────────────────────
  const columns = [
    {
      label: "Movement ID", key: "id",
      render: m => (
        <span style={{ fontFamily: "monospace", fontSize: 12, color: "#6366f1", fontWeight: 600 }}>
          {m.id}
        </span>
      )
    },
    {
      label: "Product", key: "product",
      render: m => {
        const p = getProductById(m.productId);
        return p ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 20 }}>{p.images[0]}</span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 12, color: "#0f172a" }}>{p.name.substring(0, 28)}{p.name.length > 28 ? "…" : ""}</div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{p.sku}</div>
            </div>
          </div>
        ) : <span style={{ color: "#94a3b8" }}>{m.productId}</span>;
      }
    },
    {
      label: "Vendor", key: "vendor",
      render: m => {
        const v = getVendorById(m.vendorId);
        return v ? <span style={{ fontSize: 12 }}>{v.logo} {v.name}</span> : "—";
      }
    },
    { label: "Type", key: "type", render: m => typeBadge(m.type) },
    {
      label: "Qty", key: "qty",
      render: m => (
        <span style={{
          fontWeight: 800, fontSize: 15,
          color: m.type === "outbound" ? "#ef4444" : m.type === "inbound" ? "#22c55e" : "#6366f1"
        }}>
          {m.type === "outbound" ? "−" : "+"}{Math.abs(m.qty)}
        </span>
      )
    },
    {
      label: "Balance After", key: "balanceAfter",
      render: m => <span style={{ fontWeight: 600, color: "#374151" }}>{m.balanceAfter ?? "—"}</span>
    },
    {
      label: "Warehouse", key: "warehouse",
      render: m => {
        const wh = getWarehouseById(m.warehouse);
        return <span style={{ fontSize: 11, color: "#64748b" }}>{wh ? wh.name.split(" ").slice(0, 2).join(" ") : m.warehouse}</span>;
      }
    },
    { label: "Ref", key: "ref", render: m => <span style={{ fontFamily: "monospace", fontSize: 11, color: "#8b5cf6" }}>{m.ref || "—"}</span> },
    { label: "Date", key: "date", render: m => <span style={{ fontSize: 12, color: "#64748b" }}>{m.date}</span> },
    { label: "By", key: "user", render: m => <span style={{ fontSize: 11, background: "#f1f5f9", padding: "2px 8px", borderRadius: 20, color: "#475569" }}>{m.user}</span> },
    {
      label: "", key: "actions",
      render: m => (
        <Btn variant="ghost" size="sm" onClick={() => { setViewItem(m); }}>👁</Btn>
      )
    },
  ];

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>🔄 Stock Movements</div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>{filtered.length} movement records</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="secondary" size="md">⬇ Export CSV</Btn>
          <Btn variant="primary" size="md" onClick={() => { setForm(EMPTY); setModal(true); }}>+ Record Movement</Btn>
        </div>
      </div>

      {/* Summary tiles */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { label: "Total Inbound Units",  value: inboundTotal.toLocaleString(),  color: "#22c55e", bg: "#f0fdf4", icon: "↓" },
          { label: "Total Outbound Units", value: outboundTotal.toLocaleString(), color: "#ef4444", bg: "#fef2f2", icon: "↑" },
          { label: "Adjustments",          value: adjTotal,                        color: "#8b5cf6", bg: "#f5f3ff", icon: "⊕" },
          { label: "Transfers",             value: transferTotal,                   color: "#3b82f6", bg: "#eff6ff", icon: "⇄" },
          { label: "Total Records",         value: visibleMovements.length,        color: "#0f172a", bg: "#f8fafc", icon: "📋" },
        ].map(s => (
          <div key={s.label} style={{
            flex: 1, background: s.bg, border: `1px solid ${s.color}22`,
            borderRadius: 12, padding: "14px 18px",
          }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <div style={{ padding: "14px 20px", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search ID, product, SKU, ref…" />

          <select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }}
            style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151" }}>
            <option value="">All Types</option>
            <option value="inbound">↓ Inbound</option>
            <option value="outbound">↑ Outbound</option>
            <option value="adjustment">⊕ Adjustment</option>
            <option value="transfer">⇄ Transfer</option>
          </select>

          <select value={filterVendor} onChange={e => { setFilterVendor(e.target.value); setPage(1); }}
            style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151" }}>
            <option value="">All Vendors</option>
            {state.vendors.map(v => <option key={v.id} value={v.id}>{v.logo} {v.name}</option>)}
          </select>

          <select value={filterWH} onChange={e => { setFilterWH(e.target.value); setPage(1); }}
            style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151" }}>
            <option value="">All Warehouses</option>
            {state.warehouses.map(w => <option key={w.id} value={w.id}>{w.name.split(" ").slice(0, 2).join(" ")}</option>)}
          </select>

          {(search || filterType || filterVendor || filterWH) && (
            <Btn variant="ghost" size="sm" onClick={() => { setSearch(""); setFilterType(""); setFilterVendor(""); setFilterWH(""); setPage(1); }}>
              ✕ Clear
            </Btn>
          )}
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table columns={columns} data={paginated} emptyMessage="No movement records match your filters" />
        <Pagination total={filtered.length} page={page} perPage={PER} onChange={setPage} />
      </Card>

      {/* Record Movement Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="➕ Record Stock Movement" width={560}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Field label="Movement Type" required>
            <Select value={form.type} onChange={e => setF("type", e.target.value)}>
              <option value="inbound">↓ Inbound (stock in)</option>
              <option value="outbound">↑ Outbound (stock out)</option>
              <option value="adjustment">⊕ Manual Adjustment</option>
              <option value="transfer">⇄ Warehouse Transfer</option>
            </Select>
          </Field>
          <Field label="Vendor" required>
            <Select value={form.vendorId} onChange={e => setF("vendorId", e.target.value)}>
              <option value="">Select vendor…</option>
              {state.vendors.map(v => <option key={v.id} value={v.id}>{v.logo} {v.name}</option>)}
            </Select>
          </Field>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Product" required>
              <Select value={form.productId} onChange={e => setF("productId", e.target.value)}>
                <option value="">Select product…</option>
                {state.products
                  .filter(p => !form.vendorId || p.vendorId === form.vendorId)
                  .map(p => (
                    <option key={p.id} value={p.id}>
                      {p.images[0]} {p.name} — Stock: {p.stock} {p.unit}
                    </option>
                  ))}
              </Select>
            </Field>
          </div>
          <Field label="Quantity" required>
            <Input type="number" value={form.qty} onChange={e => setF("qty", e.target.value)} placeholder="0" min="1" />
          </Field>
          <Field label="Warehouse" required>
            <Select value={form.warehouse} onChange={e => setF("warehouse", e.target.value)}>
              <option value="">Select warehouse…</option>
              {state.warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </Select>
          </Field>
          <Field label="Reference No.">
            <Input value={form.ref} onChange={e => setF("ref", e.target.value)} placeholder="PO-2024-XXX / SO-XXXX" />
          </Field>
          <Field label="Performed By">
            <Select value={form.user} onChange={e => setF("user", e.target.value)}>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="System">System (Auto)</option>
            </Select>
          </Field>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Reason / Notes">
              <Input value={form.reason} onChange={e => setF("reason", e.target.value)} placeholder="Purchase order received, damage, returns…" />
            </Field>
          </div>
        </div>

        {/* Live preview */}
        {form.productId && form.qty && (
          <div style={{
            background: form.type === "outbound" ? "#fef2f2" : "#f0fdf4",
            border: `1px solid ${form.type === "outbound" ? "#fecaca" : "#bbf7d0"}`,
            borderRadius: 10, padding: "12px 16px", marginBottom: 14
          }}>
            {(() => {
              const p = getProductById(form.productId);
              const delta = form.type === "outbound" ? -Math.abs(+form.qty) : +Math.abs(+form.qty);
              const after = (p?.stock || 0) + delta;
              return (
                <div style={{ fontSize: 13, color: form.type === "outbound" ? "#dc2626" : "#16a34a", fontWeight: 600 }}>
                  {p?.images[0]} {p?.name} · Current: {p?.stock} → After: <strong>{after}</strong> {p?.unit}
                  {after < 0 && <span style={{ color: "#ef4444", marginLeft: 8 }}>⚠ Stock will go negative!</span>}
                </div>
              );
            })()}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave}>Record Movement</Btn>
        </div>
      </Modal>

      {/* View Detail Modal */}
      {viewItem && (
        <Modal open={!!viewItem} onClose={() => setViewItem(null)} title="📋 Movement Detail" width={460}>
          {(() => {
            const p = getProductById(viewItem.productId);
            const v = getVendorById(viewItem.vendorId);
            const wh = getWarehouseById(viewItem.warehouse);
            return (
              <div>
                <div style={{ background: "#f8fafc", borderRadius: 10, padding: "16px", marginBottom: 18, textAlign: "center" }}>
                  <div style={{ fontSize: 36 }}>{p?.images[0] || "📦"}</div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: "#0f172a", marginTop: 8 }}>{p?.name || viewItem.productId}</div>
                  <div style={{ marginTop: 8 }}>{typeBadge(viewItem.type)}</div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 24px" }}>
                  {[
                    ["Movement ID", viewItem.id],
                    ["Reference",   viewItem.ref || "—"],
                    ["Vendor",      v ? `${v.logo} ${v.name}` : "—"],
                    ["Warehouse",   wh?.name || viewItem.warehouse],
                    ["Quantity",    `${viewItem.type === "outbound" ? "−" : "+"}${Math.abs(viewItem.qty)} units`],
                    ["Balance After", `${viewItem.balanceAfter ?? "—"} units`],
                    ["Date",        viewItem.date],
                    ["Performed By", viewItem.user],
                  ].map(([k, val]) => (
                    <div key={k}>
                      <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{k}</div>
                      <div style={{ fontSize: 13, color: "#0f172a", fontWeight: 500, marginTop: 2 }}>{val}</div>
                    </div>
                  ))}
                </div>
                {viewItem.reason && (
                  <div style={{ marginTop: 16, background: "#f8fafc", borderRadius: 8, padding: "10px 14px" }}>
                    <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700, marginBottom: 4 }}>REASON / NOTES</div>
                    <div style={{ fontSize: 13, color: "#374151" }}>{viewItem.reason}</div>
                  </div>
                )}
              </div>
            );
          })()}
        </Modal>
      )}
    </div>
  );
}
