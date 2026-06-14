import React, { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import {
  Table, StatusBadge, Btn, Modal, Field, Input, Select,
  Card, SearchBar, Pagination, Badge
} from "../components/shared/UI";

const STATUS_FLOW = ["pending", "approved", "partial", "received", "cancelled"];
const STATUS_NEXT = { pending: "approved", approved: "partial", partial: "received" };

const fmt = n => `₹${(+n).toLocaleString("en-IN")}`;

export default function PurchaseOrders() {
  const { state, dispatch, showToast, getVendorById, getProductById } = useApp();

  const [search,       setSearch]       = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterVendor, setFilterVendor] = useState("");
  const [page,         setPage]         = useState(1);
  const [modal,        setModal]        = useState(null);  // "add" | "view"
  const [selected,     setSelected]     = useState(null);
  const PER = 8;

  // ── New PO form ─────────────────────────────────────────────
  const emptyLine = () => ({ productId: "", qty: "", unitPrice: "" });
  const [form, setForm] = useState({
    vendorId: "", warehouse: "", expectedDate: "", notes: "",
    items: [emptyLine()],
  });
  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const addLine    = () => setForm(p => ({ ...p, items: [...p.items, emptyLine()] }));
  const removeLine = (i) => setForm(p => ({ ...p, items: p.items.filter((_, idx) => idx !== i) }));
  const setLine    = (i, k, v) => setForm(p => {
    const items = [...p.items];
    items[i] = { ...items[i], [k]: v };
    return { ...p, items };
  });

  const poTotal = form.items.reduce((s, line) => s + ((+line.qty || 0) * (+line.unitPrice || 0)), 0);

  // ── Filtered ────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return state.purchaseOrders.filter(po => {
      const q = search.toLowerCase();
      const v = getVendorById(po.vendorId);
      const matchQ = !q || po.id.toLowerCase().includes(q) || v?.name.toLowerCase().includes(q);
      const matchS = !filterStatus || po.status === filterStatus;
      const matchV = !filterVendor || po.vendorId === filterVendor;
      return matchQ && matchS && matchV;
    }).sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));
  }, [state.purchaseOrders, search, filterStatus, filterVendor, getVendorById]);

  const paginated = filtered.slice((page - 1) * PER, page * PER);

  // ── Save PO ──────────────────────────────────────────────────
  const handleSave = () => {
    if (!form.vendorId || !form.warehouse || !form.expectedDate) {
      return showToast("Vendor, Warehouse & Expected Date are required", "error");
    }
    if (form.items.some(l => !l.productId || !l.qty || !l.unitPrice)) {
      return showToast("Fill all line items completely", "error");
    }
    const total = form.items.reduce((s, l) => s + (+l.qty * +l.unitPrice), 0);
    const po = {
      id: `PO-${new Date().getFullYear()}-${String(state.purchaseOrders.length + 1).padStart(3, "0")}`,
      vendorId: form.vendorId,
      warehouse: form.warehouse,
      expectedDate: form.expectedDate,
      createdDate: new Date().toISOString().split("T")[0],
      receivedDate: null,
      status: "pending",
      items: form.items.map(l => ({ productId: l.productId, qty: +l.qty, unitPrice: +l.unitPrice })),
      total,
    };
    dispatch({ type: "ADD_PURCHASE_ORDER", payload: po });
    showToast(`Purchase Order ${po.id} created`);
    setModal(null);
    setForm({ vendorId: "", warehouse: "", expectedDate: "", notes: "", items: [emptyLine()] });
  };

  // ── Advance PO status ────────────────────────────────────────
  const advanceStatus = (po) => {
    const next = STATUS_NEXT[po.status];
    if (!next) return;
    dispatch({ type: "UPDATE_PO_STATUS", payload: { id: po.id, status: next } });
    if (next === "received") {
      po.items.forEach(line => {
        dispatch({ type: "UPDATE_STOCK", payload: { productId: line.productId, delta: +line.qty } });
        dispatch({
          type: "ADD_MOVEMENT",
          payload: {
            productId: line.productId, vendorId: po.vendorId,
            type: "inbound", qty: line.qty,
            reason: `PO Received: ${po.id}`,
            warehouse: po.warehouse, user: "Admin",
            ref: po.id,
            balanceAfter: (getProductById(line.productId)?.stock || 0) + line.qty,
            date: new Date().toISOString().split("T")[0],
          }
        });
      });
      showToast(`${po.id} marked as Received — stock updated automatically ✓`);
    } else {
      showToast(`Status updated to ${next}`);
    }
  };

  const cancelPO = (po) => {
    dispatch({ type: "UPDATE_PO_STATUS", payload: { id: po.id, status: "cancelled" } });
    showToast(`PO ${po.id} cancelled`, "error");
  };

  // ── Summary ──────────────────────────────────────────────────
  const totalValue    = state.purchaseOrders.reduce((s, po) => s + po.total, 0);
  const pendingValue  = state.purchaseOrders.filter(p => ["pending", "approved"].includes(p.status)).reduce((s, po) => s + po.total, 0);
  const receivedCount = state.purchaseOrders.filter(p => p.status === "received").length;

  const statusBadge = (status) => {
    const map = {
      pending:   { type: "warning", label: "◷ Pending" },
      approved:  { type: "info",    label: "✓ Approved" },
      partial:   { type: "purple",  label: "◑ Partial" },
      received:  { type: "success", label: "✓ Received" },
      cancelled: { type: "danger",  label: "✕ Cancelled" },
    };
    const m = map[status] || { type: "gray", label: status };
    return <Badge type={m.type}>{m.label}</Badge>;
  };

  const columns = [
    {
      label: "PO Number", key: "id",
      render: po => (
        <span style={{ fontFamily: "monospace", fontSize: 12, color: "#6366f1", fontWeight: 700 }}>
          {po.id}
        </span>
      )
    },
    {
      label: "Vendor", key: "vendor",
      render: po => {
        const v = getVendorById(po.vendorId);
        return v ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 18 }}>{v.logo}</span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 12, color: "#0f172a" }}>{v.name}</div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{v.city}</div>
            </div>
          </div>
        ) : po.vendorId;
      }
    },
    {
      label: "Items", key: "items",
      render: po => (
        <div>
          <div style={{ fontWeight: 700, fontSize: 13 }}>{po.items.length} SKU{po.items.length > 1 ? "s" : ""}</div>
          <div style={{ fontSize: 11, color: "#94a3b8" }}>
            {po.items.slice(0, 2).map(l => getProductById(l.productId)?.name?.substring(0, 18)).filter(Boolean).join(", ")}
            {po.items.length > 2 ? ` +${po.items.length - 2} more` : ""}
          </div>
        </div>
      )
    },
    {
      label: "Total Value", key: "total",
      render: po => <span style={{ fontWeight: 700, color: "#22c55e" }}>{fmt(po.total)}</span>
    },
    { label: "Status", key: "status", render: po => statusBadge(po.status) },
    {
      label: "Warehouse", key: "warehouse",
      render: po => <span style={{ fontSize: 11, color: "#64748b" }}>{po.warehouse}</span>
    },
    { label: "Created",  key: "createdDate",  render: po => <span style={{ fontSize: 11, color: "#94a3b8" }}>{po.createdDate}</span> },
    { label: "Expected", key: "expectedDate", render: po => {
      const overdue = !po.receivedDate && po.status !== "cancelled" && new Date(po.expectedDate) < new Date();
      return <span style={{ fontSize: 11, color: overdue ? "#ef4444" : "#94a3b8", fontWeight: overdue ? 700 : 400 }}>
        {overdue ? "⚠ " : ""}{po.expectedDate}
      </span>;
    }},
    {
      label: "Actions", key: "actions",
      render: po => (
        <div style={{ display: "flex", gap: 4 }}>
          <Btn variant="ghost" size="sm" onClick={() => { setSelected(po); setModal("view"); }}>👁</Btn>
          {STATUS_NEXT[po.status] && (
            <Btn variant="success" size="sm" onClick={() => advanceStatus(po)}>
              → {STATUS_NEXT[po.status]}
            </Btn>
          )}
          {["pending", "approved"].includes(po.status) && (
            <Btn variant="danger" size="sm" onClick={() => cancelPO(po)}>✕</Btn>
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
          <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>🛍️ Purchase Orders</div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>{state.purchaseOrders.length} total POs</div>
        </div>
        <Btn variant="primary" size="md" onClick={() => setModal("add")}>+ Create PO</Btn>
      </div>

      {/* Summary */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { label: "Total PO Value",    value: fmt(totalValue),    icon: "💰", color: "#6366f1", bg: "#f5f3ff" },
          { label: "Pending Value",     value: fmt(pendingValue),  icon: "⏳", color: "#f59e0b", bg: "#fffbeb" },
          { label: "Received POs",      value: receivedCount,      icon: "✅", color: "#22c55e", bg: "#f0fdf4" },
          { label: "Active POs",        value: state.purchaseOrders.filter(p => !["received","cancelled"].includes(p.status)).length, icon: "📋", color: "#3b82f6", bg: "#eff6ff" },
          { label: "Overdue POs",       value: state.purchaseOrders.filter(p => !p.receivedDate && p.status !== "cancelled" && new Date(p.expectedDate) < new Date()).length, icon: "⚠️", color: "#ef4444", bg: "#fef2f2" },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, background: s.bg, borderRadius: 12, padding: "14px 18px", border: `1px solid ${s.color}22` }}>
            <div style={{ fontSize: 20 }}>{s.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color, marginTop: 6 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <div style={{ padding: "14px 20px", display: "flex", gap: 10, flexWrap: "wrap" }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search PO number, vendor…" />
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none" }}>
            <option value="">All Statuses</option>
            {STATUS_FLOW.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <select value={filterVendor} onChange={e => setFilterVendor(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none" }}>
            <option value="">All Vendors</option>
            {state.vendors.map(v => <option key={v.id} value={v.id}>{v.logo} {v.name}</option>)}
          </select>
          {(search || filterStatus || filterVendor) && (
            <Btn variant="ghost" size="sm" onClick={() => { setSearch(""); setFilterStatus(""); setFilterVendor(""); }}>✕ Clear</Btn>
          )}
        </div>
      </Card>

      {/* PO Status Pipeline visual */}
      <Card title="PO Pipeline">
        <div style={{ padding: "14px 20px", display: "flex", gap: 0 }}>
          {STATUS_FLOW.filter(s => s !== "cancelled").map((s, i, arr) => {
            const count = state.purchaseOrders.filter(po => po.status === s).length;
            const colors = { pending: "#f59e0b", approved: "#3b82f6", partial: "#8b5cf6", received: "#22c55e" };
            return (
              <React.Fragment key={s}>
                <div style={{ flex: 1, textAlign: "center", padding: "10px 8px" }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: "50%",
                    background: count > 0 ? colors[s] : "#e2e8f0",
                    color: count > 0 ? "#fff" : "#94a3b8",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 18, fontWeight: 800,
                    margin: "0 auto 6px",
                  }}>{count}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: colors[s] || "#94a3b8", textTransform: "capitalize" }}>{s}</div>
                </div>
                {i < arr.length - 1 && (
                  <div style={{ display: "flex", alignItems: "center", color: "#cbd5e1", fontSize: 20, paddingBottom: 16 }}>→</div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table columns={columns} data={paginated} emptyMessage="No purchase orders found" />
        <Pagination total={filtered.length} page={page} perPage={PER} onChange={setPage} />
      </Card>

      {/* Create PO Modal */}
      <Modal open={modal === "add"} onClose={() => setModal(null)} title="➕ Create Purchase Order" width={680}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Field label="Vendor" required>
            <Select value={form.vendorId} onChange={e => setF("vendorId", e.target.value)}>
              <option value="">Select vendor…</option>
              {state.vendors.map(v => <option key={v.id} value={v.id}>{v.logo} {v.name}</option>)}
            </Select>
          </Field>
          <Field label="Destination Warehouse" required>
            <Select value={form.warehouse} onChange={e => setF("warehouse", e.target.value)}>
              <option value="">Select warehouse…</option>
              {state.warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </Select>
          </Field>
          <Field label="Expected Delivery Date" required>
            <Input type="date" value={form.expectedDate} onChange={e => setF("expectedDate", e.target.value)} />
          </Field>
          <Field label="Notes">
            <Input value={form.notes} onChange={e => setF("notes", e.target.value)} placeholder="Optional notes" />
          </Field>
        </div>

        {/* Line items */}
        <div style={{ marginTop: 8, marginBottom: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8 }}>ORDER ITEMS</div>
          <div style={{ background: "#f8fafc", borderRadius: 10, overflow: "hidden", border: "1px solid #f1f5f9" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 90px 110px 40px", gap: 0, padding: "8px 12px", background: "#f1f5f9" }}>
              {["Product", "Qty", "Unit Price (₹)", ""].map(h => (
                <div key={h} style={{ fontSize: 11, fontWeight: 700, color: "#64748b" }}>{h}</div>
              ))}
            </div>
            {form.items.map((line, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 90px 110px 40px", gap: 8, padding: "8px 12px", borderTop: i > 0 ? "1px solid #f1f5f9" : "none", alignItems: "center" }}>
                <Select value={line.productId} onChange={e => setLine(i, "productId", e.target.value)}
                  style={{ fontSize: 12, padding: "6px 8px" }}>
                  <option value="">Select product…</option>
                  {state.products
                    .filter(p => !form.vendorId || p.vendorId === form.vendorId)
                    .map(p => <option key={p.id} value={p.id}>{p.images[0]} {p.name.substring(0, 28)}</option>)}
                </Select>
                <Input type="number" value={line.qty} onChange={e => setLine(i, "qty", e.target.value)} placeholder="0" style={{ padding: "6px 8px", fontSize: 12 }} />
                <Input type="number" value={line.unitPrice} onChange={e => setLine(i, "unitPrice", e.target.value)} placeholder="0" style={{ padding: "6px 8px", fontSize: 12 }} />
                <Btn variant="danger" size="sm" onClick={() => removeLine(i)} style={{ padding: "5px 8px" }}>✕</Btn>
              </div>
            ))}
            <div style={{ padding: "8px 12px", borderTop: "1px solid #f1f5f9" }}>
              <Btn variant="ghost" size="sm" onClick={addLine}>+ Add Line Item</Btn>
            </div>
          </div>
        </div>

        {/* Total */}
        <div style={{ background: "#f0f9ff", borderRadius: 10, padding: "12px 16px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 600, color: "#374151" }}>Total PO Value</span>
          <span style={{ fontWeight: 800, fontSize: 18, color: "#6366f1" }}>{fmt(poTotal)}</span>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave}>Create Purchase Order</Btn>
        </div>
      </Modal>

      {/* View PO Modal */}
      {selected && modal === "view" && (
        <Modal open onClose={() => setModal(null)} title={`📋 ${selected.id}`} width={600}>
          <div style={{ display: "flex", gap: 12, marginBottom: 18 }}>
            {statusBadge(selected.status)}
            <span style={{ fontSize: 13, color: "#94a3b8" }}>Created: {selected.createdDate}</span>
            <span style={{ fontSize: 13, color: "#94a3b8" }}>Expected: {selected.expectedDate}</span>
          </div>

          {(() => {
            const v = getVendorById(selected.vendorId);
            return v ? (
              <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#f8fafc", borderRadius: 10, padding: "12px 16px", marginBottom: 16 }}>
                <span style={{ fontSize: 32 }}>{v.logo}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{v.name}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>{v.contact} · {v.city}</div>
                </div>
              </div>
            ) : null;
          })()}

          {/* Line items */}
          <div style={{ border: "1px solid #f1f5f9", borderRadius: 10, overflow: "hidden", marginBottom: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 70px 120px 120px", gap: 0, padding: "8px 14px", background: "#f8fafc", fontSize: 11, fontWeight: 700, color: "#64748b" }}>
              {["Product", "Qty", "Unit Price", "Subtotal"].map(h => <div key={h}>{h}</div>)}
            </div>
            {selected.items.map((line, i) => {
              const p = getProductById(line.productId);
              return (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 70px 120px 120px", gap: 0, padding: "10px 14px", borderTop: "1px solid #f1f5f9", alignItems: "center", fontSize: 13 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span>{p?.images[0]}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 12 }}>{p?.name?.substring(0, 28) || line.productId}</div>
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>{p?.sku}</div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 700 }}>{line.qty}</div>
                  <div>{fmt(line.unitPrice)}</div>
                  <div style={{ fontWeight: 700, color: "#22c55e" }}>{fmt(line.qty * line.unitPrice)}</div>
                </div>
              );
            })}
            <div style={{ padding: "12px 14px", borderTop: "2px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>Total</span>
              <span style={{ fontWeight: 800, fontSize: 18, color: "#6366f1" }}>{fmt(selected.total)}</span>
            </div>
          </div>

          {/* Advance status */}
          {STATUS_NEXT[selected.status] && (
            <Btn variant="success" size="md" style={{ width: "100%", justifyContent: "center" }} onClick={() => { advanceStatus(selected); setModal(null); }}>
              ✓ Advance to: {STATUS_NEXT[selected.status]}
            </Btn>
          )}
        </Modal>
      )}
    </div>
  );
}
