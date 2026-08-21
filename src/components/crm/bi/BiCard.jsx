import React from "react";

export default function BiCard({ title, subtitle, action, children, className = "" }) {
  return (
    <div className={`p-5 rounded-2xl border border-border bg-card ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-bold text-foreground text-sm">{title}</h3>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}