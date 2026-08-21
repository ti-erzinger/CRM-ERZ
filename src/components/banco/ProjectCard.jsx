import React from "react";
import { Copy } from "lucide-react";

/** Cartão compacto e selecionável da lista de projetos do Banco. */
export default function ProjectCard({ project, selected, onSelect, onReplicate }) {
  const { deal, input, equipments } = project;
  const eqTypes = [...new Set(equipments.map((e) => e.equipment_type).filter(Boolean))];
  const maxEnv = Math.max(input.envelope_a || 0, input.envelope_l || 0, input.envelope_c || 0);

  return (
    <div
      onClick={() => onSelect(project)}
      className={`rounded-xl border bg-card overflow-hidden cursor-pointer transition-colors ${
        selected ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/40"
      }`}
    >
      <div className="p-4">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-primary truncate">{deal.company_name || "—"}</div>
        <div className="font-semibold text-foreground text-sm leading-snug mt-0.5">{deal.title}</div>
        <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5 flex-wrap">
          <span>{deal.code || "—"}</span>
          {input.layout_revision && <span>· Rev. {input.layout_revision}</span>}
        </div>

        {eqTypes.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {eqTypes.slice(0, 3).map((t) => (
              <span key={t} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold">{t}</span>
            ))}
            {eqTypes.length > 3 && <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-semibold">+{eqTypes.length - 3}</span>}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 text-[11px] border-t border-border pt-2.5 mt-2.5">
          <Info label="Segmento" value={input.client_segment} />
          <Info label="Peça" value={input.part_type} />
          <Info label="Envelope" value={maxEnv ? `${maxEnv} mm` : "—"} />
        </div>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onReplicate(project); }}
        className="w-full h-10 border-t border-border bg-primary/5 text-primary text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary hover:text-white transition-colors"
      >
        <Copy className="w-4 h-4" /> Replicar configuração
      </button>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground/70 truncate">{label}</div>
      <div className="font-semibold text-foreground truncate" title={value}>{value || "—"}</div>
    </div>
  );
}