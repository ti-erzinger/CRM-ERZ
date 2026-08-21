import React from "react";
import { Link } from "react-router-dom";
import { Settings, ArrowUp, ArrowDown } from "lucide-react";

/** Sidebar de seleção e ordenação dos itens de catálogo que compõem a proposta. */
export default function ItemPicker({ templates, selectedKeys, onToggle, onMove }) {
  const ordered = [...templates].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

  return (
    <div className="rounded-2xl border border-border bg-card p-3 space-y-1 lg:sticky lg:top-4">
      <div className="flex items-center justify-between px-1 pb-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Itens do catálogo</div>
        <Link to="/configuracoes" className="text-[11px] text-primary inline-flex items-center gap-1 hover:underline">
          <Settings className="w-3 h-3" /> Gerenciar
        </Link>
      </div>

      {ordered.length === 0 && (
        <p className="px-1 py-2 text-xs text-muted-foreground">
          Nenhum modelo cadastrado. Adicione modelos em Configurações → Modelos de proposta.
        </p>
      )}

      {ordered.map((t, idx) => {
        const checked = selectedKeys.includes(t.key);
        return (
          <div key={t.id} className="flex items-start gap-1 px-2 py-1.5 rounded-lg hover:bg-muted/30">
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggle(t.key)}
              className="mt-0.5 accent-[#006341]"
            />
            <div
              className="flex-1 min-w-0 cursor-pointer"
              onClick={() => onToggle(t.key)}
            >
              <div className="text-xs font-semibold text-foreground truncate">{t.title}</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{t.category}</div>
            </div>
            {onMove && (
              <div className="flex flex-col shrink-0 -mr-1">
                <button
                  onClick={() => onMove(t.id, -1)}
                  disabled={idx === 0}
                  title="Mover para cima"
                  className="p-0.5 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 disabled:opacity-25"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  onClick={() => onMove(t.id, 1)}
                  disabled={idx === ordered.length - 1}
                  title="Mover para baixo"
                  className="p-0.5 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 disabled:opacity-25"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}