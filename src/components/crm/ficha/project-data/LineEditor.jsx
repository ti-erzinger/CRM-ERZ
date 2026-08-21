import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import useAutoSave from "@/hooks/useAutoSave";
import AutoSaveBadge from "./AutoSaveBadge";
import { base44 } from "@/api/base44Client";
import { LINE_TYPES } from "@/lib/projectLines";
import useEquipmentCatalog from "@/hooks/useEquipmentCatalog";
import LineScopeSection from "./LineScopeSection";
import InputDataSection from "./InputDataSection";
import ProductionSection from "./ProductionSection";
import EquipmentSection from "./EquipmentSection";

/** Editor de uma linha do projeto: dados de entrada, produção e equipamentos próprios. */
export default function LineEditor({ line, project, onChanged, onDelete }) {
  const [form, setForm] = useState(line);
  const [equipments, setEquipments] = useState([]);
  const { defaultSpecsFor } = useEquipmentCatalog();
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const loadEquipments = () =>
    base44.entities.ProjectEquipment.filter({ line_id: line.id })
      .then((r) => setEquipments(r.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))))
      .catch(() => setEquipments([]));

  useEffect(() => { setForm(line); loadEquipments(); }, [line.id]);

  const persist = async () => {
    const payload = { ...form };
    ["id", "created_date", "updated_date", "created_by_id"].forEach((k) => delete payload[k]);
    await base44.entities.ProjectLine.update(line.id, payload);
    onChanged?.();
  };

  const { saving, savedAt } = useAutoSave(form, persist);

  const addEquipment = async (equipment_type) => {
    const specs = defaultSpecsFor(equipment_type);
    await base44.entities.ProjectEquipment.create({
      deal_id: line.deal_id,
      line_id: line.id,
      equipment_type,
      quantity: 1,
      specs: JSON.stringify(specs),
      optional_items: "[]",
      sort_order: equipments.length + 1,
    });
    loadEquipments();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-muted/20 p-4">
        <div className="w-40">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Nome</label>
          <input
            value={form.name || ""}
            onChange={(e) => set("name", e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm"
          />
        </div>
        <div className="flex-1 min-w-[260px]">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Tipo de linha</label>
          <select
            value={form.line_type || ""}
            onChange={(e) => set("line_type", e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm"
          >
            {LINE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="pb-2"><AutoSaveBadge saving={saving} savedAt={savedAt} /></div>
        <button
          onClick={onDelete}
          className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full border border-border text-sm font-semibold text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="w-4 h-4" /> Excluir
        </button>
      </div>

      <LineScopeSection form={form} set={set} project={project} />
      <InputDataSection form={form} set={set} />
      <ProductionSection form={form} set={set} />
      <EquipmentSection
        items={equipments}
        onAdd={addEquipment}
        onSaveItem={async (id, patch) => { await base44.entities.ProjectEquipment.update(id, patch); loadEquipments(); }}
        onDeleteItem={async (id) => { await base44.entities.ProjectEquipment.delete(id); loadEquipments(); }}
      />
    </div>
  );
}