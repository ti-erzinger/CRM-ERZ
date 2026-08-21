import React, { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, LabelList } from "recharts";
import { DEAL_STAGES, formatValueShort, formatCurrency } from "@/lib/constants";

const COLORS = ["#94a3b8", "#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#8b5cf6", "#059669", "#f43f5e"];

export default function FunnelByStage({ deals }) {
  const data = useMemo(() => {
    return DEAL_STAGES.map((stage) => {
      const list = deals.filter((d) => d.stage === stage.key);
      return {
        key: stage.key,
        label: stage.label,
        count: list.length,
        value: list.reduce((s, d) => s + (d.value || 0), 0),
      };
    });
  }, [deals]);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 16, right: 8, left: -8, bottom: 32 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
        <XAxis
          dataKey="label"
          angle={-25}
          textAnchor="end"
          interval={0}
          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
          height={48}
        />
        <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => formatValueShort(v)} />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }}
          formatter={(v, n) => n === "value" ? formatCurrency(v) : v}
        />
        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={d.key} fill={COLORS[i % COLORS.length]} />
          ))}
          <LabelList dataKey="count" position="top" style={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}