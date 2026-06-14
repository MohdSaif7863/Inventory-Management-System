import React, { useState } from "react";
import { useApp } from "../../context/AppContext";

const MODULE_META = {
  "dashboard":          { title: "Dashboard",         sub: "Multi-vendor inventory overview",         icon: "📊" },
  "products":           { title: "Products",           sub: "Manage all vendor products & SKUs",       icon: "📦" },
  "categories":         { title: "Categories",         sub: "Product category hierarchy",              icon: "🗂️" },
  "stock-movements":    { title: "Stock Movements",    sub: "Inbound, outbound & warehouse transfers", icon: "🔄" },
  "stock-alerts":       { title: "Stock Alerts",       sub: "Low stock, OOS & expiry notifications",  icon: "🔔" },
  "purchase-orders":    { title: "Purchase Orders",    sub: "PO creation, approval & receiving",       icon: "🛍️" },
  "warehouses":         { title: "Warehouses",         sub: "Fulfillment centers & zone management",   icon: "🏭" },
  "vendors":            { title: "Vendors",            sub: "Registered vendor directory",             icon: "🏪" },
  "vendor-performance": { title: "Vendor Performance", sub: "KPIs, scores & comparative analytics",   icon: "📈" },
  "commissions":        { title: "Commissions",        sub: "Revenue sharing & payout management",     icon: "💰" },
  "inventory-report":   { title: "Inventory Report",   sub: "Consolidated stock analysis",             icon: "📋" },
  "valuation":          { title: "Stock Valuation",    sub: "Inventory value at cost & retail price",  icon: "💎" },
};

export default function Topbar() {
  const { activeModule, sidebarOpen, setSidebarOpen, state, showToast, setActiveModule } = useApp();
  const [searchVal, setSearchVal] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);

  const meta             = MODULE_META[activeModule] || { title: activeModule, sub: "", icon: "📦" };
  const unresolvedAlerts = state.stockAlerts.filter(a => !a.resolved).length;
  const activeV          = state.activeVendor ? state.vendors.find(v => v.id === state.activeVendor) : null;

  const handleSearch = (val) => {
    setSearchVal(val);
    if (!val.trim()) { setSearchResults([]); setSearchOpen(false); return; }
    const q = val.toLowerCase();
    const prodHits = state.products
      .filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
      .slice(0, 4)
      .map(p => ({ type: "product", label: p.name, sub: p.sku, icon: p.images[0], action: () => setActiveModule("products") }));
    const vendHits = state.vendors
      .filter(v => v.name.toLowerCase().includes(q))
      .slice(0, 2)
      .map(v => ({ type: "vendor", label: v.name, sub: v.category, icon: v.logo, action: () => setActiveModule("vendors") }));
    setSearchResults([...prodHits, ...vendHits]);
    setSearchOpen(true);
  };

  return (
    <header style={{
      height: 60, background: "#ffffff",
      borderBottom: "1px solid #e2e8f0",
      display: "flex", alignItems: "center",
      padding: "0 20px", gap: 14,
      position: "sticky", top: 0, zIndex: 90,
      boxShadow: "0 1px 0 #e2e8f0",
    }}>

      {/* Hamburger */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        title="Toggle sidebar"
        style={{
          background: "none", border: "none", cursor: "pointer",
          padding: 8, borderRadius: 8, flexShrink: 0,
          display: "flex", flexDirection: "column", gap: 4.5,
        }}
        onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
        onMouseLeave={e => e.currentTarget.style.background = "none"}
      >
        {[0, 1, 2].map(i => (
          <div key={i} style={{ width: 18, height: 2, background: "#64748b", borderRadius: 2 }} />
        ))}
      </button>

      {/* Page title */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>{meta.icon}</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap" }}>
            {meta.title}
          </span>
        </div>
        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {meta.sub}
        </div>
      </div>

      {/* Active vendor badge */}
      {activeV && (
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "4px 12px",
          background: "#eff6ff", border: "1px solid #bfdbfe",
          borderRadius: 20, flexShrink: 0,
          fontSize: 12, color: "#1d4ed8", fontWeight: 600,
        }}>
          <span style={{ fontSize: 14 }}>{activeV.logo}</span>
          <span>{activeV.name}</span>
        </div>
      )}

      {/* Global search */}
      <div style={{ position: "relative", flexShrink: 0 }}>
        <span style={{
          position: "absolute", left: 10, top: "50%",
          transform: "translateY(-50%)", fontSize: 13, color: "#94a3b8",
        }}>🔍</span>
        <input
          value={searchVal}
          onChange={e => handleSearch(e.target.value)}
          onFocus={() => searchResults.length > 0 && setSearchOpen(true)}
          onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
          placeholder="Search products, vendors…"
          style={{
            padding: "7px 12px 7px 30px",
            border: "1px solid #e2e8f0", borderRadius: 10,
            fontSize: 13, outline: "none", width: 220,
            background: "#f8fafc", color: "#0f172a",
          }}
          onKeyDown={e => e.key === "Escape" && setSearchOpen(false)}
        />

        {/* Dropdown results */}
        {searchOpen && searchResults.length > 0 && (
          <div style={{
            position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0,
            background: "#fff", border: "1px solid #e2e8f0",
            borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
            zIndex: 200, overflow: "hidden",
          }}>
            {searchResults.map((r, i) => (
              <div
                key={i}
                onClick={() => { r.action(); setSearchVal(""); setSearchOpen(false); }}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "9px 14px", cursor: "pointer",
                  borderBottom: i < searchResults.length - 1 ? "1px solid #f8fafc" : "none",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                onMouseLeave={e => e.currentTarget.style.background = "#fff"}
              >
                <span style={{ fontSize: 18 }}>{r.icon}</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#0f172a" }}>{r.label}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>
                    {r.type === "product" ? "SKU: " : ""}{r.sub}
                  </div>
                </div>
                <span style={{
                  marginLeft: "auto", fontSize: 10, color: "#94a3b8",
                  background: "#f1f5f9", padding: "2px 6px", borderRadius: 4,
                  textTransform: "capitalize",
                }}>{r.type}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alerts bell */}
      <button
        onClick={() => setActiveModule("stock-alerts")}
        title={`${unresolvedAlerts} unresolved alerts`}
        style={{
          position: "relative", background: "none", border: "none",
          cursor: "pointer", padding: 8, borderRadius: 8, fontSize: 18, flexShrink: 0,
        }}
        onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
        onMouseLeave={e => e.currentTarget.style.background = "none"}
      >
        🔔
        {unresolvedAlerts > 0 && (
          <span style={{
            position: "absolute", top: 4, right: 4,
            background: "#ef4444", color: "#fff",
            fontSize: 9, fontWeight: 700, minWidth: 16, height: 16,
            borderRadius: "50%", display: "flex",
            alignItems: "center", justifyContent: "center",
            lineHeight: 1, padding: "0 2px",
          }}>{unresolvedAlerts}</span>
        )}
      </button>

      {/* Refresh */}
      <button
        onClick={() => showToast("Data refreshed ✓", "success")}
        style={{
          padding: "7px 14px",
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          color: "#fff", border: "none",
          borderRadius: 8, fontSize: 12, fontWeight: 600,
          cursor: "pointer", flexShrink: 0,
        }}
        onMouseEnter={e => e.currentTarget.style.opacity = "0.88"}
        onMouseLeave={e => e.currentTarget.style.opacity = "1"}
      >↻ Sync</button>
    </header>
  );
}
