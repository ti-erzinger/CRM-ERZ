import React, { useState } from "react";
import { History, ChevronDown } from "lucide-react";
import ActivityLog from "./ActivityLog";

/** Log de movimentações exibido abaixo dos comentários (inicia minimizado). */
export default function LogCard({ deal, refreshKey }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-5 py-4 text-left"
      >
        <div className="w-9 h-9 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0">
          <History className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-bold text-foreground leading-tight">Log de movimentações</div>
          <div className="text-xs text-muted-foreground">Solicitações, aprovações e direcionamentos registrados</div>
        </div>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="p-5 border-t border-border">
          <ActivityLog deal={deal} refreshKey={refreshKey} />
        </div>
      )}
    </div>
  );
}