import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Table, StatusBadge, Btn, Modal, Field, Input, Select, Card, SearchBar, Badge } from "../components/shared/UI";

const EMPTY = { name: "", code: "", logo: "🏪", category: "", contact: "", phone: "", city: "", commission: "", status: "pending" };

export default function Vendors() {
  const { state, dispatch, showToast } = useApp();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [selected, setSelected] = useState(null);

  const filtered = state.vendors.filter(v => {
    const q = search.toLowerCase();
    return (!q || v.name.toLowerCase().includes(q) || v.code?.toLowerCase().includes(q) || v.city?.toLowerCase().includes(q))
      && (!filterStatus || v.status === filterStatus);
  });

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = () => {
    if (!form.name || !form.contact) return showToast("Name and contact email are required", "error");
    if (modal === "add") {
      dispatch({ type: "ADD_VENDOR", payload: { ...form, commission: +form.commission, rating: 0, products: 0, revenue: 0 } });
      showToast("Vendor registered successfully");
    } else {
      dispatch({ type: "UPDATE_VENDOR", payload: { ...selected, ...form, commission: +form.commission } });
      showToast("Vendor updated");
    }
    setModal(null);
  };

  const toggleStatus = (vendor) => {
    const newStatus = vendor.status === "active" ? "suspended" : "active";
    dispatch({ type: "UPDATE_VENDOR", payload: { ...vendor, status: newStatus } });
    showToast(`Vendor ${newStatus === "active" ? "activated" : "suspended"}`);
  };

  const fmt = n => n >= 10000000 ? `₹${(n / 10000000).toFixed(1)}Cr` : n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${n.toLocaleString("en-IN")}`;

  const columns = [
    { label: "Vendor", key: "name", render: v => (
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "#f0f9ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{v.logo}</div>
        <div>
          <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 13 }}>{v.name}</div>
          <div style={{ fontSize: 11, color: "#94a3b8" }}>Code: {v.code} · {v.city}</div>
        </div>
      </div>
    )},
    { label: "Category", key: "category", render: v => <span style={{ fontSize: 12 }}>{v.category}</span> },
    { label: "Contact", key: "contact", render: v => (
      <div>
        <div style={{ fontSize: 12, color: "#0f172a" }}>{v.contact}</div>
        <div style={{ fontSize: 11, color: "#94a3b8" }}>{v.phone}</div>
      </div>
    )},
    { label: "Rating", key: "rating", render: v => (
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span style={{ color: "#f59e0b" }}>⭐</span>
        <span style={{ fontWeight: 700, fontSize: 13 }}>{v.rating}</span>
      </div>
    )},
    { label: "Products", key: "products", render: v => <span style={{ fontWeight: 600 }}>{v.products?.toLocaleString()}</span> },
    { label: "Revenue", key: "revenue", render: v => <span style={{ fontWeight: 700, color: "#22c55e" }}>{fmt(v.revenue)}</span> },
    { label: "Commission", key: "commission", render: v => <Badge type="purple">{v.commission}%</Badge> },
    { label: "Status", key: "status", render: v => <StatusBadge status={v.status} /> },
    { label: "Joined", key: "joinDate", render: v => <span style={{ fontSize: 11, color: "#94a3b8" }}>{v.joinDate}</span> },
    { label: "Actions", key: "actions", render: v => (
      <div style={{ display: "flex", gap: 4 }}>
        <Btn variant="secondary" size="sm" onClick={() => { setSelected(v); setForm({ ...v }); setModal("edit"); }}>✏️</Btn>
        <Btn variant={v.status === "active" ? "danger" : "success"} size="sm" onClick={() => toggleStatus(v)}>
          {v.status === "active" ? "⊘" : "✓"}
        </Btn>
      </div>
    )},
  ];

  // Summary cards
  const active = state.vendors.filter(v => v.status === "active").length;
  const totalRevenue = state.vendors.reduce((s, v) => s + (v.revenue || 0), 0);

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>🏪 Vendors</div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>{filtered.length} registered vendors</div>
        </div>
        <Btn variant="primary" onClick={() => { setForm(EMPTY); setModal("add"); }}>+ Register Vendor</Btn>
      </div>

      {/* Summary */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { label: "Active Vendors", value: active, color: "#22c55e", icon: "✅" },
          { label: "Total Revenue", value: fmt(totalRevenue), color: "#6366f1", icon: "💰" },
          { label: "Avg Commission", value: `${(state.vendors.reduce((s, v) => s + (v.commission || 0), 0) / state.vendors.length).toFixed(1)}%`, color: "#8b5cf6", icon: "📊" },
          { label: "Suspended", value: state.vendors.filter(v => v.status === "suspended").length, color: "#ef4444", icon: "⊘" },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, background: "#fff", borderRadius: 12, padding: "14px 18px", border: "1px solid #f1f5f9", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: 20 }}>{s.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color, marginTop: 6 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <Card>
        <div style={{ padding: "14px 20px", display: "flex", gap: 10, flexWrap: "wrap" }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search vendors…" />
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none" }}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <Table columns={columns} data={filtered} />
      </Card>

      {/* Add/Edit Modal */}
      <Modal open={modal === "add" || modal === "edit"} onClose={() => setModal(null)} title={modal === "add" ? "➕ Register Vendor" : "✏️ Edit Vendor"} width={640}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Field label="Vendor Name" required><Input value={form.name} onChange={e => setF("name", e.target.value)} placeholder="Company Name" /></Field>
          <Field label="Vendor Code"><Input value={form.code} onChange={e => setF("code", e.target.value)} placeholder="e.g. TSG" /></Field>
          <Field label="Category">
            <Select value={form.category} onChange={e => setF("category", e.target.value)}>
              <option value="">Select…</option>
              {["Electronics", "Apparel", "Grocery", "Home & Living", "Sports", "Books", "Beauty", "Automotive"].map(c => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Logo Emoji"><Input value={form.logo} onChange={e => setF("logo", e.target.value)} placeholder="🏪" /></Field>
          <Field label="Contact Email" required><Input value={form.contact} onChange={e => setF("contact", e.target.value)} placeholder="contact@vendor.com" /></Field>
          <Field label="Phone"><Input value={form.phone} onChange={e => setF("phone", e.target.value)} placeholder="+91-XXXXXXXXXX" /></Field>
          <Field label="City"><Input value={form.city} onChange={e => setF("city", e.target.value)} placeholder="Mumbai" /></Field>
          <Field label="Commission (%)"><Input type="number" value={form.commission} onChange={e => setF("commission", e.target.value)} placeholder="12" /></Field>
          <Field label="Status">
            <Select value={form.status} onChange={e => setF("status", e.target.value)}>
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </Select>
          </Field>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
          <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave}>{modal === "add" ? "Register Vendor" : "Save Changes"}</Btn>
        </div>
      </Modal>
    </div>
  );
}
