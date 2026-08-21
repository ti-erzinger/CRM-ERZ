import React from "react";
import SectionCard, { Num } from "./SectionCard";
import { INPUT_GROUPS, inputProgress } from "@/lib/projectData";

export default function InputDataSection({ form, set, index = "2.1" }) {
  const progress = inputProgress(form);

  return (
    <SectionCard
      index={index}
      title="Dados de entrada"
      subtitle="Informações elementares para execução do estudo"
      right={
        <div className="flex items-center gap-2">
          <div className="w-32 h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs font-bold text-foreground w-9">{progress}%</span>
        </div>
      }
    >
      <div className="divide-y divide-border">
        {INPUT_GROUPS[0].fields.map((f) =>
          f.subs ? (
            <div key={f.code} className="px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-muted-foreground w-14 shrink-0">{f.code}</span>
                <span className="text-sm font-semibold text-foreground">{f.label}</span>
              </div>
              <div className="mt-1">
                {f.subs.map((s) => (
                  <div key={s.key} className="flex items-center gap-3 py-1.5 pl-14">
                    <span className="text-xs font-bold text-muted-foreground w-14 shrink-0">{s.code}</span>
                    <span className="text-sm text-foreground flex-1">{s.label}</span>
                    <Num value={form[s.key]} onChange={(v) => set(s.key, v)} className="w-28" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div key={f.code} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <span className="text-xs font-bold text-muted-foreground w-14 shrink-0">{f.code}</span>
              <span className="text-sm text-foreground flex-1 min-w-[240px]">{f.label}</span>
              {f.keys.map((k) =>
                f.type === "select" ? (
                  <select
                    key={k}
                    value={form[k] || ""}
                    onChange={(e) => set(k, e.target.value)}
                    className="h-9 w-44 rounded-lg border border-border bg-card px-2 text-sm"
                  >
                    <option value="">Selecione</option>
                    {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : f.type === "number" ? (
                  <Num key={k} value={form[k]} onChange={(v) => set(k, v)} className="w-28" />
                ) : (
                  <input
                    key={k}
                    value={form[k] ?? ""}
                    onChange={(e) => set(k, e.target.value)}
                    className="h-9 w-28 rounded-lg border border-border bg-card px-2 text-sm text-center"
                  />
                )
              )}
            </div>
          )
        )}
      </div>
    </SectionCard>
  );
}