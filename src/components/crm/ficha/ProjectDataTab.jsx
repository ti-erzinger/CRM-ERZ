import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Spinner } from "@/components/shared";
import { LAYOUT_CHECKLIST, COST_CHECKLIST, parseJson } from "@/lib/projectChecklists";
import ProjectInfoSection from "./project-data/ProjectInfoSection";
import LinesSection from "./project-data/LinesSection";
import ChecklistSection from "./project-data/ChecklistSection";
import ReadinessPanel from "./project-data/ReadinessPanel";
import LayoutFileUpload from "./project-data/LayoutFileUpload";
import RevisionBar from "./project-data/RevisionBar";
import RevisionHistory from "./project-data/RevisionHistory";
import AutoSaveBadge from "./project-data/AutoSaveBadge";
import useAutoSave from "@/hooks/useAutoSave";
import useProjectRevisions from "@/hooks/useProjectRevisions";
import useEquipmentCatalog from "@/hooks/useEquipmentCatalog";
import { evPending, eaPending } from "@/lib/projectReadiness";

/** Aba "Dados do Projeto" — salvamento automático + emissão de revisões (00, 01, ...). */
export default function ProjectDataTab({ deal, author: authorProp }) {
  const [record, setRecord] = useState(null);
  const [form, setForm] = useState(null);
  const [lines, setLines] = useState([]);
  const [equipments, setEquipments] = useState([]);

  const author = authorProp || "Sistema";
  const { revisions, current, locked, busy, saveRevision, reopen } = useProjectRevisions(deal, author);
  // Carrega o catálogo de Fichas Técnicas (para validação de prontidão em tempo real).
  useEquipmentCatalog();

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const loadReadiness = async () => {
    const [lns, eqs] = await Promise.all([
      base44.entities.ProjectLine.filter({ deal_id: deal.id }).catch(() => []),
      base44.entities.ProjectEquipment.filter({ deal_id: deal.id }).catch(() => []),
    ]);
    setLines(lns);
    const lineIds = new Set(lns.map((l) => l.id));
    setEquipments(eqs.filter((e) => e.line_id && lineIds.has(e.line_id)));
  };

  useEffect(() => {
    base44.entities.ProjectInputData.filter({ deal_id: deal.id })
      .then((r) => { setRecord(r[0] || null); setForm(r[0] || { deal_id: deal.id }); })
      .catch(() => { setRecord(null); setForm({ deal_id: deal.id }); });
    loadReadiness();
  }, [deal.id]);

  const persist = async () => {
    const payload = { ...form, deal_id: deal.id };
    ["id", "created_date", "updated_date", "created_by_id"].forEach((k) => delete payload[k]);
    if (record?.id) await base44.entities.ProjectInputData.update(record.id, payload);
    else setRecord(await base44.entities.ProjectInputData.create(payload));
  };

  const { saving, savedAt } = useAutoSave(form, persist, { enabled: !!form && !locked });

  if (!form) return <Spinner label="Carregando dados de projeto..." />;

  return (
    <div className="space-y-4">
      <div>
        <div className="font-bold text-foreground leading-tight">Dados de Projeto</div>
        <div className="text-xs text-muted-foreground">
          {deal.company_name || "—"} · {deal.code || deal.title}
        </div>
      </div>

      <RevisionBar
        revisions={revisions}
        current={current}
        locked={locked}
        busy={busy}
        onSave={saveRevision}
        onReopen={reopen}
        autoSave={<AutoSaveBadge saving={saving} savedAt={savedAt} />}
      />

      <ReadinessPanel evMissing={evPending(form, lines, equipments)} eaMissing={eaPending(equipments)} />

      <LayoutFileUpload value={form.layout_file_url} onChange={(url) => set("layout_file_url", url)} disabled={locked} />

      <fieldset disabled={locked} className={locked ? "opacity-70" : ""}>
        <div className="space-y-4">
          <ProjectInfoSection deal={deal} form={form} set={set} />
          <LinesSection dealId={deal.id} project={form} setProject={set} locked={locked} onChanged={loadReadiness} />
          <ChecklistSection
            index="3"
            title="Check-list p/ execução de layout"
            items={LAYOUT_CHECKLIST}
            value={parseJson(form.layout_checklist)}
            onChange={(v) => set("layout_checklist", JSON.stringify(v))}
          />
          <ChecklistSection
            index="4"
            title="Check-list p/ execução de dimensionamento e custos"
            items={COST_CHECKLIST}
            value={parseJson(form.cost_checklist)}
            onChange={(v) => set("cost_checklist", JSON.stringify(v))}
          />
        </div>
      </fieldset>

      <RevisionHistory revisions={revisions} />
    </div>
  );
}