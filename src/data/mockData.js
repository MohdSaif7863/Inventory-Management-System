// ─── VENDORS ───────────────────────────────────────────────────────────────
export const vendors = [
  { id: "V001", name: "TechSource Global", code: "TSG", logo: "🖥️", status: "active", category: "Electronics", contact: "rajesh@techsource.in", phone: "+91-9876543210", city: "Mumbai", rating: 4.8, products: 342, revenue: 2840000, commission: 12, joinDate: "2022-01-15" },
  { id: "V002", name: "FashionHub India", code: "FHI", logo: "👗", status: "active", category: "Apparel", contact: "priya@fashionhub.in", phone: "+91-9123456789", city: "Delhi", rating: 4.5, products: 891, revenue: 1560000, commission: 15, joinDate: "2022-03-22" },
  { id: "V003", name: "GrocerFresh", code: "GRF", logo: "🛒", status: "active", category: "Grocery", contact: "amit@grocerfresh.in", phone: "+91-9456789123", city: "Bangalore", rating: 4.7, products: 1204, revenue: 980000, commission: 8, joinDate: "2021-11-10" },
  { id: "V004", name: "HomeDecor Plus", code: "HDP", logo: "🏠", status: "suspended", category: "Home & Living", contact: "sunita@homedecor.in", phone: "+91-9234567890", city: "Chennai", rating: 3.9, products: 456, revenue: 670000, commission: 13, joinDate: "2022-06-05" },
  { id: "V005", name: "SportZone", code: "SPZ", logo: "⚽", status: "active", category: "Sports", contact: "vikram@sportzone.in", phone: "+91-9567891234", city: "Hyderabad", rating: 4.6, products: 278, revenue: 1230000, commission: 11, joinDate: "2023-01-18" },
  { id: "V006", name: "BookWorld", code: "BWD", logo: "📚", status: "pending", category: "Books", contact: "meera@bookworld.in", phone: "+91-9678912345", city: "Pune", rating: 4.2, products: 3421, revenue: 340000, commission: 7, joinDate: "2023-08-30" },
];

// ─── CATEGORIES ─────────────────────────────────────────────────────────────
export const categories = [
  { id: "CAT001", name: "Electronics", parent: null, slug: "electronics", icon: "🖥️", products: 342, status: "active", tax: 18 },
  { id: "CAT002", name: "Mobile Phones", parent: "CAT001", slug: "mobile-phones", icon: "📱", products: 128, status: "active", tax: 18 },
  { id: "CAT003", name: "Laptops", parent: "CAT001", slug: "laptops", icon: "💻", products: 89, status: "active", tax: 18 },
  { id: "CAT004", name: "Apparel", parent: null, slug: "apparel", icon: "👗", products: 891, status: "active", tax: 12 },
  { id: "CAT005", name: "Men's Clothing", parent: "CAT004", slug: "mens-clothing", icon: "👔", products: 412, status: "active", tax: 12 },
  { id: "CAT006", name: "Women's Clothing", parent: "CAT004", slug: "womens-clothing", icon: "👚", products: 479, status: "active", tax: 12 },
  { id: "CAT007", name: "Grocery", parent: null, slug: "grocery", icon: "🛒", products: 1204, status: "active", tax: 5 },
  { id: "CAT008", name: "Fresh Produce", parent: "CAT007", slug: "fresh-produce", icon: "🥦", products: 234, status: "active", tax: 0 },
  { id: "CAT009", name: "Home & Living", parent: null, slug: "home-living", icon: "🏠", products: 456, status: "active", tax: 18 },
  { id: "CAT010", name: "Sports", parent: null, slug: "sports", icon: "⚽", products: 278, status: "active", tax: 12 },
];

