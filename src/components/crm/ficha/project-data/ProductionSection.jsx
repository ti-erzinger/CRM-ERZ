import React from "react";
import SectionCard, { FieldLabel, Num } from "./SectionCard";
import { productionInfo } from "@/lib/projectChecklists";

const INPUTS = [
  { key: "pieces_per_rack", label: "Qte. de peças por gancheira", unit: "pçs" },
  { key: "weight_per_piece", label: "Peso por peça", unit: "kg" },
  { key: "rack_pitch", label: "Passo da gancheira", unit: "metros" },
  { key: "process_max_speed", label: "Velocidade máx. de processo", unit: "m/min" },
  { key: "hours_per_shift", label: "Horas por turno", unit: "hrs" },
  { key: "days_per_month", label: "Dias por mês", unit: "dias" },
  { key: "shifts", label: "Quantidade de turnos", unit: "turnos" },
  { key: "efficiency", label: "Eficiência", unit: "%" },
];

const fmt = (n, dec = 0) =>
  Number.isFinite(n) ? n.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : "—";

export default function ProductionSection({ form, set, index = "2.2" }) {
  const r = productionInfo(form);
  const outputs = [
    { label: "Tempo ciclo", value: fmt(r.cycle, 2), unit: "min" },
    { label: "Produção por hora", value: fmt(r.piecesHour), unit: "peças" },
    { label: "Produção por hora", value: fmt(r.racksHour, 1), unit: "gancheiras" },
    { label: "Produção diária", value: fmt(r.piecesDay), unit: "peças" },
    { label: "Produção mensal", value: fmt(r.piecesMonth), unit: "peças" },
    { label: "Produção por hora", value: fmt(r.kgHour), unit: "kg" },
    { label: "Produção diária", value: fmt(r.kgDay), unit: "kg" },
    { label: "Produção mensal", value: fmt(r.kgMonth), unit: "kg" },
  ];

  return (
    <SectionCard index={index} title="Cálculo de produção" subtitle="Dados de entrada e informações de produção calculadas">
      <div className="p-5 grid lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="px-4 py-2 bg-primary/10 text-[11px] font-bold uppercase tracking-wider text-primary">
            Dado para cálculo de produção
          </div>
          {INPUTS.map((f) => (
            <div key={f.key} className="flex items-center gap-3 px-4 py-2 border-t border-border">
              <span className="text-sm text-foreground flex-1">{f.label}</span>
              <Num value={form[f.key]} onChange={(v) => set(f.key, v)} className="w-24" />
              <span className="text-xs text-muted-foreground w-20">{f.unit}</span>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-border overflow-hidden">
          <div className="px-4 py-2 bg-primary/10 text-[11px] font-bold uppercase tracking-wider text-primary">
            Informações de produção
          </div>
          {outputs.map((o, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2 border-t border-border">
              <span className="text-sm text-foreground flex-1">{o.label}</span>
              <span className="w-24 h-9 flex items-center justify-center rounded-lg bg-amber-50 border border-amber-200 text-sm font-semibold text-foreground">
                {o.value}
              </span>
              <span className="text-xs text-muted-foreground w-20">{o.unit}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="px-5 pb-5">
        <FieldLabel>Observações gerais</FieldLabel>
        <textarea
          value={form.notes || ""}
          onChange={(e) => set("notes", e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-border bg-card p-3 text-sm"
        />
      </div>
    </SectionCard>
  );
}