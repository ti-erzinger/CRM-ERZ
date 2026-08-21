import React, { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { formatCurrency, formatValueShort } from "@/lib/constants";

const monthKey = (d) => `${new Date(d.created_date || d).getFullYear()}-${String(new Date(d.created_date || d).getMonth() + 1).padStart(2, "0")}`;
const monthLabel = (k) => { const [y, m] = k.split("-"); return `${m}/${y.slice(2)}`; };

export default function RevenueTimeline({ deals }) {
  const data = useMemo(() => {
    const map = new Map();
    for (const d of deals) {
      if (d.stage !== "venda" || !d.created_date) continue;
      const k = monthKey(d);
      const cur = map.get(k) || { month: k, value: 0, count: 0 };
      cur.value += d.value || 0;
      cur.count += 1;
      map.set(k, cur);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([_, v]) => ({ ...v, label: monthLabel(v.month) }));
  }, [deals]);

  if (!data.length) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-muted-foreground">
        Nenhuma venda fechada registrada ainda.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
        <XAxis dataKey="label" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
        <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => formatValueShort(v)} />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }}
          formatter={(v) => formatCurrency(v)}
          labelFormatter={(l) => `Mês: ${l}`}
        />
        <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#revGrad)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}