// ─── PRODUCTS ────────────────────────────────────────────────────────────────
export const products = [
  { id: "P001", name: "Samsung Galaxy S24 Ultra", sku: "SGS24U-256-BLK", vendorId: "V001", category: "CAT002", price: 129999, costPrice: 98000, stock: 145, minStock: 20, maxStock: 500, unit: "pcs", weight: 0.233, status: "active", images: ["📱"], barcode: "8806094951417", warehouse: "WH-MUM-01", tags: ["flagship", "5g", "samsung"], lastUpdated: "2024-01-10", sales: 234 },
  { id: "P002", name: "Apple MacBook Pro 14\" M3", sku: "APMBP14-M3-512", vendorId: "V001", category: "CAT003", price: 199900, costPrice: 165000, stock: 12, minStock: 5, maxStock: 100, unit: "pcs", weight: 1.6, status: "low_stock", images: ["💻"], barcode: "194253717171", warehouse: "WH-MUM-01", tags: ["apple", "m3", "laptop"], lastUpdated: "2024-01-12", sales: 67 },
  { id: "P003", name: "Levi's 511 Slim Fit Jeans", sku: "LEV511-32-BLU", vendorId: "V002", category: "CAT005", price: 3499, costPrice: 1800, stock: 892, minStock: 50, maxStock: 2000, unit: "pcs", weight: 0.6, status: "active", images: ["👖"], barcode: "5400897539484", warehouse: "WH-DEL-01", tags: ["denim", "levis", "mens"], lastUpdated: "2024-01-08", sales: 1234 },
  { id: "P004", name: "Organic Basmati Rice 5kg", sku: "GRF-RICE-ORG-5K", vendorId: "V003", category: "CAT008", price: 649, costPrice: 320, stock: 3400, minStock: 200, maxStock: 10000, unit: "bags", weight: 5, status: "active", images: ["🌾"], barcode: "8901234567890", warehouse: "WH-BLR-01", tags: ["organic", "rice", "staples"], lastUpdated: "2024-01-11", sales: 4521 },
  { id: "P005", name: "Nike Air Max 270", sku: "NIK-AM270-10-WHT", vendorId: "V005", category: "CAT010", price: 12995, costPrice: 7500, stock: 0, minStock: 10, maxStock: 300, unit: "pcs", weight: 0.9, status: "out_of_stock", images: ["👟"], barcode: "0193654183498", warehouse: "WH-HYD-01", tags: ["nike", "airmax", "shoes"], lastUpdated: "2024-01-05", sales: 389 },
  { id: "P006", name: "Ikea KALLAX Shelf Unit", sku: "IKE-KAL-4x4-WHT", vendorId: "V004", category: "CAT009", price: 8999, costPrice: 5200, stock: 34, minStock: 5, maxStock: 200, unit: "pcs", weight: 42, status: "active", images: ["🗄️"], barcode: "7332543489478", warehouse: "WH-CHN-01", tags: ["ikea", "storage", "furniture"], lastUpdated: "2024-01-09", sales: 145 },
  { id: "P007", name: "Atomic Habits by James Clear", sku: "BWD-ATHMBT-EN-PB", vendorId: "V006", category: "CAT007", price: 499, costPrice: 180, stock: 2341, minStock: 100, maxStock: 5000, unit: "pcs", weight: 0.35, status: "active", images: ["📗"], barcode: "9780735211292", warehouse: "WH-PUN-01", tags: ["self-help", "bestseller", "habits"], lastUpdated: "2024-01-13", sales: 5678 },
  { id: "P008", name: "Sony WH-1000XM5 Headphones", sku: "SNY-WH1000XM5-BLK", vendorId: "V001", category: "CAT001", price: 29990, costPrice: 21000, stock: 78, minStock: 15, maxStock: 300, unit: "pcs", weight: 0.25, status: "active", images: ["🎧"], barcode: "4548736132429", warehouse: "WH-MUM-01", tags: ["sony", "headphones", "anc"], lastUpdated: "2024-01-14", sales: 312 },
  { id: "P009", name: "Zara Floral Midi Dress", sku: "ZAR-FLR-MIDI-S-RED", vendorId: "V002", category: "CAT006", price: 2999, costPrice: 1200, stock: 8, minStock: 25, maxStock: 500, unit: "pcs", weight: 0.4, status: "low_stock", images: ["👗"], barcode: "8435329218374", warehouse: "WH-DEL-01", tags: ["zara", "dress", "womens"], lastUpdated: "2024-01-07", sales: 789 },
  { id: "P010", name: "Yoga Mat Premium 6mm", sku: "SPZ-YGM-6MM-PUR", vendorId: "V005", category: "CAT010", price: 1299, costPrice: 450, stock: 234, minStock: 20, maxStock: 800, unit: "pcs", weight: 1.2, status: "active", images: ["🧘"], barcode: "0012345678901", warehouse: "WH-HYD-01", tags: ["yoga", "fitness", "mat"], lastUpdated: "2024-01-10", sales: 967 },
];

