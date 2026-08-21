import React from "react";

const COLS = "grid-cols-[1.6fr_48px_repeat(5,52px)_92px_92px_104px]";

/** Cabeçalho de linha dentro da tabela de custos — banda full-width separando os equipamentos de cada linha. */
export default function CostLineHeader({ line, index }) {
  return (
    <div className={`grid ${COLS} bg-primary/10 border-t-2 border-b border-primary/20`}>
      <div className="col-span-full px-3 py-2 flex items-baseline gap-2">
        <span className="text-[11px] font-black uppercase tracking-wider text-primary">
          {line.name || `Linha ${String(index + 1).padStart(2, "0")}`}
        </span>
        <span className="text-xs font-semibold text-foreground/80 truncate">{line.line_type}</span>
      </div>
    </div>
  );
}