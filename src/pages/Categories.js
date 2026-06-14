import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Table, Badge, Btn, Modal, Field, Input, Select, Card, SearchBar } from "../components/shared/UI";

export default function Categories() {
  const { state, dispatch, showToast } = useApp();
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", parent: "", slug: "", icon: "", tax: "", status: "active" });

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = state.categories.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    if (!form.name) return showToast("Name is required", "error");
    dispatch({ type: "ADD_CATEGORY", payload: { ...form, products: 0, tax: +form.tax } });
    showToast("Category added");
    setModal(null);
  };

  const getParentName = (parentId) => {
    if (!parentId) return <span style={{ color: "#94a3b8", fontSize: 11 }}>Root</span>;
    const p = state.categories.find(c => c.id === parentId);
    return p ? <span style={{ fontSize: 12 }}>{p.icon} {p.name}</span> : "—";
  };

  const columns = [
    { label: "Category", key: "name", render: c => (
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 22 }}>{c.icon}</span>
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, color: "#0f172a" }}>{c.name}</div>
          <div style={{ fontSize: 11, color: "#94a3b8" }}>/{c.slug}</div>
        </div>
      </div>
    )},
    { label: "Parent", key: "parent", render: c => getParentName(c.parent) },
    { label: "Products", key: "products", render: c => <span style={{ fontWeight: 700 }}>{c.products?.toLocaleString()}</span> },
    { label: "Tax Rate", key: "tax", render: c => <Badge type="info">{c.tax}% GST</Badge> },
    { label: "Status", key: "status", render: c => <Badge type={c.status === "active" ? "success" : "danger"}>{c.status === "active" ? "✓ Active" : "Inactive"}</Badge> },
    { label: "Actions", key: "actions", render: () => (
      <div style={{ display: "flex", gap: 4 }}>
        <Btn variant="secondary" size="sm">✏️</Btn>
        <Btn variant="danger" size="sm">🗑</Btn>
      </div>
    )},
  ];

  // Tree view: roots first
  const roots = filtered.filter(c => !c.parent);
  const children = (parentId) => filtered.filter(c => c.parent === parentId);

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>🗂️ Categories</div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>{state.categories.length} categories across {roots.length} root nodes</div>
        </div>
        <Btn variant="primary" onClick={() => { setForm({ name: "", parent: "", slug: "", icon: "📁", tax: "18", status: "active" }); setModal("add"); }}>+ Add Category</Btn>
      </div>

      {/* Tree View */}
      <Card title="Category Tree">
        <div style={{ padding: "12px 20px 20px" }}>
          {roots.map(root => (
            <div key={root.id} style={{ marginBottom: 12 }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 14px", background: "#f8fafc",
                borderRadius: 10, border: "1px solid #f1f5f9",
              }}>
                <span style={{ fontSize: 22 }}>{root.icon}</span>
                <div style={{ flex: 1 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>{root.name}</span>
                  <span style={{ fontSize: 11, color: "#94a3b8", marginLeft: 8 }}>/{root.slug}</span>
                </div>
                <Badge type="info">{root.tax}% GST</Badge>
                <Badge type="purple">{root.products} products</Badge>
                <Badge type="success">✓ Active</Badge>
              </div>
              {/* Children */}
              {children(root.id).map(child => (
                <div key={child.id} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "8px 14px 8px 38px",
                  marginTop: 4, marginLeft: 16,
                  borderLeft: "2px solid #e2e8f0",
                }}>
                  <span style={{ color: "#94a3b8", fontSize: 12 }}>↳</span>
                  <span style={{ fontSize: 18 }}>{child.icon}</span>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 600, fontSize: 13, color: "#334155" }}>{child.name}</span>
                    <span style={{ fontSize: 11, color: "#94a3b8", marginLeft: 8 }}>/{child.slug}</span>
                  </div>
                  <Badge type="gray">{child.products} products</Badge>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Card>

      {/* Flat Table */}
      <Card title="All Categories">
        <div style={{ padding: "12px 20px 0" }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search categories…" />
        </div>
        <div style={{ marginTop: 12 }}>
          <Table columns={columns} data={filtered} />
        </div>
      </Card>

      <Modal open={modal === "add"} onClose={() => setModal(null)} title="➕ Add Category" width={480}>
        <Field label="Category Name" required><Input value={form.name} onChange={e => setF("name", e.target.value)} placeholder="e.g. Smartphones" /></Field>
        <Field label="URL Slug"><Input value={form.slug} onChange={e => setF("slug", e.target.value)} placeholder="e.g. smartphones" /></Field>
        <Field label="Icon (Emoji)"><Input value={form.icon} onChange={e => setF("icon", e.target.value)} placeholder="📱" /></Field>
        <Field label="Parent Category">
          <Select value={form.parent} onChange={e => setF("parent", e.target.value)}>
            <option value="">None (Root Category)</option>
            {state.categories.filter(c => !c.parent).map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </Select>
        </Field>
        <Field label="Tax Rate (GST %)"><Input type="number" value={form.tax} onChange={e => setF("tax", e.target.value)} placeholder="18" /></Field>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
          <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleAdd}>Add Category</Btn>
        </div>
      </Modal>
    </div>
  );
}
