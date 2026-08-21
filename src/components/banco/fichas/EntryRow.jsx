import React from "react";
import { ChevronUp, ChevronDown, Trash2 } from "lucide-react";

/** Uma linha/entrada editável da ficha técnica — componente, entrada, resp., resposta padrão e inclusão. */
export default function EntryRow({ entry, index, total, onChange, onMove, onDelete }) {
  return (
    <div className="grid grid-cols-[1.1fr_1.4fr_64px_1.2fr_44px_56px] gap-2 px-3 py-2 border-t border-border items-center">
      <input
        value={entry.component || ""}
        onChange={(e) => onChange({ ...entry, component: e.target.value })}
        className="h-8 w-full rounded-md border border-border bg-card px-2 text-xs font-semibold text-foreground"
        placeholder="Componente"
      />
      <input
        value={entry.question || ""}
        onChange={(e) => onChange({ ...entry, question: e.target.value })}
        className="h-8 w-full rounded-md border border-border bg-card px-2 text-xs text-muted-foreground"
        placeholder="Entrada / pergunta"
      />
      <select
        value={entry.resp || "E.V"}
        onChange={(e) => onChange({ ...entry, resp: e.target.value })}
        className={`h-8 w-full rounded-md border border-border bg-card px-1.5 text-[11px] font-bold text-center ${
          entry.resp === "E.A" ? "text-orange-600" : "text-primary"
        }`}
      >
        <option value="E.V">E.V</option>
        <option value="E.A">E.A</option>
      </select>
      <input
        value={entry.default_answer || ""}
        onChange={(e) => onChange({ ...entry, default_answer: e.target.value })}
        className="h-8 w-full rounded-md border border-border bg-card px-2 text-xs"
        placeholder="Resposta predefinida"
      />
      <input
        type="checkbox"
        checked={!!entry.is_default}
        onChange={(e) => onChange({ ...entry, is_default: e.target.checked })}
        title="Incluir por padrão na seleção de equipamentos"
        className="h-4 w-4 accent-primary mx-auto"
      />
      <div className="flex items-center justify-end gap-0.5">
        <button onClick={() => onMove(-1)} disabled={index === 0} className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30">
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onMove(1)} disabled={index === total - 1} className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30">
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
        <button onClick={onDelete} className="p-1 text-muted-foreground hover:text-destructive">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}