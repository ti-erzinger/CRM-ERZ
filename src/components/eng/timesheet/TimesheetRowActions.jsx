import React from "react";
import { Copy, ClipboardPaste, Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";

/** Ações de uma linha — trilha fixa à esquerda, fora da tabela. */
export default function TimesheetRowActions({ onCopy, onPaste, onDuplicate, onDelete, onMoveUp, onMoveDown, canPaste, canMoveUp, canMoveDown }) {
  return (
    <div className="h-10 flex items-center gap-0.5 px-1 border-b border-border">
      <IconBtn title="Mover para cima" onClick={onMoveUp} disabled={!canMoveUp}><ChevronUp className="w-3.5 h-3.5" /></IconBtn>
      <IconBtn title="Mover para baixo" onClick={onMoveDown} disabled={!canMoveDown}><ChevronDown className="w-3.5 h-3.5" /></IconBtn>
      <IconBtn title="Copiar linha" onClick={onCopy}><Copy className="w-3.5 h-3.5" /></IconBtn>
      <IconBtn title="Colar abaixo desta linha" onClick={onPaste} disabled={!canPaste}><ClipboardPaste className="w-3.5 h-3.5" /></IconBtn>
      <IconBtn title="Duplicar abaixo" onClick={onDuplicate}><Plus className="w-3.5 h-3.5" /></IconBtn>
      <IconBtn title="Excluir linha" onClick={onDelete} danger><Trash2 className="w-3.5 h-3.5" /></IconBtn>
    </div>
  );
}

function IconBtn({ onClick, title, children, disabled, danger }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`p-1 rounded hover:bg-muted disabled:opacity-25 ${danger ? "text-rose-600" : "text-muted-foreground"}`}
    >
      {children}
    </button>
  );
}