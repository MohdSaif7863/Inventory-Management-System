import React, { createContext, useContext, useReducer, useState } from "react";
import * as mockData from "../data/mockData";

const AppContext = createContext();

const initialState = {
  vendors:       mockData.vendors,
  categories:    mockData.categories,
  products:      mockData.products,
  warehouses:    mockData.warehouses,
  stockMovements: mockData.stockMovements,
  purchaseOrders: mockData.purchaseOrders,
  stockAlerts:   mockData.stockAlerts,
  analytics:     mockData.inventoryAnalytics,
  activeVendor:  null,
  toast:         null,
};

function reducer(state, action) {
  switch (action.type) {

    case "SET_ACTIVE_VENDOR":
      return { ...state, activeVendor: action.payload };

    /* ── Products ── */
    case "ADD_PRODUCT":
      return {
        ...state,
        products: [...state.products, {
          ...action.payload,
          id: `P${Date.now()}`,
          sales: 0,
          lastUpdated: new Date().toISOString().split("T")[0],
        }],
      };
    case "UPDATE_PRODUCT":
      return {
        ...state,
        products: state.products.map(p =>
          p.id === action.payload.id
            ? { ...p, ...action.payload, lastUpdated: new Date().toISOString().split("T")[0] }
            : p
        ),
      };
    case "DELETE_PRODUCT":
      return { ...state, products: state.products.filter(p => p.id !== action.payload) };

    case "UPDATE_STOCK":
      return {
        ...state,
        products: state.products.map(p => {
          if (p.id !== action.payload.productId) return p;
          const newStock = Math.max(0, p.stock + action.payload.delta);
          const status   = newStock === 0 ? "out_of_stock"
                         : newStock <= p.minStock ? "low_stock"
                         : "active";
          return { ...p, stock: newStock, status };
        }),
      };

    /* ── Vendors ── */
    case "ADD_VENDOR":
      return {
        ...state,
        vendors: [...state.vendors, {
          ...action.payload,
          id: `V${String(state.vendors.length + 1).padStart(3, "0")}`,
          joinDate: new Date().toISOString().split("T")[0],
          rating: 0, products: 0, revenue: 0,
        }],
      };
    case "UPDATE_VENDOR":
      return {
        ...state,
        vendors: state.vendors.map(v =>
          v.id === action.payload.id ? { ...v, ...action.payload } : v
        ),
      };

    /* ── Stock Movements ── */
    case "ADD_MOVEMENT":
      return {
        ...state,
        stockMovements: [{
          ...action.payload,
          id: `SM${Date.now()}`,
          date: action.payload.date || new Date().toISOString().split("T")[0],
        }, ...state.stockMovements],
      };

    /* ── Purchase Orders ── */
    case "ADD_PURCHASE_ORDER":
      return { ...state, purchaseOrders: [action.payload, ...state.purchaseOrders] };
    case "UPDATE_PO_STATUS":
      return {
        ...state,
        purchaseOrders: state.purchaseOrders.map(po =>
          po.id === action.payload.id ? { ...po, status: action.payload.status, receivedDate: action.payload.status === "received" ? new Date().toISOString().split("T")[0] : po.receivedDate } : po
        ),
      };

    /* ── Alerts ── */
    case "RESOLVE_ALERT":
      return {
        ...state,
        stockAlerts: state.stockAlerts.map(a =>
          a.id === action.payload ? { ...a, resolved: true } : a
        ),
      };
    case "ADD_ALERT":
      return {
        ...state,
        stockAlerts: [{ ...action.payload, id: `ALT${Date.now()}` }, ...state.stockAlerts],
      };

    /* ── Categories ── */
    case "ADD_CATEGORY":
      return {
        ...state,
        categories: [...state.categories, { ...action.payload, id: `CAT${Date.now()}`, products: 0 }],
      };
    case "UPDATE_CATEGORY":
      return {
        ...state,
        categories: state.categories.map(c =>
          c.id === action.payload.id ? { ...c, ...action.payload } : c
        ),
      };
    case "DELETE_CATEGORY":
      return { ...state, categories: state.categories.filter(c => c.id !== action.payload) };

    /* ── Warehouses ── */
    case "ADD_WAREHOUSE":
      return { ...state, warehouses: [...state.warehouses, action.payload] };
    case "UPDATE_WAREHOUSE":
      return {
        ...state,
        warehouses: state.warehouses.map(w =>
          w.id === action.payload.id ? { ...w, ...action.payload } : w
        ),
      };

    /* ── Toast ── */
    case "SET_TOAST":
      return { ...state, toast: action.payload };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch]             = useReducer(reducer, initialState);
  const [activeModule, setActiveModule] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen]   = useState(true);

  const showToast = (message, type = "success") => {
    dispatch({ type: "SET_TOAST", payload: { message, type } });
    setTimeout(() => dispatch({ type: "SET_TOAST", payload: null }), 3500);
  };

  const setActiveVendor = (vendorId) =>
    dispatch({ type: "SET_ACTIVE_VENDOR", payload: vendorId || null });

  const visibleProducts = state.activeVendor
    ? state.products.filter(p => p.vendorId === state.activeVendor)
    : state.products;

  const visibleMovements = state.activeVendor
    ? state.stockMovements.filter(m => m.vendorId === state.activeVendor)
    : state.stockMovements;

  const getVendorById    = (id) => state.vendors.find(v => v.id === id);
  const getCategoryById  = (id) => state.categories.find(c => c.id === id);
  const getProductById   = (id) => state.products.find(p => p.id === id);
  const getWarehouseById = (id) => state.warehouses.find(w => w.id === id);

  return (
    <AppContext.Provider value={{
      state,
      dispatch,
      activeModule,
      setActiveModule,
      sidebarOpen,
      setSidebarOpen,
      showToast,
      setActiveVendor,
      visibleProducts,
      visibleMovements,
      getVendorById,
      getCategoryById,
      getProductById,
      getWarehouseById,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
