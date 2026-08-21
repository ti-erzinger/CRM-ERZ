import React from "react";
import { Star, Diamond } from "lucide-react";
import { PROJECT_ACTIVITY_STATUS, formatDate, initials } from "@/lib/constants";
import { laneDateField } from "@/lib/eaSort";
import CardFlags from "./CardFlags";

const todayStr = () => new Date().toISOString().slice(0, 10);

/** Cartão de oportunidade nas raias da Engenharia de Aplicação. */
export default function ProjectKanbanCard({ project, onClick, lane, compact = false }) {
  const st = PROJECT_ACTIVITY_STATUS.find((s) => s.key === project.activity_status);
  const today = todayStr();
  const field = laneDateField(lane);
  const layoutLate = field === "layout_date" && project.layout_date && project.layout_date < today;
  const costLate = field === "cost_date" && project.cost_date && project.cost_date < today;
  const isLate = layoutLate || costLate;
  const borderCls = isLate
    ? "border-rose-500"
    : project.is_priority
    ? "border-slate-900"
    : st?.cardBorder || "border-border";

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={`cursor-pointer rounded-xl border-2 ${borderCls} bg-card px-3 py-2.5 shadow-sm hover:shadow-md transition-all`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-foreground/80 font-mono truncate">
            {project.code || "—"}{project.revision ? ` · ${project.revision}` : ""}
          </span>
          <CardFlags isPriority={project.is_priority} isTarget={project.is_target} isLate={isLate} />
        </div>
        <div className="mt-1.5 font-heading font-bold text-sm text-foreground truncate">{project.company_name || "—"}</div>
        <div className="text-xs text-muted-foreground truncate">{project.title}</div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-2xl border-2 ${borderCls} bg-card p-4 shadow-sm hover:shadow-md transition-all`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-bold text-foreground/80 font-mono">
          {project.code || "—"}{project.revision ? ` · ${project.revision}` : ""}
        </span>
        <CardFlags isPriority={project.is_priority} isTarget={project.is_target} isLate={isLate} />
      </div>

      <div className="mt-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-heading font-bold text-base text-foreground truncate">{project.company_name || "—"}</div>
          <div className="text-xs text-muted-foreground line-clamp-2">{project.title}</div>
        </div>
        {project.manager && (
          <div className="text-center shrink-0">
            <div className="text-[10px] font-bold text-muted-foreground">{initials(project.manager)}</div>
            <div className="mt-0.5 w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center justify-center">
              {initials(project.manager)}
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Complexidade</span>
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${i <= (project.complexity || 0) ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30"}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <DateBox label="Entrega do Layout" value={project.layout_date} late={layoutLate} />
        <DateBox label="Entrega de Custos" value={project.cost_date} late={costLate} />
      </div>

      <div className="mt-3 pt-3 border-t border-border flex items-end justify-between gap-3">
        <div className="flex gap-4">
          <Resp label="Layout" name={project.resp_layout} />
          <Resp label="Dimens." name={project.resp_dimensionamento} />
          <Resp label="Custos" name={project.resp_custos} />
        </div>
        {project.complexity ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground shrink-0">
            <Diamond className="w-3 h-3" /> {project.complexity}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function DateBox({ label, value, late }) {
  return (
    <div className={`rounded-xl px-2.5 py-2 ${late ? "bg-rose-50 border border-rose-300" : "bg-muted/60"}`}>
      <div className={`text-[10px] font-bold uppercase tracking-wide ${late ? "text-rose-600" : "text-muted-foreground"}`}>
        {label}
      </div>
      <div className={`text-xs font-bold ${late ? "text-rose-700" : "text-foreground"}`}>
        {value ? formatDate(value) : "—"}
      </div>
    </div>
  );
}

function Resp({ label, name }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{label}</div>
      <div
        title={name || "Sem responsável"}
        className={`mt-1 w-8 h-8 rounded-full text-[11px] font-bold flex items-center justify-center ${
          name ? "bg-sky-100 text-sky-800" : "bg-muted text-muted-foreground/50 border border-dashed border-border"
        }`}
      >
        {name ? initials(name) : "—"}
      </div>
    </div>
  );
}