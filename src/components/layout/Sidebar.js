import React from "react";
import { useApp } from "../../context/AppContext";

const NAV = [
  {
    group: "Overview",
    items: [
      { id: "dashboard",         label: "Dashboard",        emoji: "📊" },
    ],
  },
  {
    group: "Inventory",
    items: [
      { id: "products",          label: "Products",         emoji: "📦" },
      { id: "categories",        label: "Categories",       emoji: "🗂️" },
      { id: "stock-movements",   label: "Stock Movements",  emoji: "🔄" },
      { id: "stock-alerts",      label: "Stock Alerts",     emoji: "🔔", badge: "alerts" },
      { id: "purchase-orders",   label: "Purchase Orders",  emoji: "🛍️" },
      { id: "warehouses",        label: "Warehouses",       emoji: "🏭" },
    ],
  },
  {
    group: "Vendors",
    items: [
      { id: "vendors",           label: "All Vendors",      emoji: "🏪" },
      { id: "vendor-performance",label: "Performance",      emoji: "📈" },
      { id: "commissions",       label: "Commissions",      emoji: "💰" },
    ],
  },
  {
    group: "Reports",
    items: [
      { id: "inventory-report",  label: "Inventory Report", emoji: "📋" },
      { id: "valuation",         label: "Stock Valuation",  emoji: "💎" },
    ],
  },
];

export default function Sidebar() {
  const { activeModule, setActiveModule, setActiveVendor, state, sidebarOpen } = useApp();
  const unresolvedAlerts = state.stockAlerts.filter(a => !a.resolved).length;

  if (!sidebarOpen) return null;

  return (
    <aside style={{
      width: 240, minWidth: 240,
      background: "#0f172a",
      display: "flex", flexDirection: "column",
      height: "100vh", position: "sticky", top: 0,
      overflowY: "auto", zIndex: 100,
      borderRight: "1px solid #1e293b",
    }}>

      {/* ── Logo ── */}
      <div style={{ padding: "20px 18px 16px", borderBottom: "1px solid #1e293b", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, flexShrink: 0,
          }}>🏬</div>
          <div>
            <div style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14, letterSpacing: -0.3 }}>
              VendorMaster
            </div>
            <div style={{ color: "#64748b", fontSize: 10, fontWeight: 500, letterSpacing: 0.5 }}>
              ADMIN PANEL v2.0
            </div>
          </div>
        </div>
      </div>

      {/* ── Vendor Scope Switcher ── */}
      <div style={{ padding: "12px 14px", borderBottom: "1px solid #1e293b", flexShrink: 0 }}>
        <div style={{ color: "#475569", fontSize: 10, fontWeight: 700, letterSpacing: 1, marginBottom: 6 }}>
          VENDOR SCOPE
        </div>
        <select
          value={state.activeVendor || ""}
          onChange={e => setActiveVendor(e.target.value)}
          style={{
            width: "100%", padding: "7px 10px",
            background: "#1e293b", border: "1px solid #334155",
            borderRadius: 8, color: "#e2e8f0", fontSize: 12,
            cursor: "pointer", outline: "none",
          }}
        >
          <option value="">🌐 All Vendors (Admin)</option>
          {state.vendors.map(v => (
            <option key={v.id} value={v.id}>{v.logo} {v.name}</option>
          ))}
        </select>

        {/* Active vendor pill */}
        {state.activeVendor && (() => {
          const v = state.vendors.find(x => x.id === state.activeVendor);
          return v ? (
            <div style={{
              marginTop: 8, background: "#1e3a5f", borderRadius: 8,
              padding: "6px 10px", display: "flex", alignItems: "center",
              justifyContent: "space-between", gap: 6,
            }}>
              <span style={{ fontSize: 12, color: "#93c5fd", fontWeight: 600 }}>
                {v.logo} {v.name.split(" ")[0]}
              </span>
              <button
                onClick={() => setActiveVendor("")}
                style={{
                  background: "none", border: "none", color: "#64748b",
                  cursor: "pointer", fontSize: 14, lineHeight: 1, padding: 0,
                }}
                title="Clear filter"
              >×</button>
            </div>
          ) : null;
        })()}
      </div>

      {/* ── Nav ── */}
      <nav style={{ flex: 1, padding: "10px 0", overflowY: "auto" }}>
        {NAV.map(group => (
          <div key={group.group} style={{ marginBottom: 2 }}>
            <div style={{
              padding: "10px 18px 4px",
              color: "#334155", fontSize: 10, fontWeight: 700, letterSpacing: 1.2,
              textTransform: "uppercase",
            }}>
              {group.group}
            </div>

            {group.items.map(item => {
              const active     = activeModule === item.id;
              const alertCount = item.badge === "alerts" ? unresolvedAlerts : 0;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  style={{
                    width: "100%", display: "flex", alignItems: "center",
                    gap: 10, padding: "8px 16px 8px 20px",
                    background: active
                      ? "linear-gradient(90deg, rgba(99,102,241,0.22), rgba(99,102,241,0.04))"
                      : "transparent",
                    border: "none",
                    borderLeft: `3px solid ${active ? "#6366f1" : "transparent"}`,
                    color: active ? "#e2e8f0" : "#64748b",
                    cursor: "pointer", textAlign: "left",
                    fontSize: 13, fontWeight: active ? 600 : 400,
                    transition: "all 0.12s",
                  }}
                  onMouseEnter={e => {
                    if (!active) {
                      e.currentTarget.style.background = "#1e293b";
                      e.currentTarget.style.color = "#cbd5e1";
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active) {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = "#64748b";
                    }
                  }}
                >
                  <span style={{ fontSize: 15, flexShrink: 0 }}>{item.emoji}</span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {alertCount > 0 && (
                    <span style={{
                      background: "#ef4444", color: "#fff",
                      fontSize: 10, fontWeight: 700,
                      padding: "2px 6px", borderRadius: 20, flexShrink: 0,
                    }}>{alertCount}</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* ── Bottom user card ── */}
      <div style={{ padding: "14px", borderTop: "1px solid #1e293b", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, color: "#fff", fontWeight: 700, flexShrink: 0,
          }}>A</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              Admin User
            </div>
            <div style={{ color: "#475569", fontSize: 11 }}>Super Admin</div>
          </div>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "#22c55e", flexShrink: 0,
          }} />
        </div>
      </div>
    </aside>
  );
}
