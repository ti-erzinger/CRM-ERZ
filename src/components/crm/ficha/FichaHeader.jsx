import React from "react";
import { X } from "lucide-react";
import { PROJECT_ACTIVITY_STATUS } from "@/lib/constants";
import StarsInput from "./StarsInput";

const TABS = [
{ key: "atividade", label: "Atividade" },
{ key: "dados", label: "Dados do Projeto" },
{ key: "custos", label: "Custos" },
{ key: "preco", label: "Preço de venda" },
{ key: "propostas", label: "Propostas" }];


export default function FichaHeader({ deal, stageList, onChange, onClose, tab, setTab }) {
  return (
    <div className="border-b border-border bg-card">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-5 pb-4">
        <div className="flex items-start justify-between gap-4 bg-zinc-50">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-widest text-primary">Ficha da Oportunidade</div>
            <div className="font-heading text-2xl lg:text-3xl font-black tracking-tight text-foreground mt-1">
              {deal.code || "—"}
            </div>
            <div className="text-sm text-muted-foreground mt-0.5">
              {deal.company_name || "—"} {deal.code ? `· ${deal.code}` : ""}
            </div>
            <div className="text-sm text-foreground/80">{deal.solution || deal.title}</div>
          </div>

          <div className="flex items-start gap-3 shrink-0 flex-wrap justify-end">
            <Control label="Status">
              <select
                value={deal.ea_activity_status || "nao_iniciado"}
                onChange={(e) => onChange({ ea_activity_status: e.target.value }, { type: "movimentacao", desc: `Status da atividade: ${PROJECT_ACTIVITY_STATUS.find((s) => s.key === e.target.value)?.label}` })}
                className="h-9 rounded-lg border border-border bg-card px-2 text-sm w-44">
                
                {PROJECT_ACTIVITY_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </Control>

            <Control label={deal.funnel_id === "ea" ? "Atividade" : "Classificação Comercial"}>
              <select
                value={deal.stage}
                onChange={(e) => onChange({ stage: e.target.value }, { type: "movimentacao", desc: `Classificação: ${stageList.find((s) => s.key === e.target.value)?.label || e.target.value}` })}
                className="h-9 rounded-lg border border-border bg-card px-2 text-sm w-48">
                
                {stageList.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </Control>

            <Control label="Complexidade">
              <StarsInput
                value={deal.complexity || 0}
                onChange={(v) => onChange({ complexity: v }, { type: "complexidade", desc: `Complexidade definida: ${v} estrela(s)` })} />
              
            </Control>

            <button onClick={onClose} className="mt-5 w-9 h-9 rounded-full bg-foreground/80 text-white flex items-center justify-center hover:bg-foreground transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="flex gap-1">
          {TABS.map((t) =>
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors border-b-2 ${
            tab === t.key ?
            "bg-card text-foreground border-primary" :
            "text-muted-foreground border-transparent hover:text-foreground"}`
            }>
            
              {t.label}
            </button>
          )}
        </div>
      </div>
    </div>);

}

function Control({ label, children }) {
  return (
    <div className="flex flex-col items-end gap-1">
      <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</label>
      {children}
    </div>);

}