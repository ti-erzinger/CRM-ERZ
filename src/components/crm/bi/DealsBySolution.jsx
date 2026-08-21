import React, { useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { formatCurrency } from "@/lib/constants";

const PALETTE = ["#006341", "#00af66", "#0ea5e9", "#f59e0b", "#6366f1", "#8b5cf6", "#ec4899", "#14b8a6", "#f43f5e", "#84cc16"];

export default function DealsBySolution({ deals }) {
  const data = useMemo(() => {
    const map = new Map();
    for (const d of deals) {
      const k = d.solution || "Não definido";
      const cur = map.get(k) || { name: k, value: 0, count: 0 };
      cur.value += d.value || 0;
      cur.count += 1;
      map.set(k, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.value - a.value);
  }, [deals]);

  if (!data.length) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-muted-foreground">
        Nenhum negócio com solução definida.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={92}
          paddingAngle={2}
        >
          {data.map((d, i) => (
            <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }}
          formatter={(v, n) => [formatCurrency(v), n]}
        />
        <Legend
          wrapperStyle={{ fontSize: 10 }}
          iconSize={8}
          formatter={(v) => <span style={{ color: "hsl(var(--muted-foreground))" }}>{v}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}