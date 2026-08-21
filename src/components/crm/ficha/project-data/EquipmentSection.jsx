import React, { useState } from "react";
import { Plus } from "lucide-react";
import useEquipmentCatalog from "@/hooks/useEquipmentCatalog";
import EquipmentCard from "./EquipmentCard";
import SectionCard from "./SectionCard";

export default function EquipmentSection({ items, onAdd, onSaveItem, onDeleteItem, index = "2.3" }) {
  const [type, setType] = useState("");
  const { types } = useEquipmentCatalog();

  const add = async () => {
    if (!type) return;
    await onAdd(type);
    setType("");
  };

  return (
    <SectionCard
      index={index}
      title="Seleção dos equipamentos"
      subtitle={`${items.length} equipamento(s) · vinculados a custos, proposta e preço de venda`}
      right={
        <div className="flex items-center gap-2">
          <select value={type} onChange={(e) => setType(e.target.value)} className="h-9 w-56 rounded-lg border border-border bg-card px-2 text-sm">
            <option value="">{types.length ? "Selecione o equipamento" : "Carregando fichas..."}</option>
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <button onClick={add} disabled={!type} className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full bg-primary text-white text-sm font-semibold hover:bg-accent transition-colors disabled:opacity-60">
            <Plus className="w-4 h-4" /> Adicionar
          </button>
        </div>
      }
    >
      <div className="p-5 space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            Nenhum equipamento selecionado. Adicione os equipamentos contidos na oportunidade.
          </p>
        ) : (
          items.map((it) => (
            <EquipmentCard
              key={it.id}
              item={it}
              onSave={(patch) => onSaveItem(it.id, patch)}
              onDelete={() => onDeleteItem(it.id)}
            />
          ))
        )}
      </div>
    </SectionCard>
  );
}