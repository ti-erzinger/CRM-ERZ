import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { LINE_TYPES, defaultLineName } from "@/lib/projectLines";
import SectionCard from "./SectionCard";
import LineEditor from "./LineEditor";
import PlantBlock from "./PlantBlock";

/** Item 2 — Linhas do projeto. Cada linha possui dados de entrada, produção e equipamentos próprios. */
export default function LinesSection({ dealId, project, setProject, locked, onChanged }) {
  const [lines, setLines] = useState([]);
  const [selected, setSelected] = useState(null);
  const [type, setType] = useState("");

  const load = () =>
    base44.entities.ProjectLine.filter({ deal_id: dealId })
      .then((r) => {
        const sorted = r.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
        setLines(sorted);
        setSelected((s) => (sorted.some((l) => l.id === s) ? s : sorted[0]?.id || null));
      })
      .catch(() => setLines([]));

  useEffect(() => { load(); }, [dealId]);

  const addLine = async () => {
    if (!type) return;
    const created = await base44.entities.ProjectLine.create({
      deal_id: dealId,
      name: defaultLineName(lines.length),
      line_type: type,
      sort_order: lines.length + 1,
    });
    setType("");
    await load();
    setSelected(created.id);
    onChanged?.();
  };

  const removeLine = async (id) => {
    if (!window.confirm("Excluir esta linha e seus equipamentos?")) return;
    const eqs = await base44.entities.ProjectEquipment.filter({ line_id: id }).catch(() => []);
    for (const e of eqs) await base44.entities.ProjectEquipment.delete(e.id);
    await base44.entities.ProjectLine.delete(id);
    setSelected(null);
    await load();
    onChanged?.();
  };

  const current = lines.find((l) => l.id === selected);

  return (
    <SectionCard
      index="2"
      title="Informações Técnicas"
      subtitle={`${lines.length} linha(s) · cada linha com produção e equipamentos próprios`}
      defaultOpen
      right={
        <div className="flex items-center gap-2">
          <select value={type} onChange={(e) => setType(e.target.value)} className="h-9 w-72 rounded-lg border border-border bg-card px-2 text-sm">
            <option value="">Selecione o tipo de linha</option>
            {LINE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <button onClick={addLine} disabled={locked} className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full bg-primary text-white text-sm font-semibold hover:bg-accent transition-colors disabled:opacity-60">
            <Plus className="w-4 h-4" /> Adicionar linha
          </button>
        </div>
      }
    >
      <div className="p-5 space-y-4">
        <PlantBlock form={project || {}} set={setProject} />
        {lines.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            Nenhuma linha cadastrada. Selecione o tipo de linha e clique em "Adicionar linha".
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {lines.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setSelected(l.id)}
                  className={`px-3 h-9 rounded-full text-sm font-semibold border transition-colors ${
                    l.id === selected ? "bg-primary text-white border-primary" : "bg-card text-foreground border-border hover:border-primary/50"
                  }`}
                >
                  {l.name || "Linha"} — {l.line_type}
                </button>
              ))}
            </div>
            {current && (
              <LineEditor
                key={current.id}
                line={current}
                project={project}
                onChanged={() => { load(); onChanged?.(); }}
                onDelete={() => removeLine(current.id)}
              />
            )}
          </>
        )}
      </div>
    </SectionCard>
  );
}