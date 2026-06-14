import React from "react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useApp } from "../context/AppContext";
import { StatCard, Badge, StatusBadge, Card } from "../components/shared/UI";

const fmt = n => n >= 10000000 ? `₹${(n / 10000000).toFixed(1)}Cr` : n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${n.toLocaleString("en-IN")}`;

export default function Dashboard() {
  const { state, visibleProducts, setActiveModule } = useApp();
  const { analytics, stockAlerts, purchaseOrders } = state;

  const outOfStock = visibleProducts.filter(p => p.status === "out_of_stock").length;
  const lowStock = visibleProducts.filter(p => p.status === "low_stock").length;
  const totalStockVal = visibleProducts.reduce((s, p) => s + p.stock * p.costPrice, 0);
  const pendingPOs = purchaseOrders.filter(po => ["pending", "approved"].includes(po.status)).length;
  const unresolvedAlerts = stockAlerts.filter(a => !a.resolved);

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>

      {/* KPI Row */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <StatCard label="Total Products" value={visibleProducts.length.toLocaleString()} sub={`${outOfStock} out of stock`} icon="📦" color="#6366f1" trend={8.2} />
        <StatCard label="Stock Value" value={fmt(totalStockVal)} sub="Cost price basis" icon="💰" color="#22c55e" trend={-3.1} />
        <StatCard label="Active Vendors" value={state.vendors.filter(v => v.status === "active").length} sub={`${state.vendors.length} total registered`} icon="🏪" color="#f59e0b" />
        <StatCard label="Low / Out of Stock" value={`${lowStock} / ${outOfStock}`} sub="Requires reorder" icon="⚠️" color="#ef4444" />
        <StatCard label="Pending POs" value={pendingPOs} sub="Awaiting fulfillment" icon="🛍️" color="#8b5cf6" />
        <StatCard label="Warehouses" value={state.warehouses.filter(w => w.status === "operational").length} sub={`${state.warehouses.length} total locations`} icon="🏭" color="#06b6d4" />
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 14 }}>
        {/* Stock Value Trend */}
        <Card title="📈 Stock Value Trend (6 Months)">
          <div style={{ padding: "16px 20px 20px" }}>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={analytics.monthlyTrend}>
                <defs>
                  <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000000).toFixed(0)}M`} />
                <Tooltip formatter={(v) => [fmt(v), "Stock Value"]} contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
                <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2.5} fill="url(#grad1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Vendor Breakdown Pie */}
        <Card title="🏪 Stock by Vendor">
          <div style={{ padding: 16 }}>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={analytics.vendorBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {analytics.vendorBreakdown.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n, p) => [`${v}%`, p.payload.name]} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {analytics.vendorBreakdown.map((v, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: v.fill, flexShrink: 0 }} />
                  <span style={{ color: "#374151", flex: 1 }}>{v.name}</span>
                  <span style={{ fontWeight: 700, color: "#0f172a" }}>{v.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Second Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {/* Category Turnover */}
        <Card title="🔄 Category Stock Turnover Rate">
          <div style={{ padding: "16px 20px 20px" }}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analytics.categoryTurnover} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="cat" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `${v}x`} />
                <Tooltip formatter={(v) => [`${v}x`, "Turnover"]} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="turnover" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Warehouse Utilization */}
        <Card title="🏭 Warehouse Utilization">
          <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
            {state.warehouses.slice(0, 5).map(wh => {
              const pct = Math.round((wh.used / wh.capacity) * 100);
              return (
                <div key={wh.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12 }}>
                    <span style={{ color: "#374151", fontWeight: 500 }}>{wh.name.split(" ").slice(0, 2).join(" ")}</span>
                    <span style={{ color: pct > 85 ? "#ef4444" : pct > 65 ? "#f59e0b" : "#22c55e", fontWeight: 700 }}>{pct}%</span>
                  </div>
                  <div style={{ background: "#f1f5f9", borderRadius: 10, height: 6, overflow: "hidden" }}>
                    <div style={{
                      width: `${pct}%`, height: "100%", borderRadius: 10,
                      background: pct > 85 ? "#ef4444" : pct > 65 ? "#f59e0b" : "#22c55e",
                      transition: "width 0.5s",
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Bottom Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {/* Active Alerts */}
        <Card title="🔔 Active Stock Alerts" action={
          <button onClick={() => setActiveModule("stock-alerts")} style={{ background: "none", border: "none", color: "#6366f1", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>View All →</button>
        }>
          <div style={{ padding: "0 0 4px" }}>
            {unresolvedAlerts.slice(0, 4).map(alert => (
              <div key={alert.id} style={{
                padding: "12px 20px", borderBottom: "1px solid #f8fafc",
                display: "flex", alignItems: "flex-start", gap: 10,
              }}>
                <span style={{ fontSize: 16 }}>
                  {alert.severity === "critical" ? "🔴" : alert.severity === "warning" ? "🟡" : "🔵"}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: "#374151", fontWeight: 500 }}>{alert.message}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{alert.date}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Products by Sales */}
        <Card title="🏆 Top Products by Sales">
          <div style={{ padding: "0 0 4px" }}>
            {visibleProducts.sort((a, b) => b.sales - a.sales).slice(0, 5).map((p, i) => (
              <div key={p.id} style={{
                padding: "10px 20px", borderBottom: "1px solid #f8fafc",
                display: "flex", alignItems: "center", gap: 12,
              }}>
                <div style={{
                  width: 24, height: 24, borderRadius: 6,
                  background: i === 0 ? "#fef9c3" : i === 1 ? "#f1f5f9" : "#fff7ed",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 12, fontWeight: 700, color: i === 0 ? "#ca8a04" : "#64748b",
                }}>{i + 1}</div>
                <span style={{ fontSize: 18 }}>{p.images[0]}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#0f172a" }}>{p.name.substring(0, 28)}…</div>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>SKU: {p.sku.substring(0, 18)}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#6366f1" }}>{p.sales.toLocaleString()} sold</div>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>Stock: {p.stock}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