// ─── WAREHOUSES ──────────────────────────────────────────────────────────────
export const warehouses = [
  { id: "WH-MUM-01", name: "Mumbai Central Hub", city: "Mumbai", address: "Bhiwandi Industrial Estate, Thane 421302", capacity: 50000, used: 38420, manager: "Ravi Kumar", status: "operational", vendors: ["V001", "V002"], temp: "ambient", zones: 12 },
  { id: "WH-DEL-01", name: "Delhi NCR Distribution", city: "Delhi", address: "Kundli Industrial Area, Sonipat 131028", capacity: 40000, used: 28900, manager: "Pooja Sharma", status: "operational", vendors: ["V002", "V004"], temp: "ambient", zones: 10 },
  { id: "WH-BLR-01", name: "Bangalore Fulfillment Center", city: "Bangalore", address: "Hoskote Industrial Area, Bangalore 562114", capacity: 35000, used: 29800, manager: "Suresh Reddy", status: "operational", vendors: ["V003"], temp: "cold_chain", zones: 8 },
  { id: "WH-CHN-01", name: "Chennai South Hub", city: "Chennai", address: "Irungattukottai SIPCOT, Chennai 602105", capacity: 25000, used: 12400, manager: "Lakshmi Nair", status: "maintenance", vendors: ["V004"], temp: "ambient", zones: 6 },
  { id: "WH-HYD-01", name: "Hyderabad Express", city: "Hyderabad", address: "Patancheru Industrial Area, Medak 502319", capacity: 30000, used: 18900, manager: "Arun Yadav", status: "operational", vendors: ["V005"], temp: "ambient", zones: 8 },
  { id: "WH-PUN-01", name: "Pune West Depot", city: "Pune", address: "Chakan Industrial Zone, Pune 410501", capacity: 20000, used: 9200, manager: "Kavita Patil", status: "operational", vendors: ["V006"], temp: "ambient", zones: 5 },
];

// ─── STOCK MOVEMENTS ─────────────────────────────────────────────────────────
export const stockMovements = [
  { id: "SM001", productId: "P001", vendorId: "V001", type: "inbound", qty: 100, reason: "Purchase Order #PO-2024-001", warehouse: "WH-MUM-01", date: "2024-01-10", user: "Admin", ref: "PO-2024-001", balanceAfter: 145 },
  { id: "SM002", productId: "P003", vendorId: "V002", type: "outbound", qty: 50, reason: "Sales Order #SO-2024-234", warehouse: "WH-DEL-01", date: "2024-01-11", user: "System", ref: "SO-2024-234", balanceAfter: 892 },
  { id: "SM003", productId: "P002", vendorId: "V001", type: "inbound", qty: 15, reason: "Purchase Order #PO-2024-002", warehouse: "WH-MUM-01", date: "2024-01-12", user: "Admin", ref: "PO-2024-002", balanceAfter: 12 },
  { id: "SM004", productId: "P005", vendorId: "V005", type: "outbound", qty: 45, reason: "Sales Order #SO-2024-456", warehouse: "WH-HYD-01", date: "2024-01-05", user: "System", ref: "SO-2024-456", balanceAfter: 0 },
  { id: "SM005", productId: "P004", vendorId: "V003", type: "adjustment", qty: -200, reason: "Damage write-off", warehouse: "WH-BLR-01", date: "2024-01-08", user: "Manager", ref: "ADJ-2024-001", balanceAfter: 3400 },
  { id: "SM006", productId: "P007", vendorId: "V006", type: "transfer", qty: 500, reason: "Transfer to WH-DEL-01", warehouse: "WH-PUN-01", date: "2024-01-09", user: "Admin", ref: "TRF-2024-001", balanceAfter: 2341 },
  { id: "SM007", productId: "P008", vendorId: "V001", type: "inbound", qty: 50, reason: "Purchase Order #PO-2024-003", warehouse: "WH-MUM-01", date: "2024-01-14", user: "Admin", ref: "PO-2024-003", balanceAfter: 78 },
  { id: "SM008", productId: "P009", vendorId: "V002", type: "outbound", qty: 120, reason: "Flash Sale Fulfillment", warehouse: "WH-DEL-01", date: "2024-01-07", user: "System", ref: "SALE-2024-101", balanceAfter: 8 },
];

