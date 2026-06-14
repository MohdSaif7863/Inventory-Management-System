import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Card, Btn, Badge, Modal, Field, Input, Select, Table } from "../components/shared/UI";

export default function Warehouses() {
  const { state, dispatch, showToast, getVendorById } = useApp();
  const [modal, setModal]       = useState(null); // "add" | "view"
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: "", city: "", address: "", capacity: "", manager: "", temp: "ambient", zones: "", status: "operational" });
  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleAdd = () => {
    if (!form.name || !form.city || !form.capacity) return showToast("Name, city & capacity required", "error");
    const wh = {
      ...form,
      id: `WH-${form.city.substring(0, 3).toUpperCase()}-${String(Date.now()).slice(-2)}`,
      capacity: +form.capacity, used: 0, zones: +form.zones,
      vendors: [],
    };
    dispatch({ type: "ADD_MOVEMENT", payload: { ...wh, skip: true } }); // placeholder — would add to warehouses
    showToast("Warehouse added (simulated)");
    setModal(null);
  };

  const tempLabel = { ambient: "🌡 Ambient", cold_chain: "❄ Cold Chain", frozen: "🧊 Frozen" };

  const columns = [
    {
      label: "Warehouse", key: "name",
      render: w => (
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, color: "#0f172a" }}>{w.name}</div>
          <div style={{ fontSize: 11, color: "#94a3b8" }}>{w.id} · {w.city}</div>
        </div>
      )
    },
    { label: "Manager", key: "manager", render: w => <span style={{ fontSize: 12 }}>👤 {w.manager}</span> },
    {
      label: "Capacity", key: "capacity",
      render: w => {
        const pct = Math.round((w.used / w.capacity) * 100);
        return (
          <div style={{ minWidth: 120 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
              <span style={{ color: "#64748b" }}>{w.used.toLocaleString()} / {w.capacity.toLocaleString()} sqft</span>
              <span style={{ fontWeight: 700, color: pct > 85 ? "#ef4444" : pct > 65 ? "#f59e0b" : "#22c55e" }}>{pct}%</span>
            </div>
            <div style={{ background: "#f1f5f9", borderRadius: 10, height: 6, overflow: "hidden" }}>
              <div style={{ width: `${pct}%`, height: "100%", borderRadius: 10, background: pct > 85 ? "#ef4444" : pct > 65 ? "#f59e0b" : "#22c55e" }} />
            </div>
          </div>
        );
      }
    },
    { label: "Temp", key: "temp", render: w => <span style={{ fontSize: 12 }}>{tempLabel[w.temp] || w.temp}</span> },
    { label: "Zones", key: "zones", render: w => <Badge type="info">{w.zones} zones</Badge> },
    {
      label: "Vendors", key: "vendors",
      render: w => (
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {(w.vendors || []).map(vId => {
            const v = getVendorById(vId);
            return v ? <span key={vId} style={{ fontSize: 14 }} title={v.name}>{v.logo}</span> : null;
          })}
        </div>
      )
    },
    {
      label: "Status", key: "status",
      render: w => (
        <Badge type={w.status === "operational" ? "success" : w.status === "maintenance" ? "warning" : "danger"}>
          {w.status === "operational" ? "● Operational" : w.status === "maintenance" ? "⚙ Maintenance" : w.status}
        </Badge>
      )
    },
    {
      label: "Actions", key: "actions",
      render: w => (
        <div style={{ display: "flex", gap: 4 }}>
          <Btn variant="ghost" size="sm" onClick={() => { setSelected(w); setModal("view"); }}>👁</Btn>
          <Btn variant="secondary" size="sm">✏️</Btn>
        </div>
      )
    },
  ];

  const totalCap  = state.warehouses.reduce((s, w) => s + w.capacity, 0);
  const totalUsed = state.warehouses.reduce((s, w) => s + w.used, 0);
  const overallPct = Math.round((totalUsed / totalCap) * 100);

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>🏭 Warehouses</div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>{state.warehouses.length} fulfillment centers</div>
        </div>
        <Btn variant="primary" onClick={() => { setForm({ name: "", city: "", address: "", capacity: "", manager: "", temp: "ambient", zones: "", status: "operational" }); setModal("add"); }}>
          + Add Warehouse
        </Btn>
      </div>

      {/* Overall utilization */}
      <div style={{ background: "#fff", borderRadius: 14, padding: "20px 24px", border: "1px solid #f1f5f9", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>Overall Network Utilization</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: overallPct > 85 ? "#ef4444" : overallPct > 65 ? "#f59e0b" : "#22c55e" }}>{overallPct}%</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 13, color: "#94a3b8" }}>{totalUsed.toLocaleString()} / {totalCap.toLocaleString()} sqft used</div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>{(totalCap - totalUsed).toLocaleString()} sqft available</div>
          </div>
        </div>
        <div style={{ background: "#f1f5f9", borderRadius: 10, height: 12, overflow: "hidden" }}>
          <div style={{
            width: `${overallPct}%`, height: "100%", borderRadius: 10,
            background: overallPct > 85 ? "#ef4444" : overallPct > 65 ? "#f59e0b" : "#22c55e",
            transition: "width 0.5s",
          }} />
        </div>
      </div>

      {/* Warehouse cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
        {state.warehouses.map(wh => {
          const pct = Math.round((wh.used / wh.capacity) * 100);
          const barColor = pct > 85 ? "#ef4444" : pct > 65 ? "#f59e0b" : "#22c55e";
          return (
            <div key={wh.id} style={{
              background: "#fff", borderRadius: 14, padding: "18px 20px",
              border: "1px solid #f1f5f9", boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
              cursor: "pointer", transition: "box-shadow 0.2s",
            }}
              onClick={() => { setSelected(wh); setModal("view"); }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.1)"}
              onMouseLeave={e => e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.04)"}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>{wh.name}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{wh.id}</div>
                </div>
                <Badge type={wh.status === "operational" ? "success" : "warning"}>
                  {wh.status === "operational" ? "● Op" : "⚙ Maint"}
                </Badge>
              </div>

              <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>City</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>📍 {wh.city}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>Manager</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>👤 {wh.manager}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>Zones</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>🗂 {wh.zones}</div>
                </div>
              </div>

              <div style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                  <span style={{ color: "#64748b" }}>Space Used</span>
                  <span style={{ fontWeight: 700, color: barColor }}>{pct}%</span>
                </div>
                <div style={{ background: "#f1f5f9", borderRadius: 10, height: 8, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", borderRadius: 10, background: barColor }} />
                </div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>{wh.used.toLocaleString()} / {wh.capacity.toLocaleString()} sqft</div>
              </div>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, background: "#f0f9ff", color: "#0284c7", padding: "2px 8px", borderRadius: 20 }}>{tempLabel[wh.temp] || wh.temp}</span>
                {(wh.vendors || []).map(vId => {
                  const v = getVendorById(vId);
                  return v ? <span key={vId} style={{ fontSize: 11, background: "#f5f3ff", color: "#7c3aed", padding: "2px 8px", borderRadius: 20 }}>{v.logo} {v.name.split(" ")[0]}</span> : null;
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Full table */}
      <Card title="All Warehouses — Details">
        <Table columns={columns} data={state.warehouses} />
      </Card>

      {/* Add Modal */}
      <Modal open={modal === "add"} onClose={() => setModal(null)} title="➕ Add Warehouse" width={520}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Field label="Warehouse Name" required><Input value={form.name} onChange={e => setF("name", e.target.value)} placeholder="Mumbai North Hub" /></Field>
          <Field label="City" required><Input value={form.city} onChange={e => setF("city", e.target.value)} placeholder="Mumbai" /></Field>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Full Address"><Input value={form.address} onChange={e => setF("address", e.target.value)} placeholder="Industrial Estate, Thane 421302" /></Field>
          </div>
          <Field label="Total Capacity (sqft)" required><Input type="number" value={form.capacity} onChange={e => setF("capacity", e.target.value)} placeholder="50000" /></Field>
          <Field label="Number of Zones"><Input type="number" value={form.zones} onChange={e => setF("zones", e.target.value)} placeholder="10" /></Field>
          <Field label="Manager Name"><Input value={form.manager} onChange={e => setF("manager", e.target.value)} placeholder="Full Name" /></Field>
          <Field label="Temperature Type">
            <Select value={form.temp} onChange={e => setF("temp", e.target.value)}>
              <option value="ambient">🌡 Ambient</option>
              <option value="cold_chain">❄ Cold Chain</option>
              <option value="frozen">🧊 Frozen</option>
            </Select>
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={e => setF("status", e.target.value)}>
              <option value="operational">● Operational</option>
              <option value="maintenance">⚙ Under Maintenance</option>
              <option value="inactive">✕ Inactive</option>
            </Select>
          </Field>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
          <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleAdd}>Add Warehouse</Btn>
        </div>
      </Modal>

      {/* View Modal */}
      {selected && modal === "view" && (
        <Modal open onClose={() => setModal(null)} title={`🏭 ${selected.name}`} width={540}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px", marginBottom: 20 }}>
            {[
              ["Warehouse ID",  selected.id],
              ["City",          selected.city],
              ["Manager",       selected.manager],
              ["Temperature",   tempLabel[selected.temp] || selected.temp],
              ["Total Capacity",`${selected.capacity.toLocaleString()} sqft`],
              ["Used Space",    `${selected.used.toLocaleString()} sqft`],
              ["Available",     `${(selected.capacity - selected.used).toLocaleString()} sqft`],
              ["Zones",         selected.zones],
              ["Status",        selected.status],
            ].map(([k, v]) => (
              <div key={k}>
                <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700, textTransform: "uppercase" }}>{k}</div>
                <div style={{ fontSize: 13, color: "#0f172a", fontWeight: 500, marginTop: 2 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 700, marginBottom: 4 }}>ADDRESS</div>
            <div style={{ fontSize: 13, color: "#374151" }}>{selected.address}</div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 700, marginBottom: 8 }}>ASSIGNED VENDORS</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {(selected.vendors || []).map(vId => {
                const v = getVendorById(vId);
                return v ? (
                  <div key={vId} style={{ display: "flex", alignItems: "center", gap: 6, background: "#f5f3ff", borderRadius: 20, padding: "4px 12px", fontSize: 12 }}>
                    <span>{v.logo}</span><span style={{ fontWeight: 600 }}>{v.name}</span>
                  </div>
                ) : null;
              })}
              {(!selected.vendors || selected.vendors.length === 0) && (
                <span style={{ fontSize: 12, color: "#94a3b8" }}>No vendors assigned</span>
              )}
            </div>
          </div>
          {/* utilization bar */}
          {(() => {
            const pct = Math.round((selected.used / selected.capacity) * 100);
            const col = pct > 85 ? "#ef4444" : pct > 65 ? "#f59e0b" : "#22c55e";
            return (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600 }}>Utilization</span>
                  <span style={{ fontWeight: 800, color: col }}>{pct}%</span>
                </div>
                <div style={{ background: "#f1f5f9", borderRadius: 10, height: 12, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", borderRadius: 10, background: col }} />
                </div>
              </div>
            );
          })()}
        </Modal>
      )}
    </div>
  );
}
