import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";

export default function AccordionItem({ index, title, subtitle, defaultOpen = false, action, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/30 transition-colors"
      >
        {index && <span className="text-xs font-bold text-muted-foreground w-6 shrink-0">{index}</span>}
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-foreground">{title}</div>
          {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
        </div>
        {action}
        {open ? <Minus className="w-4 h-4 text-muted-foreground shrink-0" /> : <Plus className="w-4 h-4 text-muted-foreground shrink-0" />}
      </button>
      {open && <div className="px-4 pb-4 pt-1 border-t border-border">{children}</div>}
    </div>
  );
}