// ─── PURCHASE ORDERS ─────────────────────────────────────────────────────────
export const purchaseOrders = [
  { id: "PO-2024-001", vendorId: "V001", items: [{ productId: "P001", qty: 100, unitPrice: 98000 }, { productId: "P008", qty: 30, unitPrice: 21000 }], total: 10430000, status: "received", createdDate: "2024-01-05", expectedDate: "2024-01-10", receivedDate: "2024-01-10", warehouse: "WH-MUM-01" },
  { id: "PO-2024-002", vendorId: "V001", items: [{ productId: "P002", qty: 15, unitPrice: 165000 }], total: 2475000, status: "received", createdDate: "2024-01-08", expectedDate: "2024-01-12", receivedDate: "2024-01-12", warehouse: "WH-MUM-01" },
  { id: "PO-2024-003", vendorId: "V001", items: [{ productId: "P008", qty: 50, unitPrice: 21000 }], total: 1050000, status: "received", createdDate: "2024-01-12", expectedDate: "2024-01-15", receivedDate: "2024-01-14", warehouse: "WH-MUM-01" },
  { id: "PO-2024-004", vendorId: "V002", items: [{ productId: "P003", qty: 500, unitPrice: 1800 }, { productId: "P009", qty: 200, unitPrice: 1200 }], total: 1140000, status: "pending", createdDate: "2024-01-13", expectedDate: "2024-01-20", receivedDate: null, warehouse: "WH-DEL-01" },
  { id: "PO-2024-005", vendorId: "V003", items: [{ productId: "P004", qty: 2000, unitPrice: 320 }], total: 640000, status: "partial", createdDate: "2024-01-09", expectedDate: "2024-01-14", receivedDate: null, warehouse: "WH-BLR-01" },
  { id: "PO-2024-006", vendorId: "V005", items: [{ productId: "P005", qty: 100, unitPrice: 7500 }, { productId: "P010", qty: 300, unitPrice: 450 }], total: 885000, status: "approved", createdDate: "2024-01-14", expectedDate: "2024-01-22", receivedDate: null, warehouse: "WH-HYD-01" },
];

// ─── STOCK ALERTS ────────────────────────────────────────────────────────────
export const stockAlerts = [
  { id: "ALT001", productId: "P002", type: "low_stock", message: "Apple MacBook Pro stock below minimum (12 / min: 5)", severity: "warning", date: "2024-01-12", resolved: false },
  { id: "ALT002", productId: "P005", type: "out_of_stock", message: "Nike Air Max 270 is OUT OF STOCK", severity: "critical", date: "2024-01-05", resolved: false },
  { id: "ALT003", productId: "P009", type: "low_stock", message: "Zara Floral Midi Dress stock critically low (8 / min: 25)", severity: "critical", date: "2024-01-07", resolved: false },
  { id: "ALT004", productId: "P001", type: "overstock", message: "Samsung S24 Ultra approaching max capacity (145 / max: 500)", severity: "info", date: "2024-01-10", resolved: true },
  { id: "ALT005", productId: "P004", type: "expiry", message: "Organic Rice batch #BT2023-089 expires in 30 days", severity: "warning", date: "2024-01-11", resolved: false },
];

// ─── ANALYTICS ───────────────────────────────────────────────────────────────
export const inventoryAnalytics = {
  totalProducts: 6592,
  totalSKUs: 8934,
  totalStockValue: 48920000,
  lowStockItems: 23,
  outOfStock: 7,
  pendingPOs: 4,
  warehouseUtilization: 72,
  monthlyTrend: [
    { month: "Aug", value: 38000000, orders: 1240 },
    { month: "Sep", value: 41000000, orders: 1380 },
    { month: "Oct", value: 44500000, orders: 1520 },
    { month: "Nov", value: 52000000, orders: 1890 },
    { month: "Dec", value: 58000000, orders: 2340 },
    { month: "Jan", value: 48920000, orders: 1670 },
  ],
  vendorBreakdown: [
    { name: "TechSource", value: 35, fill: "#6366f1" },
    { name: "FashionHub", value: 22, fill: "#8b5cf6" },
    { name: "GrocerFresh", value: 18, fill: "#a78bfa" },
    { name: "SportZone", value: 12, fill: "#c4b5fd" },
    { name: "Others", value: 13, fill: "#ddd6fe" },
  ],
  categoryTurnover: [
    { cat: "Electronics", turnover: 4.2 },
    { cat: "Apparel", turnover: 8.7 },
    { cat: "Grocery", turnover: 32.1 },
    { cat: "Sports", turnover: 5.9 },
    { cat: "Home", turnover: 2.3 },
    { cat: "Books", turnover: 11.4 },
  ],
};
