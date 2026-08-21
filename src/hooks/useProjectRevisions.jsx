import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { buildSnapshot, diffSnapshots, nextRevisionCode, latestRevision } from "@/lib/projectRevisions";
import { loadCatalog, catalogModelsFor, catalogComponentsFor } from "@/lib/equipmentCatalog";

/** Gestão das revisões dos Dados de Projeto: criar revisão, reabrir dados e notificar responsáveis. */
export default function useProjectRevisions(deal, author) {
  const [revisions, setRevisions] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    base44.entities.ProjectRevision.filter({ deal_id: deal.id })
      .then((r) => setRevisions(r.sort((a, b) => (a.revision > b.revision ? 1 : -1))))
      .catch(() => setRevisions([]));
  }, [deal.id]);

  useEffect(() => { load(); }, [load]);

  const current = latestRevision(revisions);
  // Revisão salva e não reaberta → dados congelados (modo leitura). Reabrir libera para nova revisão.
  const locked = !!(current && !current.reopened);

  const saveRevision = async () => {
    setBusy(true);
    try {
      await loadCatalog();
      const [project] = await base44.entities.ProjectInputData.filter({ deal_id: deal.id });
      const lines = await base44.entities.ProjectLine.filter({ deal_id: deal.id });
      const equipments = await base44.entities.ProjectEquipment.filter({ deal_id: deal.id });
      const snapshot = buildSnapshot(project || {}, lines, equipments);
      const prev = current ? JSON.parse(current.snapshot || "{}") : {};
      const changes = current ? diffSnapshots(prev, snapshot) : [];
      const hasCritical = changes.some((c) => c.critical);
      const code = nextRevisionCode(revisions);

      const responsibles = await base44.entities.OpportunityResponsible.filter({ deal_id: deal.id }).catch(() => []);
      const names = [...new Set(responsibles.map((r) => r.responsible_name).filter(Boolean))];

      await base44.entities.ProjectRevision.create({
        deal_id: deal.id,
        revision: code,
        snapshot: JSON.stringify(snapshot),
        changes: JSON.stringify(changes),
        has_critical: hasCritical,
        approval_status: hasCritical ? "pendente" : "nao_aplicavel",
        notified: names.join(", "),
        author,
        reopened: false,
      });

      // Congela a estrutura da ficha (modelos + componentes) em cada equipamento — a revisão fica imutável.
      if (equipments.length) {
        const freeze = equipments.map((e) => ({
          id: e.id,
          components_snapshot: JSON.stringify({
            models: catalogModelsFor(e.equipment_type),
            components: catalogComponentsFor(e.equipment_type),
          }),
        }));
        await base44.entities.ProjectEquipment.bulkUpdate(freeze);
      }

      if (current) {
        await base44.entities.ProjectRevision.update(current.id, { reopened: false });
        const body = changes.length
          ? changes.map((c) => `${c.critical ? "⚠️ " : "• "}${c.label}: ${c.from} → ${c.to}`).join("\n")
          : "Nenhuma alteração registrada.";
        await base44.entities.OpportunityComment.create({
          deal_id: deal.id,
          author,
          content: `Revisão ${code} dos Dados de Projeto salva.\nPontos revisados:\n${body}${hasCritical ? "\n\n⚠️ Contém ponto crítico de projeto — necessária avaliação da EA sobre impacto em layout/custos." : ""}`,
          mentions: names.join(", "),
          section: "discussao_tecnica",
        });
      }

      await base44.entities.OpportunityLog.create({
        deal_id: deal.id,
        type: "movimentacao",
        description: `Dados de Projeto — revisão ${code} salva${changes.length ? ` (${changes.length} ponto(s) revisado(s)${hasCritical ? ", com ponto crítico" : ""})` : ""}.`,
        author,
      });

      if (hasCritical) {
        await base44.entities.EaRequest.create({
          deal_id: deal.id,
          deal_code: deal.code,
          deal_title: deal.title,
          company_name: deal.company_name,
          kind: "aprovacao_layout",
          requester: author,
          assignee: "Engenharia de Aplicação",
          status: "pendente",
          message: `Revisão ${code} dos Dados de Projeto contém pontos críticos. Avaliar impacto em layout/custos:\n${changes.filter((c) => c.critical).map((c) => `• ${c.label}: ${c.from} → ${c.to}`).join("\n")}`,
        });
      }
      load();
    } finally {
      setBusy(false);
    }
  };

  const reopen = async () => {
    if (!current) return;
    setBusy(true);
    try {
      // Limpa o snapshot congelado — o catálogo ao vivo volta a comandar (itens novos/alterados na ficha entram).
      const equips = await base44.entities.ProjectEquipment.filter({ deal_id: deal.id }).catch(() => []);
      if (equips.length) {
        await base44.entities.ProjectEquipment.bulkUpdate(equips.map((e) => ({ id: e.id, components_snapshot: "" })));
      }
      await base44.entities.ProjectRevision.update(current.id, { reopened: true });
      await base44.entities.OpportunityLog.create({
        deal_id: deal.id,
        type: "movimentacao",
        description: `Dados de Projeto reabertos para edição (a partir da revisão ${current.revision}).`,
        author,
      });
      load();
    } finally {
      setBusy(false);
    }
  };

  return { revisions, current, locked, busy, saveRevision, reopen, reload: load };
}