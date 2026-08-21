import { base44 } from "@/api/base44Client";

// Campos de sistema que não devem ser copiados ao replicar.
const STRIP = ["id", "created_date", "updated_date", "created_by_id"];

/**
 * Replica a configuração técnica (dados de entrada, linhas e equipamentos)
 * de um projeto-fonte para uma oportunidade de destino, remapeando os line_id.
 */
export async function replicateProject(sourceDealId, targetDealId) {
  const [inputs, lines, equipments] = await Promise.all([
    base44.entities.ProjectInputData.filter({ deal_id: sourceDealId }).catch(() => []),
    base44.entities.ProjectLine.filter({ deal_id: sourceDealId }).catch(() => []),
    base44.entities.ProjectEquipment.filter({ deal_id: sourceDealId }).catch(() => []),
  ]);

  // 1. Dados de entrada (inclui o layout anexado)
  if (inputs[0]) {
    const inp = { ...inputs[0] };
    STRIP.forEach((k) => delete inp[k]);
    inp.deal_id = targetDealId;
    await base44.entities.ProjectInputData.create(inp);
  }

  // 2. Linhas (remapeia id → novo id)
  const lineMap = {};
  for (const line of lines) {
    const nl = { ...line };
    STRIP.forEach((k) => delete nl[k]);
    nl.deal_id = targetDealId;
    const created = await base44.entities.ProjectLine.create(nl);
    lineMap[line.id] = created.id;
  }

  // 3. Equipamentos (vincula às novas linhas)
  for (const eq of equipments) {
    const ne = { ...eq };
    STRIP.forEach((k) => delete ne[k]);
    ne.deal_id = targetDealId;
    if (eq.line_id && lineMap[eq.line_id]) ne.line_id = lineMap[eq.line_id];
    await base44.entities.ProjectEquipment.create(ne);
  }
}