  import React, { useState } from "react";

// ─── BADGE ───────────────────────────────────────────────────────────────────
export function Badge({ type, children }) {
  const styles = {
    success: { bg: "#dcfce7", color: "#16a34a" },
    warning: { bg: "#fef9c3", color: "#ca8a04" },
    danger: { bg: "#fee2e2", color: "#dc2626" },
    info: { bg: "#dbeafe", color: "#2563eb" },
    purple: { bg: "#f3e8ff", color: "#9333ea" },
    gray: { bg: "#f1f5f9", color: "#64748b" },
  };
  const s = styles[type] || styles.gray;
  return (
    <span style={{
      background: s.bg, color: s.color,
      padding: "2px 8px", borderRadius: 20,
      fontSize: 11, fontWeight: 600,
      whiteSpace: "nowrap",
    }}>{children}</span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    active: <Badge type="success">✓ Active</Badge>,
    suspended: <Badge type="danger">⊘ Suspended</Badge>,
    pending: <Badge type="warning">◷ Pending</Badge>,
    low_stock: <Badge type="warning">⚠ Low Stock</Badge>,
    out_of_stock: <Badge type="danger">✕ Out of Stock</Badge>,
    operational: <Badge type="success">● Operational</Badge>,
    maintenance: <Badge type="warning">⚙ Maintenance</Badge>,
    received: <Badge type="success">✓ Received</Badge>,
    partial: <Badge type="warning">◑ Partial</Badge>,
    approved: <Badge type="info">✓ Approved</Badge>,
    inbound: <Badge type="success">↓ Inbound</Badge>,
    outbound: <Badge type="danger">↑ Outbound</Badge>,
    adjustment: <Badge type="purple">⊕ Adjustment</Badge>,
    transfer: <Badge type="info">⇄ Transfer</Badge>,
  };
  return map[status] || <Badge type="gray">{status}</Badge>;
}

// ─── STAT CARD ───────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, icon, color = "#6366f1", trend }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 14,
      padding: "18px 20px",
      border: "1px solid #f1f5f9",
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
      flex: 1, minWidth: 180,
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, marginBottom: 6 }}>{label}</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", lineHeight: 1 }}>{value}</div>
          {sub && <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 5 }}>{sub}</div>}
          {trend !== undefined && (
            <div style={{ fontSize: 12, color: trend >= 0 ? "#16a34a" : "#dc2626", marginTop: 5, fontWeight: 600 }}>
              {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}% vs last month
            </div>
          )}
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: `${color}18`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22, flexShrink: 0,
        }}>{icon}</div>
      </div>
    </div>
  );
}

// ─── MODAL ───────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, width = 580 }) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.5)", backdropFilter: "blur(3px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1000, padding: 20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "#fff", borderRadius: 16,
          width: "100%", maxWidth: width,
          maxHeight: "90vh", overflowY: "auto",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
        }}
      >
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "18px 22px", borderBottom: "1px solid #f1f5f9",
          position: "sticky", top: 0, background: "#fff", zIndex: 1,
        }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: "#0f172a" }}>{title}</div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "#94a3b8", padding: 4 }}
          >×</button>
        </div>
        <div style={{ padding: "20px 22px" }}>{children}</div>
      </div>
    </div>
  );
}

// ─── FORM FIELD ──────────────────────────────────────────────────────────────
export function Field({ label, required, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 5 }}>
        {label}{required && <span style={{ color: "#ef4444" }}> *</span>}
      </label>
      {children}
    </div>
  );
}

export function Input({ ...props }) {
  return (
    <input
      {...props}
      style={{
        width: "100%", padding: "8px 12px",
        border: "1px solid #e2e8f0", borderRadius: 8,
        fontSize: 13, outline: "none", boxSizing: "border-box",
        color: "#0f172a", background: "#fff",
        transition: "border-color 0.15s",
        ...props.style,
      }}
      onFocus={e => e.target.style.borderColor = "#6366f1"}
      onBlur={e => e.target.style.borderColor = "#e2e8f0"}
    />
  );
}

export function Select({ children, ...props }) {
  return (
    <select
      {...props}
      style={{
        width: "100%", padding: "8px 12px",
        border: "1px solid #e2e8f0", borderRadius: 8,
        fontSize: 13, outline: "none", color: "#0f172a",
        background: "#fff", cursor: "pointer",
        boxSizing: "border-box",
        ...props.style,
      }}
    >{children}</select>
  );
}

