import React, { useEffect, useMemo, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Spinner } from "@/components/shared";
import { ClipboardList } from "lucide-react";
import { EQUIPMENT_TYPES, EQUIPMENT_MODELS, EQUIPMENT_COMPONENTS, GENERIC } from "@/lib/projectData";
import { loadCatalog } from "@/lib/equipmentCatalog";
import SheetList from "@/components/banco/fichas/SheetList";
import SheetEditor from "@/components/banco/fichas/SheetEditor";

/** Acervo Técnico — Fichas Técnicas: edita o catálogo de componentes, responsáveis e itens de proposta por equipamento. */
export default function FichasTecnicas() {
  const [loading, setLoading] = useState(true);
  const [sheets, setSheets] = useState([]);
  const [entries, setEntries] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const seededRef = useRef(false);

  const ensureSeed = async () => {
    if (seededRef.current) return;
    seededRef.current = true;
    const existing = await base44.entities.EquipmentSheet.list().catch(() => []);
    if (existing.length) return;
    const sheetRows = EQUIPMENT_TYPES.map((name, i) => ({
      name,
      models: JSON.stringify(EQUIPMENT_MODELS[name] || []),
      sort_order: i,
    }));
    const entryRows = [];
    EQUIPMENT_TYPES.forEach((name) => {
      const comps = EQUIPMENT_COMPONENTS[name] || GENERIC;
      comps.forEach((c, i) =>
        entryRows.push({
          equipment_type: name,
          component: c.component,
          question: c.question,
          resp: c.resp,
          default_answer: "",
          is_default: true,
          sort_order: i,
        })
      );
    });
    await Promise.all([
      base44.entities.EquipmentSheet.bulkCreate(sheetRows),
      base44.entities.EquipmentEntry.bulkCreate(entryRows),
    ]);
  };

  const load = async () => {
    const [shs, ents] = await Promise.all([
      base44.entities.EquipmentSheet.list().catch(() => []),
      base44.entities.EquipmentEntry.list().catch(() => []),
    ]);
    setSheets(shs.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)));
    setEntries(ents);
    setSelectedId((cur) => cur || shs[0]?.id || null);
    setLoading(false);
    // Atualiza o cache compartilhado (usado pela ficha do negócio) — invalida versão antiga.
    loadCatalog(true);
  };

  useEffect(() => {
    (async () => {
      try {
        await ensureSeed();
      } catch { /* ignore seed errors */ }
      await load();
    })();
  }, []);

  const counts = useMemo(() => {
    const m = {};
    for (const e of entries) m[e.equipment_type] = (m[e.equipment_type] || 0) + 1;
    const byId = {};
    for (const s of sheets) byId[s.id] = m[s.name] || 0;
    return byId;
  }, [entries, sheets]);

  const selected = useMemo(() => sheets.find((s) => s.id === selectedId) || null, [sheets, selectedId]);
  const selectedEntries = useMemo(
    () => (selected ? entries.filter((e) => e.equipment_type === selected.name) : []),
    [entries, selected]
  );

  const createSheet = async () => {
    const name = window.prompt("Nome do equipamento (ficha técnica):")?.trim();
    if (!name) return;
    const created = await base44.entities.EquipmentSheet.create({
      name, models: "[]", sort_order: sheets.length,
    });
    await load();
    setSelectedId(created.id);
  };

  const saveSheet = async (patch, entryDrafts) => {
    if (!selected) return;
    await base44.entities.EquipmentSheet.update(selected.id, patch);
    // entryDrafts === null significa que só atualiza o sheet (ex: dados de proposta)
    if (entryDrafts !== null && entryDrafts !== undefined) {
      await base44.entities.EquipmentEntry.deleteMany({ equipment_type: selected.name });
      if (entryDrafts.length) {
        await base44.entities.EquipmentEntry.bulkCreate(
          entryDrafts.map((e) => ({ ...e, equipment_type: selected.name, id: undefined }))
        );
      }
    }
    await load();
  };

  const deleteSheet = async () => {
    if (!selected) return;
    if (!window.confirm(`Excluir a ficha técnica "${selected.name}" e todos os seus itens?`)) return;
    await base44.entities.EquipmentEntry.deleteMany({ equipment_type: selected.name });
    await base44.entities.EquipmentSheet.delete(selected.id);
    setSelectedId(null);
    await load();
  };

  if (loading) return <Spinner label="Carregando fichas técnicas..." />;

  return (
    <div className="px-5 lg:px-8 py-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <ClipboardList className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="font-heading font-bold text-2xl text-foreground leading-none">Fichas Técnicas</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Defina os componentes, responsáveis, respostas padrão e itens de proposta de cada equipamento
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[300px_1fr] gap-5 items-start">
        <SheetList
          sheets={sheets}
          counts={counts}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onCreate={createSheet}
        />
        {selected ? (
          <SheetEditor
            sheet={selected}
            entries={selectedEntries}
            onSave={saveSheet}
            onDeleteSheet={deleteSheet}
          />
        ) : (
          <div className="rounded-2xl border border-border bg-card p-16 text-center text-muted-foreground">
            <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Selecione ou crie uma ficha técnica para editar.</p>
          </div>
        )}
      </div>
    </div>
  );
}