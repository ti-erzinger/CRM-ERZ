import React from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";
import { PROJECT_STATUS } from "@/lib/constants";
import { sortLaneCards } from "@/lib/eaSort";
import ProjectKanbanCard from "./ProjectKanbanCard";

export default function ProjectsKanban({ projects, onMove, onOpen, onAddInStage, compact = false }) {
  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) return;
    const proj = projects.find((p) => p.id === draggableId);
    if (!proj) return;
    onMove(proj, destination.droppableId);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-4 min-w-max pb-4">
        {PROJECT_STATUS.map((lane) => {
          const list = sortLaneCards(projects.filter((p) => p.status === lane.key), lane.key);
          return (
            <Droppable key={lane.key} droppableId={lane.key}>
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
                      <span className={`w-2.5 h-2.5 rounded-full ${lane.accent}`} />
                      <span className="font-bold text-xs uppercase tracking-wider text-foreground">{lane.label}</span>
                      <span className="ml-auto text-xs font-semibold text-muted-foreground">{list.length}</span>
                    </div>
                    <div className="pl-4.5 text-xs text-muted-foreground">
                      {list.length} {list.length === 1 ? "projeto" : "projetos"}
                    </div>
                  </div>

                  <div className="space-y-2.5 min-h-[80px]">
                    {list.map((p, idx) => (
                      <Draggable key={p.id} draggableId={p.id} index={idx}>
                        {(prov) => (
                          <div ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps}>
                            <ProjectKanbanCard project={p} lane={lane.key} compact={compact} onClick={() => onOpen(p)} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {!list.length && !snapshot.isDraggingOver && (
                      <div className="text-xs text-muted-foreground/50 text-center py-6 border border-dashed border-border rounded-xl">
                        Arraste cards para cá
                      </div>
                    )}
                    <button
                      onClick={() => onAddInStage(lane.key)}
                      className="w-full py-2 rounded-xl border border-dashed border-border text-xs text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adicionar projeto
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