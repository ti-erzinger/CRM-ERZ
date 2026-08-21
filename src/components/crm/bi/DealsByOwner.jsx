import React, { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { formatCurrency } from "@/lib/constants";

const COLORS = ["#006341", "#00af66", "#00c389", "#0ea5e9", "#f59e0b", "#8b5cf6", "#ec4899"];

export default function DealsByOwner({ deals }) {
  const data = useMemo(() => {
    const map = new Map();
    for (const d of deals) {
      if (["venda", "perdido"].includes(d.stage)) continue;
      const k = d.owner || "Sem responsável";
      const cur = map.get(k) || { name: k, value: 0, count: 0 };
      cur.value += d.value || 0;
      cur.count += 1;
      map.set(k, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.value - a.value).slice(0, 8);
  }, [deals]);

  if (!data.length) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-muted-foreground">
        Nenhum vendedor com pipeline ativo.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
        <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}k`} />
        <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} width={120} />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }}
          formatter={(v) => formatCurrency(v)}
        />
        <Bar dataKey="value" radius={[0, 6, 6, 0]}>
          {data.map((d, i) => (
            <Cell key={d.name} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}