import React from "react";
import SectionCard from "./SectionCard";

/** Check-list SIM / NÃO / OBSERVAÇÃO */
export default function ChecklistSection({ index, title, items, value, onChange }) {
  const answered = items.filter((i) => value[i.code]?.answer).length;

  const set = (code, patch) => onChange({ ...value, [code]: { ...(value[code] || {}), ...patch } });

  return (
    <SectionCard index={index} title={title} subtitle={`${answered}/${items.length} respondidos`}>
      <div className="divide-y divide-border">
        <div className="hidden sm:grid grid-cols-[3rem_1fr_5rem_5rem_1fr] gap-2 px-5 py-2 bg-muted/30 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          <span>#</span><span>Pergunta</span><span className="text-center">Sim</span><span className="text-center">Não</span><span>Observação</span>
        </div>
        {items.map((it) => {
          const row = value[it.code] || {};
          return (
            <div key={it.code} className="grid sm:grid-cols-[3rem_1fr_5rem_5rem_1fr] gap-2 px-5 py-3 items-center">
              <span className="text-xs font-bold text-muted-foreground">{it.code}</span>
              <span className="text-sm text-foreground">{it.label}</span>
              <Radio checked={row.answer === "sim"} onClick={() => set(it.code, { answer: row.answer === "sim" ? "" : "sim" })} label="Sim" />
              <Radio checked={row.answer === "nao"} onClick={() => set(it.code, { answer: row.answer === "nao" ? "" : "nao" })} label="Não" />
              <input
                value={row.note || ""}
                onChange={(e) => set(it.code, { note: e.target.value })}
                placeholder="Observação"
                className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm"
              />
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

function Radio({ checked, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-9 rounded-lg border text-sm font-semibold transition-colors ${
        checked ? "bg-primary text-white border-primary" : "bg-card border-border text-muted-foreground hover:border-primary/40"
      }`}
    >
      <span className="sm:hidden">{label}</span>
      <span className="hidden sm:inline">{checked ? "X" : ""}</span>
    </button>
  );
}