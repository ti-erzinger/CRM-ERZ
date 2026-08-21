import React, { useState } from "react";
import { ChevronDown, AlertTriangle } from "lucide-react";

/** Histórico de revisões com os pontos revisados destacados. */
export default function RevisionHistory({ revisions }) {
  const [open, setOpen] = useState(null);
  if (!revisions.length) return null;

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="px-5 py-3 border-b border-border text-sm font-bold text-foreground">Histórico de revisões</div>
      <div className="divide-y divide-border">
        {[...revisions].reverse().map((r) => {
          const changes = JSON.parse(r.changes || "[]");
          const isOpen = open === r.id;
          return (
            <div key={r.id}>
              <button onClick={() => setOpen(isOpen ? null : r.id)} className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-muted/40">
                <span className="text-sm font-bold text-foreground w-10">{r.revision}</span>
                <span className="text-xs text-muted-foreground flex-1">
                  {new Date(r.created_date).toLocaleString("pt-BR").slice(0, 16)} · {r.author || "—"} · {changes.length} ponto(s)
                  {r.notified ? ` · notificados: ${r.notified}` : ""}
                </span>
                {r.has_critical && <AlertTriangle className="w-4 h-4 text-amber-600" />}
                <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 space-y-1">
                  {changes.length === 0 && <p className="text-sm text-muted-foreground">Revisão inicial dos dados.</p>}
                  {changes.map((c, i) => (
                    <div key={i} className={`text-sm px-3 py-1.5 rounded-lg ${c.critical ? "bg-amber-50 text-amber-900 font-semibold" : "bg-muted/40 text-foreground"}`}>
                      {c.critical && "⚠️ "}{c.label}: <span className="line-through opacity-70">{c.from}</span> → {c.to}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}