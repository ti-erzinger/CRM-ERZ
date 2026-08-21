import React, { useEffect, useState } from "react";
import { ArrowLeftRight, MessageSquare, CalendarClock, UserCog, Flag, Star } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { formatDate } from "@/lib/constants";

const TYPE_META = {
  movimentacao: { icon: ArrowLeftRight, label: "Movimentação", color: "text-slate-600 bg-slate-100" },
  comentario: { icon: MessageSquare, label: "Comentário", color: "text-sky-600 bg-sky-50" },
  prazo: { icon: CalendarClock, label: "Prazo", color: "text-amber-600 bg-amber-50" },
  responsavel: { icon: UserCog, label: "Responsável", color: "text-violet-600 bg-violet-50" },
  bandeira: { icon: Flag, label: "Bandeira", color: "text-rose-600 bg-rose-50" },
  complexidade: { icon: Star, label: "Complexidade", color: "text-amber-600 bg-amber-50" },
};

export default function ActivityLog({ deal, refreshKey = 0 }) {
  const [logs, setLogs] = useState([]);

  const load = () =>
    base44.entities.OpportunityLog
      .filter({ deal_id: deal.id })
      .then(setLogs)
      .catch(() => setLogs([]));

  useEffect(() => { load(); }, [deal.id, refreshKey]);

  return (
    <div className="py-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground">Movimentações, comentários, prazos e responsáveis</span>
        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-primary text-white">{logs.length} registros</span>
      </div>
      {logs.length === 0 ? (
        <p className="text-center text-xs text-muted-foreground py-6">
          Nenhum registro ainda. As ações nesta ficha serão registradas automaticamente.
        </p>
      ) : (
        <div className="divide-y divide-border">
          {[...logs].reverse().map((l) => {
            const m = TYPE_META[l.type] || TYPE_META.movimentacao;
            const Icon = m.icon;
            return (
              <div key={l.id} className="py-2.5 flex items-start gap-3">
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${m.color}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm text-foreground">{l.description || m.label}</div>
                  <div className="text-[11px] text-muted-foreground">{m.label} · {l.author || "—"} · {formatDate(l.created_date)}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}