// ─── TABLE ───────────────────────────────────────────────────────────────────
export function Table({ columns, data, emptyMessage = "No data found" }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ background: "#f8fafc" }}>
            {columns.map((col, i) => (
              <th key={i} style={{
                padding: "10px 14px", textAlign: "left",
                color: "#64748b", fontWeight: 600, fontSize: 11,
                letterSpacing: 0.5, textTransform: "uppercase",
                borderBottom: "1px solid #e2e8f0",
                whiteSpace: "nowrap",
              }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>
                {emptyMessage}
              </td>
            </tr>
          ) : data.map((row, ri) => (
            <tr
              key={ri}
              style={{ borderBottom: "1px solid #f1f5f9" }}
              onMouseEnter={e => e.currentTarget.style.background = "#fafafa"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              {columns.map((col, ci) => (
                <td key={ci} style={{ padding: "11px 14px", color: "#334155", verticalAlign: "middle" }}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── BUTTON ──────────────────────────────────────────────────────────────────
export function Btn({ variant = "primary", size = "md", children, ...props }) {
  const variants = {
    primary: { bg: "#6366f1", color: "#fff", border: "1px solid #6366f1" },
    secondary: { bg: "#fff", color: "#374151", border: "1px solid #e2e8f0" },
    danger: { bg: "#ef4444", color: "#fff", border: "1px solid #ef4444" },
    success: { bg: "#22c55e", color: "#fff", border: "1px solid #22c55e" },
    ghost: { bg: "transparent", color: "#6366f1", border: "1px solid transparent" },
  };
  const sizes = {
    sm: { padding: "5px 10px", fontSize: 11 },
    md: { padding: "8px 16px", fontSize: 13 },
    lg: { padding: "11px 22px", fontSize: 14 },
  };
  const v = variants[variant];
  const s = sizes[size];
  return (
    <button
      {...props}
      style={{
        ...v, ...s, borderRadius: 8,
        fontWeight: 600, cursor: "pointer",
        display: "inline-flex", alignItems: "center", gap: 6,
        transition: "opacity 0.15s", whiteSpace: "nowrap",
        ...props.style,
      }}
      onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
      onMouseLeave={e => e.currentTarget.style.opacity = "1"}
    >{children}</button>
  );
}

// ─── SEARCH BAR ──────────────────────────────────────────────────────────────
export function SearchBar({ value, onChange, placeholder }) {
  return (
    <div style={{ position: "relative", maxWidth: 280 }}>
      <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>🔍</span>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder || "Search..."}
        style={{
          padding: "8px 12px 8px 32px",
          border: "1px solid #e2e8f0", borderRadius: 8,
          fontSize: 13, outline: "none", width: "100%", boxSizing: "border-box",
        }}
      />
    </div>
  );
}

// ─── SECTION CARD ────────────────────────────────────────────────────────────
export function Card({ title, action, children, style }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 14,
      border: "1px solid #f1f5f9",
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
      ...style,
    }}>
      {title && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "16px 20px", borderBottom: "1px solid #f1f5f9",
        }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>{title}</div>
          {action}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}

// ─── TOAST ───────────────────────────────────────────────────────────────────
export function Toast({ message, type }) {
  const colors = {
    success: { bg: "#22c55e", icon: "✓" },
    error: { bg: "#ef4444", icon: "✕" },
    warning: { bg: "#f59e0b", icon: "⚠" },
    info: { bg: "#3b82f6", icon: "ℹ" },
  };
  const c = colors[type] || colors.info;
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 9999,
      background: c.bg, color: "#fff",
      padding: "12px 20px", borderRadius: 10,
      display: "flex", alignItems: "center", gap: 10,
      fontWeight: 600, fontSize: 13,
      boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
      animation: "slideIn 0.3s ease",
    }}>
      <span style={{ fontSize: 16 }}>{c.icon}</span>
      {message}
    </div>
  );
}

// ─── PAGINATION ──────────────────────────────────────────────────────────────
export function Pagination({ total, page, perPage, onChange }) {
  const totalPages = Math.ceil(total / perPage);
  if (totalPages <= 1) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "14px 20px", borderTop: "1px solid #f1f5f9" }}>
      <span style={{ color: "#94a3b8", fontSize: 12, marginRight: "auto" }}>
        {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} of {total} items
      </span>
      {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
        <button
          key={p}
          onClick={() => onChange(p)}
          style={{
            width: 30, height: 30, borderRadius: 6,
            border: p === page ? "none" : "1px solid #e2e8f0",
            background: p === page ? "#6366f1" : "#fff",
            color: p === page ? "#fff" : "#374151",
            cursor: "pointer", fontSize: 12, fontWeight: 600,
          }}
        >{p}</button>
      ))}
    </div>
  );
}
