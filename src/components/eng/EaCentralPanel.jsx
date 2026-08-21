import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeftRight, AtSign, Play, AlertTriangle, CheckCircle2, ChevronRight, Plus } from "lucide-react";
import { PROJECT_STATUS } from "@/lib/constants";
import EaAnsweredQueue from "./EaAnsweredQueue";

/** Central de pendências técnicas do diário da Engenharia de Aplicação. */
export default function EaCentralPanel({ unassigned, inProgress, overdue, comments, answered = [], author, onAnsweredDone }) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-primary/30 bg-primary/5 overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4">
          <div className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="font-bold text-foreground leading-tight">Possíveis atividades para sua especialidade</div>
            <div className="text-xs text-muted-foreground">Oportunidades ainda sem responsável técnico definido</div>
          </div>
          <span className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">{unassigned.length}</span>
        </div>
        <div className="px-5 pb-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {unassigned.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma oportunidade disponível.</p>
          ) : (
            unassigned.map((d) => (
              <div key={d.id} className="rounded-xl border border-border bg-card p-3">
                <div className="text-xs font-mono text-muted-foreground">{d.code || "—"}</div>
                <div className="font-bold text-foreground text-sm">{d.company_name || "—"}</div>
                <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                  {PROJECT_STATUS.find((s) => s.key === d.stage)?.label || "—"} · {d.title}
                </div>
                <Link to={`/crm/negocio/${d.id}`} className="inline-block mt-2 text-xs font-semibold text-primary hover:underline">Avaliar →</Link>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <Card
          icon={<ArrowLeftRight className="w-4 h-4" />}
          iconBg="bg-teal-100 text-teal-700"
          title="Aprovações e direcionamentos"
          subtitle={`${answered.length} pendências`}
        >
          {answered.length === 0 ? <Empty /> : <EaAnsweredQueue requests={answered} author={author} onDone={onAnsweredDone} />}
        </Card>
        <Card icon={<AtSign className="w-4 h-4" />} iconBg="bg-sky-100 text-sky-700" title="Comentários aguardando resposta" subtitle={`${comments.length} pendências`}>
          {comments.length === 0 ? <Empty /> : (
            <div className="divide-y divide-border">
              {comments.map((c) => (
                <Link key={c.id} to={`/crm/negocio/${c.deal_id}`} className="flex items-center gap-2 py-2.5 hover:bg-muted/30">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-muted-foreground">{c.author}</div>
                    <div className="text-sm text-foreground line-clamp-1">{c.content}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </Card>
        <Card icon={<Play className="w-4 h-4" />} iconBg="bg-amber-100 text-amber-700" title="Atividades em andamento" subtitle={`${inProgress.length} pendências`}>
          {inProgress.length === 0 ? <Empty /> : <DealList deals={inProgress} />}
        </Card>
        <Card icon={<AlertTriangle className="w-4 h-4" />} iconBg="bg-rose-100 text-rose-700" title="Prazos vencidos" subtitle={`${overdue.length} pendências`}>
          {overdue.length === 0 ? <Empty /> : <DealList deals={overdue} />}
        </Card>
      </div>
    </div>
  );
}

function DealList({ deals }) {
  return (
    <div className="divide-y divide-border">
      {deals.map((d) => (
        <Link key={d.id} to={`/crm/negocio/${d.id}`} className="flex items-center gap-3 py-2.5 hover:bg-muted/30">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-mono text-muted-foreground">{d.code || "—"}</div>
            <div className="font-bold text-sm text-foreground truncate">{d.company_name || d.title}</div>
            <div className="text-xs text-muted-foreground">{PROJECT_STATUS.find((s) => s.key === d.stage)?.label || "—"}</div>
          </div>
          <span className="text-xs text-muted-foreground truncate max-w-[45%] hidden sm:block">{d.title}</span>
          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
        </Link>
      ))}
    </div>
  );
}

function Card({ icon, iconBg, title, subtitle, children }) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold ${iconBg}`}>{icon}</div>
        <div>
          <div className="font-bold text-foreground leading-tight">{title}</div>
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        </div>
      </div>
      <div className="p-5 flex-1">{children}</div>
    </div>
  );
}

function Empty() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-6">
      <CheckCircle2 className="w-10 h-10 text-primary mb-2" />
      <p className="text-sm text-muted-foreground">Nenhuma pendência nesta fila.</p>
    </div>
  );
}