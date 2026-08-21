import React from "react";
import { Flag, AlertCircle } from "lucide-react";

/** Ícones de bandeira: prioridade, target e prazo vencido. */
export default function CardFlags({ isPriority, isTarget, isLate }) {
  if (!isPriority && !isTarget && !isLate) return null;
  return (
    <div className="flex items-center gap-1 shrink-0">
      {isPriority && <Flag title="Prioridade" className="w-4 h-4 text-slate-900 fill-slate-900" />}
      {isTarget && <Flag title="Target" className="w-4 h-4 text-slate-400" />}
      {isLate && <AlertCircle title="Prazo vencido" className="w-4 h-4 text-rose-500" />}
    </div>
  );
}