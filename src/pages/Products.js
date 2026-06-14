import React, { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { Table, StatusBadge, Btn, Modal, Field, Input, Select, Card, SearchBar, Pagination } from "../components/shared/UI";

const EMPTY_FORM = { name: "", sku: "", vendorId: "", category: "", price: "", costPrice: "", stock: "", minStock: "", maxStock: "", unit: "pcs", weight: "", status: "active", warehouse: "", barcode: "", tags: "" };

export default function Products() {
  const { visibleProducts, state, dispatch, showToast, getVendorById, getCategoryById, getWarehouseById } = useApp();
  const [search, setSearch] = useState("");
  const [filterVendor, setFilterVendor] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [modal, setModal] = useState(null); // "add" | "edit" | "view" | "stock"
  const [form, setForm] = useState(EMPTY_FORM);
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 8;

  const filtered = useMemo(() => {
    return visibleProducts.filter(p => {
      const q = search.toLowerCase();
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.barcode?.includes(q);
      const matchV = !filterVendor || p.vendorId === filterVendor;
      const matchS = !filterStatus || p.status === filterStatus;
      const matchC = !filterCat || p.category === filterCat;
      return matchQ && matchV && matchS && matchC;
    });
  }, [visibleProducts, search, filterVendor, filterStatus, filterCat]);

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const openAdd = () => { setForm(EMPTY_FORM); setModal("add"); };
  const openEdit = (p) => { setSelected(p); setForm({ ...p, tags: p.tags?.join(", ") || "" }); setModal("edit"); };
  const openView = (p) => { setSelected(p); setModal("view"); };
  const openStock = (p) => { setSelected(p); setModal("stock"); };

  const handleSave = () => {
    if (!form.name || !form.sku || !form.vendorId) return showToast("Name, SKU and Vendor are required", "error");
    const payload = { ...form, price: +form.price, costPrice: +form.costPrice, stock: +form.stock, minStock: +form.minStock, maxStock: +form.maxStock, weight: +form.weight, tags: form.tags.split(",").map(t => t.trim()).filter(Boolean) };
    if (modal === "add") {
      dispatch({ type: "ADD_PRODUCT", payload });
      showToast("Product added successfully");
    } else {
      dispatch({ type: "UPDATE_PRODUCT", payload });
      showToast("Product updated successfully");
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    dispatch({ type: "DELETE_PRODUCT", payload: id });
    showToast("Product deleted", "error");
  };

  const [stockDelta, setStockDelta] = useState("");
  const [stockReason, setStockReason] = useState("");
  const [stockType, setStockType] = useState("inbound");
  const handleStockAdj = () => {
    const delta = stockType === "outbound" ? -Math.abs(+stockDelta) : +stockDelta;
    dispatch({ type: "UPDATE_STOCK", payload: { productId: selected.id, delta } });
    dispatch({ type: "ADD_MOVEMENT", payload: { productId: selected.id, vendorId: selected.vendorId, type: stockType === "outbound" ? "outbound" : "adjustment", qty: +stockDelta, reason: stockReason || "Manual adjustment", warehouse: selected.warehouse, user: "Admin", ref: `ADJ-${Date.now()}`, balanceAfter: selected.stock + delta } });
    showToast(`Stock ${stockType === "outbound" ? "reduced" : "added"} by ${stockDelta}`);
    setModal(null);
    setStockDelta(""); setStockReason("");
  };

  const fmt = n => `₹${(+n).toLocaleString("en-IN")}`;

  const columns = [
    { label: "", key: "images", render: p => <span style={{ fontSize: 24 }}>{p.images[0]}</span> },
    { label: "Product", key: "name", render: p => (
      <div>
        <div style={{ fontWeight: 600, color: "#0f172a", fontSize: 13 }}>{p.name}</div>
        <div style={{ fontSize: 11, color: "#94a3b8" }}>SKU: {p.sku}</div>
      </div>
    )},
    { label: "Vendor", key: "vendor", render: p => {
      const v = getVendorById(p.vendorId);
      return v ? <span style={{ fontSize: 12 }}>{v.logo} {v.name}</span> : "—";
    }},
    { label: "Category", key: "category", render: p => {
      const c = getCategoryById(p.category);
      return c ? <span style={{ fontSize: 12 }}>{c.icon} {c.name}</span> : "—";
    }},
    { label: "Price / Cost", key: "price", render: p => (
      <div>
        <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 13 }}>{fmt(p.price)}</div>
        <div style={{ fontSize: 11, color: "#94a3b8" }}>Cost: {fmt(p.costPrice)}</div>
      </div>
    )},
    { label: "Stock", key: "stock", render: p => (
      <div>
        <div style={{ fontWeight: 700, fontSize: 14, color: p.stock === 0 ? "#ef4444" : p.stock <= p.minStock ? "#f59e0b" : "#0f172a" }}>{p.stock}</div>
        <div style={{ fontSize: 11, color: "#94a3b8" }}>Min: {p.minStock}</div>
      </div>
    )},
    { label: "Status", key: "status", render: p => <StatusBadge status={p.status} /> },
    { label: "Warehouse", key: "warehouse", render: p => <span style={{ fontSize: 11, color: "#64748b" }}>{p.warehouse}</span> },
    { label: "Margin", key: "margin", render: p => {
      const margin = (((p.price - p.costPrice) / p.price) * 100).toFixed(1);
      return <span style={{ fontWeight: 600, color: +margin > 30 ? "#22c55e" : "#f59e0b", fontSize: 12 }}>{margin}%</span>;
    }},
    { label: "Actions", key: "actions", render: p => (
      <div style={{ display: "flex", gap: 4 }}>
        <Btn variant="ghost" size="sm" onClick={() => openView(p)}>👁</Btn>
        <Btn variant="secondary" size="sm" onClick={() => openEdit(p)}>✏️</Btn>
        <Btn variant="success" size="sm" onClick={() => openStock(p)}>📦</Btn>
        <Btn variant="danger" size="sm" onClick={() => handleDelete(p.id)}>🗑</Btn>
      </div>
    )},
  ];

  const f = form;
  const setF = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>📦 Products</div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>{filtered.length} products found</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="secondary" size="md">⬆ Import CSV</Btn>
          <Btn variant="secondary" size="md">⬇ Export</Btn>
          <Btn variant="primary" size="md" onClick={openAdd}>+ Add Product</Btn>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div style={{ padding: "14px 20px", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search name, SKU, barcode…" />
          <select value={filterVendor} onChange={e => setFilterVendor(e.target.value)} style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151" }}>
            <option value="">All Vendors</option>
            {state.vendors.map(v => <option key={v.id} value={v.id}>{v.logo} {v.name}</option>)}
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151" }}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151" }}>
            <option value="">All Categories</option>
            {state.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {(search || filterVendor || filterStatus || filterCat) && (
            <Btn variant="ghost" size="sm" onClick={() => { setSearch(""); setFilterVendor(""); setFilterStatus(""); setFilterCat(""); }}>✕ Clear</Btn>
          )}
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table columns={columns} data={paginated} emptyMessage="No products match your filters" />
        <Pagination total={filtered.length} page={page} perPage={PER_PAGE} onChange={setPage} />
      </Card>

      {/* Add / Edit Modal */}
      <Modal open={modal === "add" || modal === "edit"} onClose={() => setModal(null)} title={modal === "add" ? "➕ Add New Product" : "✏️ Edit Product"} width={680}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Field label="Product Name" required><Input value={f.name} onChange={e => setF("name", e.target.value)} placeholder="e.g. Samsung Galaxy S24" /></Field>
          <Field label="SKU" required><Input value={f.sku} onChange={e => setF("sku", e.target.value)} placeholder="e.g. SGS24-256-BLK" /></Field>
          <Field label="Vendor" required>
            <Select value={f.vendorId} onChange={e => setF("vendorId", e.target.value)}>
              <option value="">Select vendor…</option>
              {state.vendors.map(v => <option key={v.id} value={v.id}>{v.logo} {v.name}</option>)}
            </Select>
          </Field>
          <Field label="Category">
            <Select value={f.category} onChange={e => setF("category", e.target.value)}>
              <option value="">Select category…</option>
              {state.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Selling Price (₹)" required><Input type="number" value={f.price} onChange={e => setF("price", e.target.value)} placeholder="0" /></Field>
          <Field label="Cost Price (₹)" required><Input type="number" value={f.costPrice} onChange={e => setF("costPrice", e.target.value)} placeholder="0" /></Field>
          <Field label="Current Stock"><Input type="number" value={f.stock} onChange={e => setF("stock", e.target.value)} placeholder="0" /></Field>
          <Field label="Min Stock (Reorder Point)"><Input type="number" value={f.minStock} onChange={e => setF("minStock", e.target.value)} placeholder="0" /></Field>
          <Field label="Max Stock"><Input type="number" value={f.maxStock} onChange={e => setF("maxStock", e.target.value)} placeholder="0" /></Field>
          <Field label="Unit">
            <Select value={f.unit} onChange={e => setF("unit", e.target.value)}>
              {["pcs", "bags", "boxes", "kg", "liters", "pairs"].map(u => <option key={u}>{u}</option>)}
            </Select>
          </Field>
          <Field label="Weight (kg)"><Input type="number" value={f.weight} onChange={e => setF("weight", e.target.value)} placeholder="0.0" /></Field>
          <Field label="Barcode"><Input value={f.barcode} onChange={e => setF("barcode", e.target.value)} placeholder="EAN / UPC / ISBN" /></Field>
          <Field label="Warehouse">
            <Select value={f.warehouse} onChange={e => setF("warehouse", e.target.value)}>
              <option value="">Select warehouse…</option>
              {state.warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={f.status} onChange={e => setF("status", e.target.value)}>
              <option value="active">Active</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </Select>
          </Field>
        </div>
        <Field label="Tags (comma-separated)"><Input value={f.tags} onChange={e => setF("tags", e.target.value)} placeholder="flagship, 5g, premium" /></Field>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
          <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave}>{modal === "add" ? "Add Product" : "Save Changes"}</Btn>
        </div>
      </Modal>

      {/* View Modal */}
      <Modal open={modal === "view" && !!selected} onClose={() => setModal(null)} title="📋 Product Details" width={620}>
        {selected && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 60 }}>{selected.images[0]}</div>
              <div style={{ fontWeight: 700, fontSize: 18, color: "#0f172a", marginTop: 8 }}>{selected.name}</div>
              <div style={{ color: "#94a3b8", fontSize: 13 }}>SKU: {selected.sku}</div>
              <div style={{ marginTop: 8 }}><StatusBadge status={selected.status} /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px" }}>
              {[
                ["Vendor", getVendorById(selected.vendorId)?.name || "—"],
                ["Category", getCategoryById(selected.category)?.name || "—"],
                ["Selling Price", `₹${(+selected.price).toLocaleString("en-IN")}`],
                ["Cost Price", `₹${(+selected.costPrice).toLocaleString("en-IN")}`],
                ["Gross Margin", `${(((selected.price - selected.costPrice) / selected.price) * 100).toFixed(1)}%`],
                ["Current Stock", `${selected.stock} ${selected.unit}`],
                ["Min Stock", selected.minStock],
                ["Max Stock", selected.maxStock],
                ["Warehouse", selected.warehouse],
                ["Barcode", selected.barcode || "—"],
                ["Weight", `${selected.weight} kg`],
                ["Total Sales", `${selected.sales?.toLocaleString()} units`],
              ].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>{k}</div>
                  <div style={{ fontSize: 13, color: "#0f172a", fontWeight: 500, marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
            {selected.tags?.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, marginBottom: 6 }}>TAGS</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {selected.tags.map(t => (
                    <span key={t} style={{ background: "#f0f9ff", color: "#0284c7", padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500 }}>{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Stock Adjustment Modal */}
      <Modal open={modal === "stock" && !!selected} onClose={() => setModal(null)} title="📦 Adjust Stock" width={400}>
        {selected && (
          <div>
            <div style={{ background: "#f8fafc", borderRadius: 10, padding: 14, marginBottom: 16, textAlign: "center" }}>
              <div style={{ fontSize: 28 }}>{selected.images[0]}</div>
              <div style={{ fontWeight: 600, fontSize: 14, color: "#0f172a", marginTop: 6 }}>{selected.name}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#6366f1", marginTop: 4 }}>{selected.stock} {selected.unit}</div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>current stock</div>
            </div>
            <Field label="Adjustment Type">
              <Select value={stockType} onChange={e => setStockType(e.target.value)}>
                <option value="inbound">↓ Add Stock (Inbound)</option>
                <option value="outbound">↑ Remove Stock (Outbound)</option>
                <option value="adjustment">⊕ Manual Adjustment</option>
              </Select>
            </Field>
            <Field label="Quantity" required><Input type="number" value={stockDelta} onChange={e => setStockDelta(e.target.value)} placeholder="Enter quantity" /></Field>
            <Field label="Reason"><Input value={stockReason} onChange={e => setStockReason(e.target.value)} placeholder="Purchase order, sale, damage…" /></Field>
            {stockDelta && (
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: "10px 14px", marginBottom: 14 }}>
                <div style={{ fontSize: 12, color: "#16a34a", fontWeight: 600 }}>
                  New Balance: {stockType === "outbound" ? selected.stock - Math.abs(+stockDelta) : selected.stock + Math.abs(+stockDelta)} {selected.unit}
                </div>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
              <Btn variant="primary" onClick={handleStockAdj} style={{ background: "#22c55e", borderColor: "#22c55e" }}>Apply Adjustment</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
