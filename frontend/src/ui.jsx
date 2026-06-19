import React from "react";

// Shared inline-style primitives used across panel components.

export const inputStyle = {
  display: "block",
  width: "100%",
  padding: "8px 10px",
  borderRadius: "7px",
  border: "1px solid var(--border)",
  background: "var(--surface)",
  color: "var(--text)",
  fontSize: "13px",
  outline: "none",
};

export const addRowStyle = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
  width: "100%",
  padding: "7px 10px",
  borderRadius: "7px",
  border: "1px dashed var(--border)",
  background: "transparent",
  color: "var(--muted)",
  fontSize: "12px",
  fontWeight: 500,
  textAlign: "left",
  cursor: "pointer",
};

export const primaryBtnStyle = (disabled) => ({
  padding: "7px 14px",
  borderRadius: "7px",
  border: "none",
  background: disabled ? "#93b4f7" : "var(--accent)",
  color: "#fff",
  fontWeight: 600,
  fontSize: "13px",
  cursor: disabled ? "not-allowed" : "pointer",
});

export const ghostBtnStyle = {
  padding: "7px 14px",
  borderRadius: "7px",
  border: "1px solid var(--border)",
  background: "transparent",
  color: "var(--muted)",
  fontWeight: 500,
  fontSize: "13px",
};

export const shimmerStyle = {
  background: "linear-gradient(90deg, #ebebea 25%, #f5f5f4 50%, #ebebea 75%)",
  backgroundSize: "200% 100%",
  animation: "shimmer 1.4s infinite",
  borderRadius: "4px",
};

export function SectionLabel({ children }) {
  return (
    <p style={{
      fontSize: "11px",
      fontWeight: 600,
      letterSpacing: ".08em",
      textTransform: "uppercase",
      color: "var(--muted)",
      marginBottom: "6px",
    }}>
      {children}
    </p>
  );
}

export function EmptyHint({ children }) {
  return (
    <p style={{ fontSize: "12px", color: "var(--muted)", padding: "4px 10px", marginBottom: "4px" }}>
      {children}
    </p>
  );
}

export function Spinner({ size = 16, color = "currentColor" }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 16 16" fill="none"
      style={{ animation: "spin 0.7s linear infinite", flexShrink: 0 }}
    >
      <circle cx="8" cy="8" r="6" stroke={color} strokeOpacity=".25" strokeWidth="2"/>
      <path d="M8 2a6 6 0 0 1 6 6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}
