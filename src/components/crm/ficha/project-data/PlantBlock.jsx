import React from "react";
import { FieldLabel, Num } from "./SectionCard";

/** Planta/prédio do cliente e revisão de layout geral — no topo das Informações Técnicas. */
export default function PlantBlock({ form, set }) {
  return (
    <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-3">
      <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        Planta / prédio do cliente · válida para todas as linhas
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        <div>
          <FieldLabel>Altura (mm)</FieldLabel>
          <Num value={form.plant_a} onChange={(v) => set("plant_a", v)} className="w-full" />
        </div>
        <div>
          <FieldLabel>Largura (mm)</FieldLabel>
          <Num value={form.plant_l} onChange={(v) => set("plant_l", v)} className="w-full" />
        </div>
        <div>
          <FieldLabel>Comprimento (mm)</FieldLabel>
          <Num value={form.plant_c} onChange={(v) => set("plant_c", v)} className="w-full" />
        </div>
        <div>
          <FieldLabel>Revisão do layout geral (EA)</FieldLabel>
          <input
            value={form.layout_revision || ""}
            onChange={(e) => set("layout_revision", e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm"
          />
        </div>
        <div>
          <FieldLabel>Data da revisão</FieldLabel>
          <input
            type="date"
            value={form.layout_date || ""}
            onChange={(e) => set("layout_date", e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm"
          />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Preenchido pela EA após o dimensionamento — use quando um único layout contempla todas as linhas; havendo layout por linha, informe dentro da linha.
      </p>
    </div>
  );
}