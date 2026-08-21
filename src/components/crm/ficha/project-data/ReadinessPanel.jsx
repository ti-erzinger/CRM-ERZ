import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

/** Resumo das pendências obrigatórias por responsabilidade (E.V comercial / E.A engenharia). */
export default function ReadinessPanel({ evMissing, eaMissing }) {
  return (
    <div className="grid md:grid-cols-2 gap-3">
      <Block
        tag="E.V"
        title="Obrigatório para solicitar à EA"
        missing={evMissing}
        tone="text-primary"
      />
      <Block
        tag="E.A"
        title="Obrigatório para liberar Custos"
        missing={eaMissing}
        tone="text-orange-600"
      />
    </div>
  );
}

function Block({ tag, title, missing, tone }) {
  const ok = missing.length === 0;
  return (
    <div className={`rounded-2xl border bg-card p-4 ${ok ? "border-emerald-300" : "border-amber-300"}`}>
      <div className="flex items-center gap-2">
        <span className={`text-[11px] font-bold ${tone}`}>{tag}</span>
        <span className="text-sm font-semibold text-foreground flex-1">{title}</span>
        {ok ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" /> Completo
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
            <AlertTriangle className="w-4 h-4" /> {missing.length} pendência(s)
          </span>
        )}
      </div>
      {!ok && (
        <ul className="mt-2 max-h-32 overflow-auto text-xs text-muted-foreground list-disc pl-5 space-y-0.5">
          {missing.map((m, i) => <li key={i}>{m}</li>)}
        </ul>
      )}
    </div>
  );
}