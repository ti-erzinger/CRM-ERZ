import React from "react";
import SectionCard, { FieldLabel } from "./SectionCard";

const BR_STATES = ["Acre", "Alagoas", "Amapá", "Amazonas", "Bahia", "Ceará", "Distrito Federal", "Espírito Santo", "Goiás", "Maranhão", "Mato Grosso", "Mato Grosso do Sul", "Minas Gerais", "Pará", "Paraíba", "Paraná", "Pernambuco", "Piauí", "Rio de Janeiro", "Rio Grande do Norte", "Rio Grande do Sul", "Rondônia", "Roraima", "Santa Catarina", "São Paulo", "Sergipe", "Tocantins"];

export default function ProjectInfoSection({ deal, form, set }) {
  return (
    <SectionCard index="1" title="Informações Comerciais" subtitle="Dados vindos do comercial e do cliente" defaultOpen>
      <div className="p-5 grid sm:grid-cols-3 gap-4">
        <ReadOnly label="Cliente" value={deal.company_name} />
        <ReadOnly label="Oportunidade" value={deal.code} />
        <ReadOnly label="Solução" value={deal.solution || deal.title} />
        <ReadOnly label="Responsável comercial" value={deal.owner} />
        <ReadOnly label="Contato" value={deal.contact_name} />
        <ReadOnly label="Origem" value={deal.opportunity_source} />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel>Estado</FieldLabel>
            <select
              value={form.state || ""}
              onChange={(e) => set("state", e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm"
            >
              <option value="">—</option>
              {BR_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel>Cidade</FieldLabel>
            <input
              value={form.city || ""}
              onChange={(e) => set("city", e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm"
            />
          </div>
        </div>
        <div className="sm:col-span-3 grid sm:grid-cols-3 gap-4 border-t border-border pt-4">
          <div>
            <FieldLabel>Segmento do cliente</FieldLabel>
            <input
              value={form.client_segment || ""}
              onChange={(e) => set("client_segment", e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel>Tipo de peças / produto do cliente</FieldLabel>
            <input
              value={form.part_type || ""}
              onChange={(e) => set("part_type", e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm"
            />
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

function ReadOnly({ label, value }) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="h-9 flex items-center px-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground truncate">
        {value || "—"}
      </div>
    </div>
  );
}