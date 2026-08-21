import React from "react";
import { ArrowRight, Flag, Target } from "lucide-react";
import { PROJECT_STATUS, formatCurrency } from "@/lib/constants";
import AccordionItem from "./AccordionItem";
import EaReturnPanel from "./EaReturnPanel";
import EaDispatchPanel from "./EaDispatchPanel";
import DeadlinesResponsibles from "./DeadlinesResponsibles";

export default function EaPanel({ deal, users, author, onTransfer, onReload, logEvent, logRefreshKey }) {
  const isEa = deal.funnel_id === "ea";
  const eaLane = PROJECT_STATUS.find((s) => s.key === deal.stage);
  const laneLabel = isEa ? eaLane?.label || "—" : "Não iniciada";
  const pos = isEa ? PROJECT_STATUS.findIndex((s) => s.key === deal.stage) + 1 : 0;

  const togglePriority = async () => {
    await onReload({ is_priority: !deal.is_priority });
    if (logEvent) await logEvent("bandeira", `Bandeira Prioridade ${!deal.is_priority ? "ativada" : "removida"}`);
  };
  const toggleTarget = async () => {
    await onReload({ is_target: !deal.is_target });
    if (logEvent) await logEvent("bandeira", `Bandeira Target ${!deal.is_target ? "ativada" : "removida"}`);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-primary text-white">EA</span>
          <span className="font-semibold text-sm text-foreground">Atividades EA</span>
          <span className="text-xs text-muted-foreground truncate">· {laneLabel}{isEa ? ` · posição ${pos}` : ""}</span>
        </div>
        {isEa && (
          <button onClick={onTransfer} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline shrink-0">
            Devolver para Vendas <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3">Bandeiras da Atividade</div>
        <div className="grid sm:grid-cols-2 gap-3">
          <Bandeira active={deal.is_priority} onClick={togglePriority} icon={Flag} title="Prioridade" desc="Acima das demais" activeClass="bg-slate-900 text-white border-slate-900" />
          <Bandeira active={deal.is_target} onClick={toggleTarget} icon={Target} title="Target" desc="Avaliação EA superficial" activeClass="bg-white text-slate-900 border-slate-400" />
        </div>
      </div>

      {isEa ? (
        <EaReturnPanel deal={deal} author={author} onDone={async () => { await onReload(); }} />
      ) : (
        <EaDispatchPanel deal={deal} users={users} author={author} onDone={async () => { await onReload(); }} />
      )}

      <div className="space-y-3">
        <AccordionItem title="Dados cadastrais e comerciais" subtitle={`Origem: ${deal.opportunity_source || "Comercial"}`}>
          <div className="text-sm grid sm:grid-cols-2 gap-3 pt-2">
            <Data label="Empresa" value={deal.company_name} />
            <Data label="Contato" value={deal.contact_name} />
            <Data label="Responsável" value={deal.owner} />
            <Data label="Solução" value={deal.solution} />
            <Data label="Valor" value={deal.value != null ? formatCurrency(deal.value) : null} />
            <Data label="Origem" value={deal.opportunity_source || "Comercial"} />
          </div>
        </AccordionItem>

        <AccordionItem title="Prazos e Responsáveis Técnicos" subtitle="Datas, responsáveis atuais e histórico">
          <DeadlinesResponsibles deal={deal} users={users} onReload={onReload} logEvent={logEvent} />
        </AccordionItem>
      </div>
    </div>
  );
}

function Bandeira({ active, onClick, icon: Icon, title, desc, activeClass }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${active ? activeClass : "bg-muted/30 border-border text-muted-foreground hover:border-primary/40"}`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs opacity-80">{desc}</div>
      </div>
    </button>
  );
}

function Data({ label, value }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-foreground">{value || "—"}</div>
    </div>
  );
}