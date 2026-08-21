import React from "react";
import { Draggable } from "@hello-pangea/dnd";
import { AlertTriangle, Building2, Calendar, Receipt } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/constants";

// Card indica alerta quando a data de fechamento é passada e o negócio não foi ganho
function isLate(deal) {
  if (!deal.expected_close_date) return false;
  if (["venda", "perdido"].includes(deal.stage)) return false;
  return new Date(deal.expected_close_date) < new Date(new Date().toDateString());
}

export default function DealCard({ deal, index = 0, onClick }) {
  const late = isLate(deal);
  return (
    <Draggable draggableId={deal.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={`group relative rounded-xl border bg-white border-border p-3.5 cursor-pointer transition-all ${
            snapshot.isDragging
              ? "shadow-2xl ring-2 ring-primary/40 rotate-1"
              : "hover:shadow-md hover:border-primary/30"
          }`}
        >
          {late && (
            <div
              className="absolute top-2.5 right-2.5 text-rose-500"
              title="Data de fechamento expirada"
            >
              <AlertTriangle className="w-4 h-4" />
            </div>
          )}
          <div className="font-semibold text-sm text-foreground leading-snug mb-1.5 line-clamp-2 pr-6">
            {deal.title}
          </div>
          {deal.company_name && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
              <Building2 className="w-3 h-3" />
              <span className="truncate">{deal.company_name}</span>
            </div>
          )}
          {deal.value != null && (
            <div className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-muted-foreground" />
              {formatCurrency(deal.value)}
            </div>
          )}
          <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-border/60">
            {deal.owner ? (
              <span className="text-[11px] text-muted-foreground">{deal.owner}</span>
            ) : (
              <span />
            )}
            {deal.expected_close_date && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Calendar className="w-3 h-3" />
                {formatDate(deal.expected_close_date)}
              </span>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}