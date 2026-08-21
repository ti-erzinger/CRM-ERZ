import React, { useMemo } from "react";
import { Building2 } from "lucide-react";
import { formatCurrency } from "@/lib/constants";

export default function TopCompanies({ deals }) {
  const data = useMemo(() => {
    const map = new Map();
    for (const d of deals) {
      const key = d.company_name || "Sem empresa";
      const cur = map.get(key) || { name: key, value: 0, count: 0 };
      cur.value += d.value || 0;
      cur.count += 1;
      map.set(key, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [deals]);

  if (!data.length) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-muted-foreground">
        Nenhum negócio vinculado a empresas ainda.
      </div>
    );
  }

  const max = data[0].value || 1;

  return (
    <div className="space-y-3">
      {data.map((c, i) => (
        <div key={c.name} className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-foreground truncate">{c.name}</span>
              <span className="text-sm font-bold text-foreground shrink-0">{formatCurrency(c.value)}</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${(c.value / max) * 100}%` }} />
              </div>
              <span className="text-[10px] text-muted-foreground shrink-0">{c.count} negócios</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}