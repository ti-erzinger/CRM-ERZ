import React from "react";

export function PageHeader({ title, subtitle, icon: Icon, actions }) {
  return (
    <div className="px-5 lg:px-8 pt-8 pb-6 border-b border-border bg-card">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
              <Icon className="w-5 h-5 text-primary" />
            </div>
          )}
          <div>
            <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-foreground leading-tight">{title}</h1>
            {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function StatCard({ label, value, sub, tone = "default" }) {
  const toneMap = {
    default: "text-foreground",
    primary: "text-primary",
    emerald: "text-emerald-600",
    blue: "text-blue-600",
    violet: "text-violet-600",
  };
  return (
    <div className="p-6 rounded-2xl border border-border bg-card">
      <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className={`mt-2 text-3xl font-black tracking-tight ${toneMap[tone]}`}>{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export function Badge({ item, list, className = "" }) {
  const found = list.find((x) => x.key === item);
  if (!found) return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${className}`}>{item}</span>;
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${found.color} ${className}`}>
      {found.label}
    </span>
  );
}

export function Spinner({ label }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
      <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin mb-3" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, desc }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {Icon && <Icon className="w-10 h-10 text-muted-foreground/40 mb-3" />}
      <p className="font-semibold text-foreground">{title}</p>
      {desc && <p className="text-sm text-muted-foreground mt-1 max-w-sm">{desc}</p>}
    </div>
  );
}