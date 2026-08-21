import React, { useState } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { parseSpecs } from "@/lib/projectData";
import useEquipmentCatalog from "@/hooks/useEquipmentCatalog";

export default function EquipmentCard({ item, onSave, onDelete }) {
  const [open, setOpen] = useState(false);
  const [model, setModel] = useState(item.model || "");
  const [quantity, setQuantity] = useState(item.quantity ?? 1);
  const [notes, setNotes] = useState(item.notes || "");
  const [specs, setSpecs] = useState(parseSpecs(item.specs));
  const [optional, setOptional] = useState(() => {
    try { return new Set(JSON.parse(item.optional_items || "[]")); } catch { return new Set(); }
  });
  const [saving, setSaving] = useState(false);
  const { modelsFor, componentsFor } = useEquipmentCatalog();

  const toggleOptional = (component) =>
    setOptional((s) => { const n = new Set(s); n.has(component) ? n.delete(component) : n.add(component); return n; });

  // Snapshot congelado da ficha técnica no momento em que a revisão foi salva (vazio = catálogo ao vivo).
  let snap = null;
  try { if (item.components_snapshot) snap = JSON.parse(item.components_snapshot); } catch { snap = null; }
  const hasSnap = snap && Array.isArray(snap.components);
  const comps = hasSnap ? snap.components : componentsFor(item.equipment_type);
  const models = hasSnap && Array.isArray(snap.models) ? snap.models : modelsFor(item.equipment_type);
  const answered = comps.filter((c) => specs[c.component]).length;

  const save = async () => {
    setSaving(true);
    try { await onSave({ model, quantity: Number(quantity) || 1, notes, specs: JSON.stringify(specs), optional_items: JSON.stringify([...optional]) }); } finally { setSaving(false); }
  };

  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 bg-muted/30">
        <button type="button" onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 min-w-0 flex-1 text-left">
          <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
          <div className="min-w-0">
            <div className="font-semibold text-sm text-foreground truncate">{item.equipment_type}</div>
            <div className="text-xs text-muted-foreground truncate">
              {model || "Modelo não definido"} · {answered}/{comps.length} entradas
            </div>
          </div>
        </button>
        <button onClick={onDelete} className="p-2 text-muted-foreground hover:text-destructive transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {open && (
        <div className="p-4 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <Label>Modelo / configuração</Label>
              {models.length ? (
                <select value={model} onChange={(e) => setModel(e.target.value)} className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm">
                  <option value="">Selecione</option>
                  {models.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              ) : (
                <input value={model} onChange={(e) => setModel(e.target.value)} className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm" />
              )}
            </div>
            <div>
              <Label>Quantidade</Label>
              <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm" />
            </div>
            <div>
              <Label>Observações adicionais</Label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm" />
            </div>
          </div>

          <div className="rounded-lg border border-border overflow-hidden">
            <div className="grid grid-cols-[1.1fr_1.4fr_60px_1.2fr_40px] gap-2 px-3 py-2 bg-primary/10 text-[11px] font-bold uppercase tracking-wider text-primary">
              <span>Componente</span><span>Entrada</span><span>Resp.</span><span>Saída / dimensionamento</span><span title="Mostrar custo separado nos Custos" className="text-center">Custo</span>
            </div>
            {comps.map((c) => (
              <div key={c.component} className="grid grid-cols-[1.1fr_1.4fr_60px_1.2fr_40px] gap-2 px-3 py-2 border-t border-border items-center">
                <span className="text-xs font-semibold text-foreground">{c.component}</span>
                <span className="text-xs text-muted-foreground">{c.question}</span>
                <span className={`text-[11px] font-bold ${c.resp === "E.A" ? "text-orange-600" : "text-primary"}`}>{c.resp}</span>
                <input
                  value={specs[c.component] || ""}
                  onChange={(e) => setSpecs((s) => ({ ...s, [c.component]: e.target.value }))}
                  className="h-8 w-full rounded-md border border-border bg-card px-2 text-xs"
                  placeholder="Resposta"
                />
                <input
                  type="checkbox"
                  checked={optional.has(c.component)}
                  onChange={() => toggleOptional(c.component)}
                  title="Mostrar custo separado nos Custos"
                  className="h-4 w-4 accent-primary mx-auto"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button onClick={save} disabled={saving} className="px-4 h-9 rounded-full bg-primary text-white text-sm font-semibold hover:bg-accent transition-colors disabled:opacity-60">
              {saving ? "Salvando..." : "Salvar equipamento"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Label({ children }) {
  return <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{children}</label>;
}