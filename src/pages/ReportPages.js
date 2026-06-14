import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import {
  BarChart, Bar, LineChart, Line, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Cell
} from "recharts";
import { Card, Badge, Btn, Table } from "../components/shared/UI";

// ─────────────────────────────────────────────────────────────────────────────
// VENDOR PERFORMANCE
// ─────────────────────────────────────────────────────────────────────────────
export function VendorPerformance() {
  const { state, getVendorById } = useApp();
  const [selected, setSelected] = useState(null);

  const fmt = n => n >= 10000000 ? `₹${(n / 10000000).toFixed(1)}Cr` : n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${n.toLocaleString("en-IN")}`;

  // Vendor KPIs
  const vendorKPIs = state.vendors.map(v => {
    const vProducts = state.products.filter(p => p.vendorId === v.id);
    const totalSales  = vProducts.reduce((s, p) => s + (p.sales || 0), 0);
    const stockValue  = vProducts.reduce((s, p) => s + p.stock * p.costPrice, 0);
    const outOfStock  = vProducts.filter(p => p.stock === 0).length;
    const lowStock    = vProducts.filter(p => p.stock > 0 && p.stock <= p.minStock).length;
    const avgMargin   = vProducts.length > 0
      ? (vProducts.reduce((s, p) => s + ((p.price - p.costPrice) / p.price * 100), 0) / vProducts.length).toFixed(1)
      : 0;
    const fulfillRate = vProducts.length > 0 ? (((vProducts.length - outOfStock) / vProducts.length) * 100).toFixed(1) : 100;
    const score = Math.round((v.rating / 5) * 40 + (+fulfillRate / 100) * 30 + Math.min(30, (totalSales / 1000)));
    return { ...v, vProducts: vProducts.length, totalSales, stockValue, outOfStock, lowStock, avgMargin, fulfillRate, score };
  }).sort((a, b) => b.score - a.score);

  const radarData = selected ? [
    { metric: "Rating",      value: (selected.rating / 5) * 100 },
    { metric: "Fulfillment", value: +selected.fulfillRate },
    { metric: "Margin",      value: Math.min(100, +selected.avgMargin * 2) },
    { metric: "Products",    value: Math.min(100, (selected.vProducts / 50) * 100) },
    { metric: "Revenue",     value: Math.min(100, (selected.revenue / 3000000) * 100) },
  ] : [];

  const barData = vendorKPIs.map(v => ({ name: v.code, score: v.score, revenue: v.revenue / 100000, sales: v.totalSales }));

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>📈 Vendor Performance</div>
        <div style={{ color: "#94a3b8", fontSize: 13 }}>KPIs, scores & comparative analytics</div>
      </div>

      {/* Score Bar Chart */}
      <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 340px" : "1fr", gap: 14 }}>
        <Card title="Vendor Performance Scores">
          <div style={{ padding: "16px 20px 20px" }}>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={barData} barSize={36}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip formatter={(v) => [`${v} pts`, "Score"]} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="score" radius={[8, 8, 0, 0]} onClick={(d) => setSelected(vendorKPIs.find(v => v.code === d.name))}>
                  {barData.map((_, i) => (
                    <Cell key={i} fill={["#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe", "#ede9fe"][i % 6]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ textAlign: "center", fontSize: 12, color: "#94a3b8", marginTop: 4 }}>Click a bar to see vendor radar</div>
          </div>
        </Card>

        {selected && (
          <Card title={`${selected.logo} ${selected.name}`}>
            <div style={{ padding: "10px 16px 16px" }}>
              <div style={{ textAlign: "center", marginBottom: 8 }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#f0f9ff", padding: "4px 12px", borderRadius: 20, fontSize: 13, fontWeight: 700, color: "#0284c7" }}>
                  Score: {selected.score}/100
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius={75}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: "#64748b" }} />
                  <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: 8 }}>
                {[
                  ["Rating",      `⭐ ${selected.rating}/5`],
                  ["Fulfillment", `${selected.fulfillRate}%`],
                  ["Avg Margin",  `${selected.avgMargin}%`],
                  ["OOS Items",   selected.outOfStock],
                ].map(([k, v]) => (
                  <div key={k} style={{ background: "#f8fafc", borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>{v}</div>
                    <div style={{ fontSize: 10, color: "#94a3b8" }}>{k}</div>
                  </div>
                ))}
              </div>
              <Btn variant="ghost" size="sm" style={{ marginTop: 10 }} onClick={() => setSelected(null)}>✕ Close</Btn>
            </div>
          </Card>
        )}
      </div>

      {/* Leaderboard */}
      <Card title="🏆 Vendor Leaderboard">
        <div>
          {vendorKPIs.map((v, i) => (
            <div key={v.id} style={{
              display: "flex", alignItems: "center", gap: 14,
              padding: "14px 20px", borderBottom: "1px solid #f8fafc",
              cursor: "pointer",
            }}
              onClick={() => setSelected(v)}
              onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <div style={{
                width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                background: i === 0 ? "#fef9c3" : i === 1 ? "#f1f5f9" : i === 2 ? "#fff7ed" : "#f8fafc",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 800, fontSize: 14, color: i === 0 ? "#ca8a04" : "#64748b",
              }}>{i + 1}</div>
              <span style={{ fontSize: 24 }}>{v.logo}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#0f172a" }}>{v.name}</div>
                <div style={{ fontSize: 11, color: "#94a3b8" }}>{v.category} · {v.city}</div>
              </div>
              <div style={{ textAlign: "center", minWidth: 60 }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#6366f1" }}>{v.score}</div>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>score</div>
              </div>
              <div style={{ textAlign: "center", minWidth: 70 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#f59e0b" }}>⭐ {v.rating}</div>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>rating</div>
              </div>
              <div style={{ textAlign: "center", minWidth: 80 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#22c55e" }}>{fmt(v.revenue)}</div>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>revenue</div>
              </div>
              <div style={{ textAlign: "center", minWidth: 60 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: v.outOfStock > 0 ? "#ef4444" : "#22c55e" }}>{v.outOfStock}</div>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>OOS</div>
              </div>
              <div>
                <Badge type={v.status === "active" ? "success" : v.status === "suspended" ? "danger" : "warning"}>
                  {v.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMMISSIONS
// ─────────────────────────────────────────────────────────────────────────────
export function Commissions() {
  const { state } = useApp();
  const [period, setPeriod] = useState("Jan 2024");

  const fmt = n => `₹${(+n).toLocaleString("en-IN")}`;

  const commData = state.vendors.map(v => {
    const commission = Math.round(v.revenue * (v.commission / 100));
    const payable    = Math.round(commission * 0.85); // 85% after deductions
    return { ...v, commission, payable, deductions: commission - payable, status: v.status === "active" ? (Math.random() > 0.3 ? "paid" : "pending") : "on_hold" };
  });

  const totalCommission = commData.reduce((s, v) => s + v.commission, 0);
  const totalPayable    = commData.reduce((s, v) => s + v.payable, 0);
  const totalPaid       = commData.filter(v => v.status === "paid").reduce((s, v) => s + v.payable, 0);

  const barData = commData.map(v => ({ name: v.code, commission: Math.round(v.commission / 1000), payable: Math.round(v.payable / 1000) }));

  const columns = [
    { label: "Vendor", key: "vendor", render: v => (
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 20 }}>{v.logo}</span>
        <div>
          <div style={{ fontWeight: 600, fontSize: 13 }}>{v.name}</div>
          <div style={{ fontSize: 11, color: "#94a3b8" }}>{v.city}</div>
        </div>
      </div>
    )},
    { label: "Revenue", key: "revenue", render: v => <span style={{ fontWeight: 700, color: "#0f172a" }}>{fmt(v.revenue)}</span> },
    { label: "Rate", key: "commission_rate", render: v => <Badge type="purple">{v.commission}%</Badge> },
    { label: "Gross Commission", key: "commission", render: v => <span style={{ fontWeight: 700, color: "#6366f1" }}>{fmt(v.commission)}</span> },
    { label: "Deductions", key: "deductions", render: v => <span style={{ color: "#ef4444" }}>−{fmt(v.deductions)}</span> },
    { label: "Net Payable", key: "payable", render: v => <span style={{ fontWeight: 800, color: "#22c55e", fontSize: 14 }}>{fmt(v.payable)}</span> },
    { label: "Status", key: "status", render: v => (
      <Badge type={v.status === "paid" ? "success" : v.status === "pending" ? "warning" : "danger"}>
        {v.status === "paid" ? "✓ Paid" : v.status === "pending" ? "◷ Pending" : "⊘ On Hold"}
      </Badge>
    )},
    { label: "Actions", key: "actions", render: v => (
      v.status === "pending" ? <Btn variant="success" size="sm">💳 Pay Now</Btn> : null
    )},
  ];

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>💰 Commissions & Payouts</div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>Vendor revenue sharing and payout management</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <select value={period} onChange={e => setPeriod(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none" }}>
            {["Jan 2024", "Dec 2023", "Nov 2023", "Q4 2023"].map(p => <option key={p}>{p}</option>)}
          </select>
          <Btn variant="secondary">⬇ Export</Btn>
          <Btn variant="primary">💳 Pay All Pending</Btn>
        </div>
      </div>

      {/* Summary */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { label: "Total Revenue (All Vendors)", value: fmt(state.vendors.reduce((s, v) => s + v.revenue, 0)), icon: "💹", color: "#6366f1", bg: "#f5f3ff" },
          { label: "Gross Commission",            value: fmt(totalCommission),                                   icon: "💰", color: "#f59e0b", bg: "#fffbeb" },
          { label: "Net Payable",                  value: fmt(totalPayable),                                     icon: "💳", color: "#22c55e", bg: "#f0fdf4" },
          { label: "Paid This Month",               value: fmt(totalPaid),                                       icon: "✅", color: "#22c55e", bg: "#f0fdf4" },
          { label: "Pending Payouts",               value: commData.filter(v => v.status === "pending").length,  icon: "⏳", color: "#f59e0b", bg: "#fffbeb" },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, background: s.bg, borderRadius: 12, padding: "14px 18px", border: `1px solid ${s.color}22` }}>
            <div style={{ fontSize: 20 }}>{s.icon}</div>
            <div style={{ fontSize: s.value.length > 8 ? 16 : 20, fontWeight: 800, color: s.color, marginTop: 6 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <Card title="Commission vs Payable by Vendor (₹'000)">
        <div style={{ padding: "16px 20px 20px" }}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} barSize={20} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}K`} />
              <Tooltip formatter={(v, n) => [`₹${v}K`, n === "commission" ? "Gross Commission" : "Net Payable"]} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="commission" fill="#a78bfa" radius={[4, 4, 0, 0]} name="Gross Commission" />
              <Bar dataKey="payable"    fill="#22c55e" radius={[4, 4, 0, 0]} name="Net Payable" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <Table columns={columns} data={commData} />
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INVENTORY REPORT
// ─────────────────────────────────────────────────────────────────────────────
export function InventoryReport() {
  const { state, getVendorById, getCategoryById } = useApp();
  const [groupBy, setGroupBy] = useState("vendor");

  const fmt = n => `₹${(+n).toLocaleString("en-IN")}`;

  const byVendor = state.vendors.map(v => {
    const prods = state.products.filter(p => p.vendorId === v.id);
    return {
      key: v.id, label: `${v.logo} ${v.name}`, products: prods.length,
      totalStock: prods.reduce((s, p) => s + p.stock, 0),
      stockValue: prods.reduce((s, p) => s + p.stock * p.costPrice, 0),
      retailValue: prods.reduce((s, p) => s + p.stock * p.price, 0),
      oos: prods.filter(p => p.stock === 0).length,
      low: prods.filter(p => p.stock > 0 && p.stock <= p.minStock).length,
      totalSales: prods.reduce((s, p) => s + (p.sales || 0), 0),
    };
  });

  const byCat = state.categories.map(c => {
    const prods = state.products.filter(p => p.category === c.id);
    return {
      key: c.id, label: `${c.icon} ${c.name}`, products: prods.length,
      totalStock: prods.reduce((s, p) => s + p.stock, 0),
      stockValue: prods.reduce((s, p) => s + p.stock * p.costPrice, 0),
      retailValue: prods.reduce((s, p) => s + p.stock * p.price, 0),
      oos: prods.filter(p => p.stock === 0).length,
      low: prods.filter(p => p.stock > 0 && p.stock <= p.minStock).length,
      totalSales: prods.reduce((s, p) => s + (p.sales || 0), 0),
    };
  }).filter(r => r.products > 0);

  const rows = groupBy === "vendor" ? byVendor : byCat;
  const totals = rows.reduce((s, r) => ({
    products: s.products + r.products, totalStock: s.totalStock + r.totalStock,
    stockValue: s.stockValue + r.stockValue, retailValue: s.retailValue + r.retailValue,
    oos: s.oos + r.oos, low: s.low + r.low, totalSales: s.totalSales + r.totalSales,
  }), { products: 0, totalStock: 0, stockValue: 0, retailValue: 0, oos: 0, low: 0, totalSales: 0 });

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>📋 Inventory Report</div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>Consolidated stock analysis across all vendors</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ display: "flex", background: "#f1f5f9", borderRadius: 8, padding: 3 }}>
            {[["vendor", "By Vendor"], ["category", "By Category"]].map(([v, l]) => (
              <button key={v} onClick={() => setGroupBy(v)} style={{
                padding: "6px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                background: groupBy === v ? "#fff" : "transparent",
                color: groupBy === v ? "#6366f1" : "#64748b",
                boxShadow: groupBy === v ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
              }}>{l}</button>
            ))}
          </div>
          <Btn variant="secondary">⬇ Export Excel</Btn>
          <Btn variant="secondary">🖨 Print Report</Btn>
        </div>
      </div>

      {/* Totals row */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { label: "Total SKUs",      value: totals.products.toLocaleString(),     icon: "📦", color: "#6366f1" },
          { label: "Total Stock",     value: totals.totalStock.toLocaleString(),   icon: "🗃",  color: "#3b82f6" },
          { label: "Stock Value",     value: fmt(totals.stockValue),               icon: "💰", color: "#22c55e" },
          { label: "Retail Value",    value: fmt(totals.retailValue),              icon: "🏷",  color: "#8b5cf6" },
          { label: "OOS / Low Stock", value: `${totals.oos} / ${totals.low}`,     icon: "⚠️", color: "#ef4444" },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, background: "#fff", borderRadius: 12, padding: "14px 18px", border: "1px solid #f1f5f9", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: 20 }}>{s.icon}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: s.color, marginTop: 6 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Report Table */}
      <Card title={`Report grouped by ${groupBy}`}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {[groupBy === "vendor" ? "Vendor" : "Category", "Products", "Total Stock", "Stock Value (Cost)", "Retail Value", "Potential Margin", "OOS", "Low Stock", "Total Sales"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: "#64748b", fontWeight: 600, fontSize: 11, letterSpacing: 0.5, textTransform: "uppercase", borderBottom: "1px solid #e2e8f0", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const margin = r.retailValue > 0 ? (((r.retailValue - r.stockValue) / r.retailValue) * 100).toFixed(1) : 0;
                return (
                  <tr key={r.key} style={{ borderBottom: "1px solid #f1f5f9" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#fafafa"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "11px 14px", fontWeight: 700, color: "#0f172a" }}>{r.label}</td>
                    <td style={{ padding: "11px 14px" }}>{r.products}</td>
                    <td style={{ padding: "11px 14px", fontWeight: 600 }}>{r.totalStock.toLocaleString()}</td>
                    <td style={{ padding: "11px 14px", fontWeight: 700, color: "#6366f1" }}>{fmt(r.stockValue)}</td>
                    <td style={{ padding: "11px 14px", fontWeight: 700, color: "#8b5cf6" }}>{fmt(r.retailValue)}</td>
                    <td style={{ padding: "11px 14px" }}>
                      <span style={{ color: +margin > 30 ? "#22c55e" : "#f59e0b", fontWeight: 700 }}>{margin}%</span>
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      {r.oos > 0 ? <Badge type="danger">{r.oos}</Badge> : <span style={{ color: "#22c55e" }}>✓ 0</span>}
                    </td>
                    <td style={{ padding: "11px 14px" }}>
                      {r.low > 0 ? <Badge type="warning">{r.low}</Badge> : <span style={{ color: "#22c55e" }}>✓ 0</span>}
                    </td>
                    <td style={{ padding: "11px 14px", fontWeight: 600 }}>{r.totalSales.toLocaleString()}</td>
                  </tr>
                );
              })}
              {/* Totals row */}
              <tr style={{ background: "#f8fafc", fontWeight: 700 }}>
                <td style={{ padding: "12px 14px", fontWeight: 800, color: "#0f172a" }}>TOTAL</td>
                <td style={{ padding: "12px 14px" }}>{totals.products}</td>
                <td style={{ padding: "12px 14px" }}>{totals.totalStock.toLocaleString()}</td>
                <td style={{ padding: "12px 14px", color: "#6366f1" }}>{fmt(totals.stockValue)}</td>
                <td style={{ padding: "12px 14px", color: "#8b5cf6" }}>{fmt(totals.retailValue)}</td>
                <td style={{ padding: "12px 14px", color: "#22c55e" }}>
                  {totals.retailValue > 0 ? (((totals.retailValue - totals.stockValue) / totals.retailValue) * 100).toFixed(1) : 0}%
                </td>
                <td style={{ padding: "12px 14px", color: "#ef4444" }}>{totals.oos}</td>
                <td style={{ padding: "12px 14px", color: "#f59e0b" }}>{totals.low}</td>
                <td style={{ padding: "12px 14px" }}>{totals.totalSales.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STOCK VALUATION
// ─────────────────────────────────────────────────────────────────────────────
export function StockValuation() {
  const { state, getVendorById } = useApp();
  const fmt = n => `₹${(+n).toLocaleString("en-IN")}`;

  const products = state.products.map(p => {
    const v = getVendorById(p.vendorId);
    const costVal   = p.stock * p.costPrice;
    const retailVal = p.stock * p.price;
    const margin    = p.price > 0 ? (((p.price - p.costPrice) / p.price) * 100).toFixed(1) : 0;
    return { ...p, v, costVal, retailVal, margin };
  }).sort((a, b) => b.costVal - a.costVal);

  const totalCost   = products.reduce((s, p) => s + p.costVal, 0);
  const totalRetail = products.reduce((s, p) => s + p.retailVal, 0);
  const totalProfit = totalRetail - totalCost;

  const chartData = products.slice(0, 8).map(p => ({
    name: p.name.substring(0, 12),
    cost: Math.round(p.costVal / 1000),
    retail: Math.round(p.retailVal / 1000),
  }));

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 20, color: "#0f172a" }}>💎 Stock Valuation</div>
          <div style={{ color: "#94a3b8", fontSize: 13 }}>Inventory value at cost & retail price</div>
        </div>
        <Btn variant="secondary">⬇ Export Valuation Report</Btn>
      </div>

      {/* KPIs */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          { label: "Total Cost Value",   value: fmt(totalCost),                                                             icon: "💰", color: "#6366f1", bg: "#f5f3ff" },
          { label: "Total Retail Value", value: fmt(totalRetail),                                                           icon: "🏷",  color: "#8b5cf6", bg: "#f5f3ff" },
          { label: "Potential Profit",   value: fmt(totalProfit),                                                           icon: "📈", color: "#22c55e", bg: "#f0fdf4" },
          { label: "Overall Margin",     value: `${totalRetail > 0 ? (((totalRetail - totalCost) / totalRetail) * 100).toFixed(1) : 0}%`, icon: "%",  color: "#f59e0b", bg: "#fffbeb" },
          { label: "Valued SKUs",        value: products.filter(p => p.stock > 0).length,                                  icon: "📦", color: "#3b82f6", bg: "#eff6ff" },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, background: s.bg, borderRadius: 12, padding: "14px 18px", border: `1px solid ${s.color}22` }}>
            <div style={{ fontSize: 20 }}>{s.icon}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: s.color, marginTop: 6 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <Card title="Top Products by Stock Value (₹'000)">
        <div style={{ padding: "16px 20px 20px" }}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={18} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}K`} />
              <Tooltip formatter={(v, n) => [`₹${v}K`, n === "cost" ? "Cost Value" : "Retail Value"]} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="cost"   fill="#6366f1" radius={[4, 4, 0, 0]} name="Cost Value" />
              <Bar dataKey="retail" fill="#a78bfa" radius={[4, 4, 0, 0]} name="Retail Value" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Valuation table */}
      <Card title="Product Valuation Detail">
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Product", "Vendor", "Stock", "Cost Price", "Retail Price", "Cost Value", "Retail Value", "Margin", "Status"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: "#64748b", fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, borderBottom: "1px solid #e2e8f0", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#fafafa"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "11px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 18 }}>{p.images[0]}</span>
                      <div>
                        <div style={{ fontWeight: 600, color: "#0f172a", fontSize: 12 }}>{p.name.substring(0, 25)}{p.name.length > 25 ? "…" : ""}</div>
                        <div style={{ fontSize: 11, color: "#94a3b8" }}>{p.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "11px 14px", fontSize: 12 }}>{p.v ? `${p.v.logo} ${p.v.name.split(" ")[0]}` : "—"}</td>
                  <td style={{ padding: "11px 14px", fontWeight: 700 }}>{p.stock.toLocaleString()}</td>
                  <td style={{ padding: "11px 14px", color: "#374151" }}>{fmt(p.costPrice)}</td>
                  <td style={{ padding: "11px 14px", color: "#374151" }}>{fmt(p.price)}</td>
                  <td style={{ padding: "11px 14px", fontWeight: 700, color: "#6366f1" }}>{fmt(p.costVal)}</td>
                  <td style={{ padding: "11px 14px", fontWeight: 700, color: "#8b5cf6" }}>{fmt(p.retailVal)}</td>
                  <td style={{ padding: "11px 14px" }}>
                    <span style={{ fontWeight: 700, color: +p.margin > 35 ? "#22c55e" : +p.margin > 20 ? "#f59e0b" : "#ef4444" }}>
                      {p.margin}%
                    </span>
                  </td>
                  <td style={{ padding: "11px 14px" }}>
                    <Badge type={p.status === "active" ? "success" : p.status === "low_stock" ? "warning" : "danger"}>
                      {p.status === "active" ? "✓ Active" : p.status === "low_stock" ? "⚠ Low" : "✕ OOS"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
