import React from "react";
import { Loader2, Check } from "lucide-react";

/** Indicador discreto de salvamento automático. */
export default function AutoSaveBadge({ saving, savedAt }) {
  if (saving) return <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Loader2 className="w-3 h-3 animate-spin" /> Salvando...</span>;
  if (savedAt) return <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Check className="w-3 h-3 text-primary" /> Salvo automaticamente às {savedAt.toLocaleTimeString("pt-BR").slice(0, 5)}</span>;
  return <span className="text-xs text-muted-foreground">Salvamento automático ativo</span>;
}