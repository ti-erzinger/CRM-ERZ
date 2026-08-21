import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { MIN_DAILY_HOURS, formatHours } from "@/lib/timesheet";
import { formatDate } from "@/lib/constants";

/** Prova real: soma de horas por dia, mínimo de 8,8h. */
export default function TimesheetProof({ totalsByDate }) {
  const days = Object.entries(totalsByDate).sort(([a], [b]) => (a < b ? 1 : -1));

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="px-5 py-3 border-b border-border flex items-center justify-between">
        <div>
          <h3 className="font-bold text-foreground">Prova real</h3>
          <p className="text-xs text-muted-foreground">Soma das horas por dia — mínimo de {formatHours(MIN_DAILY_HOURS)}h</p>
        </div>
        <span className="text-xs text-muted-foreground">{days.length} dia(s)</span>
      </div>
      {days.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted-foreground text-center">Nenhum apontamento lançado.</p>
      ) : (
        <div className="divide-y divide-border">
          {days.map(([date, total]) => {
            const ok = total >= MIN_DAILY_HOURS;
            const diff = Math.round((total - MIN_DAILY_HOURS) * 100) / 100;
            return (
              <div key={date} className="flex items-center justify-between px-5 py-2.5">
                <div className="flex items-center gap-2 text-sm">
                  {ok ? <CheckCircle2 className="w-4 h-4 text-primary" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
                  <span className="font-medium text-foreground">{formatDate(date)}</span>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className={ok ? "font-bold text-primary" : "font-bold text-amber-600"}>{formatHours(total)}h</span>
                  <span className="text-xs text-muted-foreground w-28 text-right">
                    {ok ? `+${formatHours(diff)}h acima` : `faltam ${formatHours(Math.abs(diff))}h`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}