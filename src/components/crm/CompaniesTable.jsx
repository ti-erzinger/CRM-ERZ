import React from "react";
import { Star, Building2 } from "lucide-react";
import {
  COMPANY_CATEGORIES, COMPANY_ORIGINS, formatCNPJ, formatPhone, initials,
} from "@/lib/constants";

const UNDEFINED = "Indefinido";

function Stars({ ranking }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          className={`w-3.5 h-3.5 ${n <= (ranking || 0) ? "fill-primary text-primary" : "text-muted-foreground/30"}`}
        />
      ))}
    </div>
  );
}

function Owner({ name }) {
  if (!name) return <span className="text-xs text-muted-foreground/60 italic">{UNDEFINED}</span>;
  return (
    <div className="flex items-center gap-2">
      <span className="w-7 h-7 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center shrink-0">
        {initials(name)}
      </span>
      <span className="text-xs font-medium text-foreground truncate">{name}</span>
    </div>
  );
}

function categoryLabel(key) {
  return COMPANY_CATEGORIES.find((c) => c.key === key)?.label || key || UNDEFINED;
}
function originLabel(key) {
  return COMPANY_ORIGINS.find((o) => o.key === key)?.label || key || UNDEFINED;
}

export default function CompaniesTable({ companies, onRowClick, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full text-sm min-w-[1400px]">
        <thead className="bg-card border-b border-border">
          <tr className="text-[10.5px] uppercase tracking-wider text-muted-foreground/80">
            <th className="text-left font-bold px-4 py-3">Nome</th>
            <th className="text-left font-bold px-4 py-3">CNPJ</th>
            <th className="text-left font-bold px-4 py-3">Razão Social</th>
            <th className="text-left font-bold px-4 py-3">Categoria</th>
            <th className="text-left font-bold px-4 py-3">Origem</th>
            <th className="text-left font-bold px-4 py-3">Setor</th>
            <th className="text-left font-bold px-4 py-3">Responsável</th>
            <th className="text-left font-bold px-4 py-3">Email</th>
            <th className="text-left font-bold px-4 py-3">Telefone</th>
            <th className="text-left font-bold px-4 py-3">Website</th>
            <th className="text-left font-bold px-4 py-3">Redes Sociais</th>
            <th className="text-left font-bold px-4 py-3">CEP</th>
            <th className="text-left font-bold px-4 py-3">País</th>
            <th className="text-left font-bold px-4 py-3">Ranking</th>
            <th className="text-right font-bold px-4 py-3">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {companies.map((c, idx) => (
            <tr
              key={c.id}
              className="hover:bg-muted/30 transition-colors cursor-pointer"
              onClick={() => onRowClick?.(c)}
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground/60 font-mono w-6">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-primary" />
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); onRowClick?.(c); }}
                    className="text-sm font-semibold text-primary hover:text-accent transition-colors text-left truncate max-w-[280px]"
                  >
                    {c.name}
                  </button>
                </div>
              </td>
              <td className="px-4 py-3 text-xs text-foreground/90 font-mono whitespace-nowrap">
                {c.cnpj ? formatCNPJ(c.cnpj) : <span className="text-muted-foreground/60 italic">{UNDEFINED}</span>}
              </td>
              <td className="px-4 py-3 text-xs text-foreground/80 truncate max-w-[220px]">
                {c.legal_name || <span className="text-muted-foreground/60 italic">{UNDEFINED}</span>}
              </td>
              <td className="px-4 py-3 text-xs text-foreground/90">{categoryLabel(c.category)}</td>
              <td className="px-4 py-3 text-xs text-muted-foreground">{originLabel(c.origin)}</td>
              <td className="px-4 py-3 text-xs text-foreground/80">{c.sector || <span className="text-muted-foreground/60 italic">{UNDEFINED}</span>}</td>
              <td className="px-4 py-3"><Owner name={c.owner} /></td>
              <td className="px-4 py-3 text-xs text-muted-foreground truncate max-w-[200px]">
                {c.email || <span className="italic">{UNDEFINED}</span>}
              </td>
              <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                {c.phone ? formatPhone(c.phone) : <span className="italic">{UNDEFINED}</span>}
              </td>
              <td className="px-4 py-3 text-xs text-muted-foreground">
                {c.website || <span className="italic">{UNDEFINED}</span>}
              </td>
              <td className="px-4 py-3 text-xs text-muted-foreground">
                {c.social_media || <span className="italic">{UNDEFINED}</span>}
              </td>
              <td className="px-4 py-3 text-xs text-muted-foreground">{c.postal_code || <span className="italic">{UNDEFINED}</span>}</td>
              <td className="px-4 py-3 text-xs text-muted-foreground">{c.country || "Brasil"}</td>
              <td className="px-4 py-3"><Stars ranking={c.ranking} /></td>
              <td className="px-4 py-3 text-right">
                <div className="inline-flex items-center gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit?.(c); }}
                    className="px-2 py-1 rounded-md text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                  >
                    Editar
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete?.(c); }}
                    className="px-2 py-1 rounded-md text-xs font-semibold text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    Excluir
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}