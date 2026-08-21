import React from "react";
import SectionCard, { FieldLabel, Num } from "./SectionCard";

/** Herança dos dados gerais (planta, segmento e tipo de peças) e revisão de layout da linha. */
export default function LineScopeSection({ form, set, project = {} }) {
  return (
    <SectionCard index="2.0" title="Abrangência da linha" subtitle="Planta, segmento e tipo de peças — herdados das Informações Comerciais" defaultOpen>
      <div className="p-5 space-y-4">
        <Toggle
          checked={form.use_project_plant !== false}
          onChange={(v) => set("use_project_plant", v)}
          label="A linha será na mesma planta especificada nas Informações Comerciais?"
          summary={`${project.plant_a || "—"} x ${project.plant_l || "—"} x ${project.plant_c || "—"} mm`}
        />
        {form.use_project_plant === false && (
          <div className="grid sm:grid-cols-3 gap-3 pl-7">
            <div><FieldLabel>Planta — Altura (mm)</FieldLabel><Num value={form.plant_a} onChange={(v) => set("plant_a", v)} className="w-full" /></div>
            <div><FieldLabel>Planta — Largura (mm)</FieldLabel><Num value={form.plant_l} onChange={(v) => set("plant_l", v)} className="w-full" /></div>
            <div><FieldLabel>Planta — Comprimento (mm)</FieldLabel><Num value={form.plant_c} onChange={(v) => set("plant_c", v)} className="w-full" /></div>
          </div>
        )}

        <Toggle
          checked={form.use_project_segment !== false}
          onChange={(v) => set("use_project_segment", v)}
          label="A linha atende o mesmo segmento do cliente informado nas Informações Comerciais?"
          summary={project.client_segment}
        />
        {form.use_project_segment === false && (
          <div className="pl-7 sm:w-1/2">
            <FieldLabel>Segmento do cliente (desta linha)</FieldLabel>
            <input value={form.client_segment || ""} onChange={(e) => set("client_segment", e.target.value)} className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm" />
          </div>
        )}

        <Toggle
          checked={form.use_project_part_type !== false}
          onChange={(v) => set("use_project_part_type", v)}
          label="A linha processa o mesmo tipo de peças / produto informado nas Informações Comerciais?"
          summary={project.part_type}
        />
        {form.use_project_part_type === false && (
          <div className="pl-7 sm:w-1/2">
            <FieldLabel>Tipo de peças / produto (desta linha)</FieldLabel>
            <input value={form.part_type || ""} onChange={(e) => set("part_type", e.target.value)} className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm" />
          </div>
        )}

        <Toggle
          checked={form.use_project_layout !== false}
          onChange={(v) => set("use_project_layout", v)}
          label="A linha está contemplada na revisão de layout geral informada nas Informações Técnicas?"
          summary={project.layout_revision ? `${project.layout_revision}${project.layout_date ? ` · ${project.layout_date}` : ""}` : null}
        />
        {form.use_project_layout === false && (
          <div className="rounded-xl border border-border bg-muted/20 p-4 ml-7">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Revisão de layout desta linha — preenchida pela EA após o dimensionamento
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel>Revisão do layout</FieldLabel>
              <input value={form.layout_revision || ""} onChange={(e) => set("layout_revision", e.target.value)} className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm" />
            </div>
            <div>
              <FieldLabel>Data da revisão</FieldLabel>
              <input type="date" value={form.layout_date || ""} onChange={(e) => set("layout_date", e.target.value)} className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm" />
            </div>
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  );
}

function Toggle({ checked, onChange, label, summary }) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 w-4 h-4 accent-primary" />
      <span className="text-sm text-foreground">
        {label}
        {checked && summary && <span className="block text-xs text-muted-foreground">Atual: {summary}</span>}
      </span>
    </label>
  );
}