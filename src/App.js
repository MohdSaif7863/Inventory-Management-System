import React from "react";
import { AppProvider, useApp } from "./context/AppContext";

// Layout
import Sidebar from "./components/layout/Sidebar";
import Topbar  from "./components/layout/Topbar";
import { Toast } from "./components/shared/UI";

// Pages
import Dashboard     from "./pages/Dashboard";
import Products      from "./pages/Products";
import Categories    from "./pages/Categories";
import StockMovements from "./pages/StockMovements";
import StockAlerts   from "./pages/StockAlerts";
import PurchaseOrders from "./pages/PurchaseOrders";
import Warehouses    from "./pages/Warehouses";
import Vendors       from "./pages/Vendors";
import {
  VendorPerformance,
  Commissions,
  InventoryReport,
  StockValuation,
} from "./pages/ReportPages";

// ── Page router ──────────────────────────────────────────────
function PageRouter() {
  const { activeModule } = useApp();
  const map = {
    "dashboard":           <Dashboard />,
    "products":            <Products />,
    "categories":          <Categories />,
    "stock-movements":     <StockMovements />,
    "stock-alerts":        <StockAlerts />,
    "purchase-orders":     <PurchaseOrders />,
    "warehouses":          <Warehouses />,
    "vendors":             <Vendors />,
    "vendor-performance":  <VendorPerformance />,
    "commissions":         <Commissions />,
    "inventory-report":    <InventoryReport />,
    "valuation":           <StockValuation />,
  };
  return map[activeModule] || (
    <div style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>🚧</div>
      <div style={{ fontWeight: 600 }}>Module "{activeModule}" coming soon</div>
    </div>
  );
}

// ── Shell ────────────────────────────────────────────────────
function AppShell() {
  const { state, sidebarOpen } = useApp();

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", fontFamily: "'Inter', system-ui, -apple-system, sans-serif", background: "#f8fafc" }}>

      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
        <Topbar />
        <main style={{ flex: 1, overflowY: "auto" }}>
          <PageRouter />
        </main>
      </div>

      {/* Global Toast */}
      {state.toast && <Toast message={state.toast.message} type={state.toast.type} />}
    </div>
  );
}

// ── Root export ──────────────────────────────────────────────
export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
