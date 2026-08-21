import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { formatDate } from "@/lib/constants";

const DISCIPLINES = [
  { key: "layout", label: "RESPONSÁVEL ATUAL PELO LAYOUT" },
  { key: "dimensionamento", label: "RESPONSÁVEL ATUAL PELO DIMENSIONAMENTO" },
  { key: "custos", label: "RESPONSÁVEL ATUAL PELOS CUSTOS" },
];

export default function DeadlinesResponsibles({ deal, users, onReload, logEvent }) {
  const [resps, setResps] = useState([]);

  const load = () =>
    base44.entities.OpportunityResponsible
      .filter({ deal_id: deal.id })
      .then(setResps)
      .catch(() => setResps([]));

  useEffect(() => { load(); }, [deal.id]);

  const today = new Date().toISOString().slice(0, 10);
  const currentOf = (disc) => resps.find((r) => r.discipline === disc && !r.end_date);

  const setDeadline = async (field, value) => {
    try {
      await base44.entities.Deal.update(deal.id, { [field]: value });
      if (logEvent) await logEvent("prazo", `Prazo atualizado: ${field.replace("ea_", "").replace("_", " ")}`);
      onReload();
    } catch { onReload(); }
  };

  const setResponsible = async (disc, name) => {
    const cur = currentOf(disc);
    if (cur) await base44.entities.OpportunityResponsible.update(cur.id, { end_date: today });
    if (name) {
      await base44.entities.OpportunityResponsible.create({
        deal_id: deal.id, discipline: disc, responsible_name: name, start_date: today,
      });
    }
    if (logEvent) await logEvent("responsavel", `Responsável por ${disc} ${name ? "definido: " + name : "removido"}`);
    load();
    onReload();
  };

  const history = resps.filter((r) => r.end_date);
  const costOverdue = deal.ea_cost_date && new Date(deal.ea_cost_date) < new Date(today);

  return (
    <div className="py-3 space-y-5">
      <div className="grid sm:grid-cols-3 gap-3">
        <DateField label="Data de Solicitação" value={deal.ea_request_date} onChange={(v) => setDeadline("ea_request_date", v)} />
        <DateField label="Data de Entrega do Layout" value={deal.ea_layout_date} onChange={(v) => setDeadline("ea_layout_date", v)} />
        <DateField label="Data de Entrega de Custos" value={deal.ea_cost_date} onChange={(v) => setDeadline("ea_cost_date", v)} overdue={costOverdue} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-bold text-sm text-foreground">Responsáveis técnicos atuais</h4>
          <span className="text-xs text-muted-foreground">Um responsável atual por disciplina - histórico preservado</span>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {DISCIPLINES.map((d) => {
            const cur = currentOf(d.key);
            return (
              <div key={d.key} className="rounded-xl border border-border bg-muted/20 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">{d.label}</div>
                <select
                  value={cur?.responsible_name || ""}
                  onChange={(e) => setResponsible(d.key, e.target.value)}
                  className="w-full h-9 rounded-lg border border-border bg-card px-2 text-sm"
                >
                  <option value="">Sem responsável</option>
                  {users.map((u) => {
                    const name = u.display_name || u.email;
                    return <option key={u.id} value={name}>{name}</option>;
                  })}
                </select>
                <div className="text-[11px] text-muted-foreground mt-1.5">
                  {cur ? `Responsável atual - início em ${formatDate(cur.start_date)}` : "Selecione uma pessoa para iniciar o acompanhamento"}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl bg-muted/30 border border-border p-4">
        <div className="flex items-center justify-between mb-1">
          <div>
            <h4 className="font-bold text-sm text-primary">Histórico de participação técnica</h4>
            <span className="text-xs text-muted-foreground">Base para análise futura de lead time por responsável</span>
          </div>
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-primary text-white">{history.length} registros</span>
        </div>
        {history.length === 0 ? (
          <p className="text-center text-xs text-muted-foreground py-4">
            Nenhuma troca registrada. A primeira alteração de responsável iniciará este histórico.
          </p>
        ) : (
          <div className="divide-y divide-border text-sm">
            {history.map((h) => (
              <div key={h.id} className="py-2 flex items-center justify-between">
                <span className="text-foreground">{h.responsible_name} · {h.discipline}</span>
                <span className="text-xs text-muted-foreground">{formatDate(h.start_date)} → {formatDate(h.end_date)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DateField({ label, value, onChange, overdue }) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1">{label}</label>
      <input
        type="date"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full h-9 rounded-lg border bg-card px-2 text-sm ${overdue ? "border-[#A52A2A] text-[#A52A2A]" : "border-border"}`}
      />
      {overdue && <div className="text-[11px] text-[#A52A2A] mt-1">Prazo vencido</div>}
    </div>
  );
}