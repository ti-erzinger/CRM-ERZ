import React, { useMemo, useState } from "react";
import { Search, Plus, ClipboardList } from "lucide-react";

/** Lista de fichas técnicas à esquerda — seleção + criação de nova ficha. */
export default function SheetList({ sheets, counts, selectedId, onSelect, onCreate }) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return [...sheets]
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      .filter((sh) => !s || sh.name.toLowerCase().includes(s));
  }, [sheets, q]);

  return (
    <div className="space-y-3">
      <button
        onClick={onCreate}
        className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-accent transition-colors"
      >
        <Plus className="w-4 h-4" /> Nova ficha técnica
      </button>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar equipamento..."
          className="w-full h-10 pl-10 pr-3 rounded-xl border border-border bg-card text-sm"
        />
      </div>

      <div className="space-y-2 lg:max-h-[calc(100vh-260px)] lg:overflow-y-auto lg:pr-1">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <ClipboardList className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Nenhuma ficha encontrada.</p>
          </div>
        ) : (
          filtered.map((sh) => {
            const active = selectedId === sh.id;
            return (
              <button
                key={sh.id}
                onClick={() => onSelect(sh.id)}
                className={`w-full text-left rounded-xl border px-3.5 py-3 transition-colors ${
                  active ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <div className="font-semibold text-sm text-foreground truncate">{sh.name}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {counts[sh.id] || 0} {counts[sh.id] === 1 ? "item" : "itens"}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}