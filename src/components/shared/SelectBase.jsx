import React from "react";

export default function Select({ children, className = "", ...props }) {
  return (
    <select
      {...props}
      className={`px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 ${className}`}
    >
      {children}
    </select>
  );
}