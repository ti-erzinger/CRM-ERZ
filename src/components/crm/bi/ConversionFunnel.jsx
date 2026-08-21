import React, { useMemo } from "react";

const STAGES = [
  { key: "leads", label: "Leads no funil", color: "#94a3b8" },
  { key: "negociacao_final", label: "Em negociação", color: "#f59e0b" },
  { key: "venda", label: "Ganhos", color: "#00af66" },
];

export default function ConversionFunnel({ deals, leads }) {
  const counts = useMemo(() => ({
    leads: leads?.length || 0,
    negociacao_final: deals.filter((d) => ["negociacao_final", "forecast", "venda"].includes(d.stage)).length,
    venda: deals.filter((d) => d.stage === "venda").length,
  }), [deals, leads]);

  const max = Math.max(1, counts.leads);
  const rows = STAGES.map((s) => ({ ...s, value: counts[s.key], pct: Math.round((counts[s.key] / max) * 100) }));

  return (
    <div className="space-y-3">
      {rows.map((r, i) => {
        const conv = i === 0 ? 100 : rows[0].value ? Math.round((r.value / rows[0].value) * 100) : 0;
        return (
          <div key={r.key}>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-foreground">{r.label}</span>
              <span className="text-muted-foreground">{r.value} · <span className="font-semibold text-foreground">{conv}%</span></span>
            </div>
            <div className="h-7 rounded-lg bg-muted/40 overflow-hidden">
              <div
                className="h-full rounded-lg flex items-center justify-end pr-3 text-[10px] font-bold text-white transition-all"
                style={{ width: `${Math.max(r.pct, 6)}%`, backgroundColor: r.color }}
              >
                {r.value > 0 && r.pct > 18 && r.value}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}