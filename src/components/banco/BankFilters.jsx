import React from "react";
import { EQUIPMENT_TYPES } from "@/lib/projectData";

const SIZES = [
  { key: "", label: "Todos os tamanhos" },
  { key: "p", label: "Até 500 mm" },
  { key: "m", label: "500 – 1000 mm" },
  { key: "g", label: "1000 – 2000 mm" },
  { key: "xg", label: "Acima de 2000 mm" },
];

/** Faixas de envelope (maior dimensão) em mm. */
export const SIZE_RANGES = { p: [0, 500], m: [500, 1000], g: [1000, 2000], xg: [2000, Infinity] };

export default function BankFilters({ filters, setFilters, segments, partTypes }) {
  const set = (k, v) => setFilters((f) => ({ ...f, [k]: v }));
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <Select label="Equipamento" value={filters.equipment} onChange={(v) => set("equipment", v)} options={EQUIPMENT_TYPES} />
      <Select label="Segmento do cliente" value={filters.segment} onChange={(v) => set("segment", v)} options={segments} />
      <Select label="Tipo de peça / produto" value={filters.partType} onChange={(v) => set("partType", v)} options={partTypes} />
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Tamanho de peça</label>
        <select value={filters.size} onChange={(e) => set("size", e.target.value)} className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm">
          {SIZES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm">
        <option value="">Todos</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}