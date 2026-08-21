import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Maximize2, X, ExternalLink, Copy, FolderOpen } from "lucide-react";

/** Painel de prévia do projeto selecionado — layout grande, lista de equipamentos, maximizar e link para a ficha. */
export default function ProjectPreview({ project, onReplicate }) {
  const [maximized, setMaximized] = useState(false);

  if (!project) {
    return (
      <div className="rounded-2xl border border-border bg-card h-[70vh] flex flex-col items-center justify-center text-muted-foreground">
        <FileText className="w-10 h-10 mb-3 opacity-30" />
        <p className="text-sm">Selecione um projeto para visualizar o layout</p>
      </div>
    );
  }

  const { deal, input, equipments } = project;

  return (
    <>
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {/* Cabeçalho */}
        <div className="px-5 py-4 border-b border-border">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-primary truncate">{deal.company_name}</div>
              <div className="font-heading font-bold text-foreground text-lg leading-tight">{deal.title}</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {deal.code}
                {input.layout_revision && ` · Rev. ${input.layout_revision}`}
                {input.layout_date && ` · ${formatDate(input.layout_date)}`}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => setMaximized(true)} className="h-9 px-3 rounded-lg border border-border text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-muted/50">
                <Maximize2 className="w-4 h-4" /> Maximizar
              </button>
              <Link
                to={`/crm/negocio/${deal.id}?ro=1`}
                className="h-9 px-3 rounded-lg border border-border text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-muted/50"
                title="Abrir ficha da oportunidade (somente visualização)"
              >
                <FolderOpen className="w-4 h-4" /> Ficha
              </Link>
            </div>
          </div>
        </div>

        {/* Prévia do layout */}
        <div className="relative bg-muted/30 h-[55vh]">
          {input.layout_file_url ? (
            <iframe src={input.layout_file_url} title="Layout" className="w-full h-full" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
              <FileText className="w-10 h-10 mb-2 opacity-40" />
              <span className="text-sm">Sem layout anexado</span>
            </div>
          )}
          {input.layout_file_url && (
            <a
              href={input.layout_file_url}
              target="_blank"
              rel="noreferrer"
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/70 text-white text-xs font-semibold hover:bg-black/90"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Abrir PDF
            </a>
          )}
        </div>

        {/* Lista de equipamentos */}
        <div className="px-5 py-4 border-t border-border">
          <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-2">Equipamentos ({equipments.length})</div>
          {equipments.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum equipamento cadastrado.</p>
          ) : (
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {equipments.map((eq) => (
                <div key={eq.id} className="flex items-center justify-between text-sm py-1.5 border-b border-border/50 last:border-0">
                  <div className="min-w-0">
                    <div className="font-medium text-foreground truncate">{eq.equipment_type}</div>
                    {eq.model && <div className="text-xs text-muted-foreground truncate">{eq.model}</div>}
                  </div>
                  <div className="text-xs font-semibold text-muted-foreground shrink-0 ml-2">Qtd: {eq.quantity || 1}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ação */}
        <div className="px-5 py-4 border-t border-border">
          <button
            onClick={onReplicate}
            className="w-full h-11 rounded-xl bg-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-accent transition-colors"
          >
            <Copy className="w-4 h-4" /> Replicar configuração
          </button>
        </div>
      </div>

      {/* Overlay de maximização */}
      {maximized && (
        <div className="fixed inset-0 z-50 bg-black/80 flex flex-col">
          <div className="flex items-center justify-between gap-3 px-5 py-3 bg-sidebar text-white">
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-wider text-sidebar-foreground/70 truncate">{deal.company_name}</div>
              <div className="font-heading font-bold truncate">{deal.title} {deal.code && `· ${deal.code}`}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {input.layout_file_url && (
                <a href={input.layout_file_url} target="_blank" rel="noreferrer" className="h-9 px-3 rounded-lg bg-white/10 text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-white/20">
                  <ExternalLink className="w-4 h-4" /> Abrir PDF
                </a>
              )}
              <Link to={`/crm/negocio/${deal.id}?ro=1`} className="h-9 px-3 rounded-lg bg-white/10 text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-white/20">
                <FolderOpen className="w-4 h-4" /> Ficha
              </Link>
              <button onClick={() => setMaximized(false)} className="h-9 w-9 rounded-lg bg-white/10 text-white inline-flex items-center justify-center hover:bg-white/20">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 bg-muted/20 p-4 min-h-0">
            {input.layout_file_url ? (
              <iframe src={input.layout_file_url} title="Layout" className="w-full h-full rounded-lg" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/60">Sem layout anexado</div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function formatDate(d) {
  try { return new Date(d + "T00:00").toLocaleDateString("pt-BR"); } catch { return ""; }
}