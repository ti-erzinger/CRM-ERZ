import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function SectionCard({ index, title, subtitle, right, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 px-5 py-4 bg-muted/30">
        <button type="button" onClick={() => setOpen((o) => !o)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
          <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
          <span className="w-7 h-7 rounded-lg bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0">{index}</span>
          <span className="min-w-0">
            <span className="block font-bold text-foreground leading-tight">{title}</span>
            {subtitle && <span className="block text-xs text-muted-foreground truncate">{subtitle}</span>}
          </span>
        </button>
        {right}
      </div>
      {open && <div className="border-t border-border">{children}</div>}
    </div>
  );
}

export function FieldLabel({ children }) {
  return <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{children}</label>;
}

export function Num({ value, onChange, className = "" }) {
  return (
    <input
      type="number"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
      className={`h-9 rounded-lg border border-border bg-card px-2 text-sm text-center ${className}`}
    />
  );
}