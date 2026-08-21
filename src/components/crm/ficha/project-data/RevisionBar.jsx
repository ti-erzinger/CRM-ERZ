import React from "react";
import { FileCheck2, Unlock, AlertTriangle, Clock } from "lucide-react";
import { nextRevisionCode } from "@/lib/projectRevisions";

const STATUS = {
  pendente: { label: "Aguardando avaliação da EA", cls: "bg-amber-100 text-amber-800" },
  aprovada: { label: "Revisão aprovada pela EA", cls: "bg-primary/10 text-primary" },
  reprovada: { label: "Revisão reprovada pela EA", cls: "bg-destructive/10 text-destructive" },
};

/** Controle de revisões: salvar nova revisão, reabrir dados e status de aprovação. */
export default function RevisionBar({ revisions, current, locked, busy, onSave, onReopen, autoSave }) {
  const nextCode = nextRevisionCode(revisions);
  const status = current && current.approval_status !== "nao_aplicavel" ? STATUS[current.approval_status] : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground">
          {current ? `Revisão atual ${current.revision}` : "Sem revisão emitida"}
          {current?.has_critical && <AlertTriangle className="w-4 h-4 text-amber-600" />}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {autoSave}
          {locked && <span className="text-xs text-muted-foreground">· dados bloqueados — reabra para editar</span>}
          {status && (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${status.cls}`}>
              <Clock className="w-3 h-3" /> {status.label}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {locked ? (
          <button
            onClick={onReopen}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full border border-border text-sm font-semibold hover:bg-muted disabled:opacity-60"
          >
            <Unlock className="w-4 h-4" /> Reabrir dados
          </button>
        ) : (
          <button
            onClick={onSave}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-5 h-10 rounded-full bg-primary text-white text-sm font-semibold hover:bg-accent transition-colors disabled:opacity-60"
          >
            <FileCheck2 className="w-4 h-4" /> {busy ? "Salvando..." : `Salvar revisão ${nextCode}`}
          </button>
        )}
      </div>
    </div>
  );
}