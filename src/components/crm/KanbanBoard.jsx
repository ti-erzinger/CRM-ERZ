import React, { useState } from "react";
import { Link } from "react-router-dom";
import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import { Plus, AlertTriangle } from "lucide-react";
import { formatCurrency } from "@/lib/constants";
import useFunnel from "@/hooks/useFunnel";
import DealCard from "./DealCard";

export default function KanbanBoard({ deals, onMove, onOpen, onAddInStage }) {
  const [draggingId, setDraggingId] = useState(null);
  const { stages, loading } = useFunnel();

  const onDragStart = (start) => setDraggingId(start.draggableId);
  const onDragEnd = async (result) => {
    setDraggingId(null);
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;
    const deal = deals.find((d) => d.id === draggableId);
    if (!deal) return;
    onMove(deal, destination.droppableId);
  };

  if (loading) {
    return <div className="text-sm text-muted-foreground py-10 text-center">Carregando funil…</div>;
  }

  if (!stages.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <AlertTriangle className="w-10 h-10 text-amber-500 mb-3" />
        <h3 className="font-heading font-bold text-foreground">Nenhum funil cadastrado</h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-md">
          Crie um funil em Configurações para que o Kanban exiba as etapas dinâmicas.
        </p>
        <Link
          to="/configuracoes"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-accent transition-colors"
        >
          Ir para Configurações
        </Link>
      </div>
    );
  }

  return (
    <DragDropContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="flex gap-4 min-w-max pb-4">
        {stages.map((stage) => {
          const stageKey = stage.key || stage.label;
          const list = deals.filter((d) => d.stage === stageKey);
          const total = list.reduce((s, d) => s + (d.value || 0), 0);
          return (
            <Droppable key={stageKey} droppableId={stageKey}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`w-72 shrink-0 rounded-2xl p-2 transition-colors ${
                    snapshot.isDraggingOver ? "bg-primary/5 ring-2 ring-primary/30" : "bg-slate-100/70"
                  }`}
                >
                  <div className="px-2 py-2 mb-2">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary/70" />
                      <span className="font-bold text-xs uppercase tracking-wider text-foreground">
                        {stage.label}
                      </span>
                      {stage.pct != null && (
                        <span className="ml-auto text-xs font-bold text-primary">{stage.pct}%</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 pl-4.5 text-xs text-muted-foreground">
                      <span>{list.length} negócios</span>
                      <span className="text-muted-foreground/50">·</span>
                      <span className="font-medium">{formatCurrency(total)}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 min-h-[80px]">
                    {list.map((d, idx) => (
                      <DealCard key={d.id} deal={d} index={idx} onClick={() => onOpen(d)} />
                    ))}
                    {provided.placeholder}
                    {!list.length && !snapshot.isDraggingOver && (
                      <div className="text-xs text-muted-foreground/50 text-center py-6 border border-dashed border-border rounded-xl">
                        Arraste cards para cá
                      </div>
                    )}
                    <button
                      onClick={() => onAddInStage(stageKey)}
                      className="w-full py-2 rounded-xl border border-dashed border-border text-xs text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adicionar negócio
                    </button>
                  </div>
                </div>
              )}
            </Droppable>
          );
        })}
      </div>
    </DragDropContext>
  );
}