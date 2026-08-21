// Responsabilidades (E.V comercial / E.A engenharia) e validação de obrigatoriedade dos Dados de Projeto.
import { parseSpecs } from "@/lib/projectData";
import { catalogComponentsFor } from "@/lib/equipmentCatalog";

/** Campos gerais do projeto de responsabilidade do Comercial (E.V). */
export const EV_PROJECT_FIELDS = [
  { key: "state", label: "Estado" },
  { key: "city", label: "Cidade" },
  { key: "client_segment", label: "Segmento do cliente" },
  { key: "part_type", label: "Tipo de peças / produto do cliente" },
];

/** Campos de cada Linha de responsabilidade do Comercial (E.V). */
export const EV_LINE_FIELDS = [
  { key: "envelope_a", label: "Envelope de trabalho — Altura" },
  { key: "envelope_l", label: "Envelope de trabalho — Largura" },
  { key: "envelope_c", label: "Envelope de trabalho — Comprimento" },
  { key: "material", label: "Material a ser processado" },
  { key: "heaviest_envelope", label: "Envelope de trabalho mais pesado (kg)" },
  { key: "pieces_per_rack", label: "Qte. de peças por gancheira" },
  { key: "weight_per_piece", label: "Peso por peça" },
  { key: "rack_pitch", label: "Passo da gancheira" },
  { key: "hours_per_shift", label: "Horas por turno" },
  { key: "days_per_month", label: "Dias por mês" },
  { key: "shifts", label: "Quantidade de turnos" },
];

const empty = (v) => v === undefined || v === null || v === "";

/** Componentes pendentes de um equipamento para a responsabilidade informada. */
function pendingComponents(equipment, resp) {
  const specs = parseSpecs(equipment.specs);
  return catalogComponentsFor(equipment.equipment_type)
    .filter((c) => c.resp === resp && empty(specs[c.component]))
    .map((c) => `${equipment.equipment_type}: ${c.component}`);
}

const lineLabel = (line) => line.name || line.line_type || "Linha";

/** Pendências do Comercial (E.V) — bloqueiam o encaminhamento da demanda à EA. */
export function evPending(form = {}, lines = [], equipments = []) {
  const missing = EV_PROJECT_FIELDS.filter((f) => empty(form[f.key])).map((f) => f.label);
  if (!lines.length) {
    missing.push("Nenhuma linha cadastrada");
    return missing;
  }
  lines.forEach((line) => {
    EV_LINE_FIELDS.filter((f) => empty(line[f.key])).forEach((f) => missing.push(`${lineLabel(line)}: ${f.label}`));
    if (line.use_project_plant === false && [line.plant_a, line.plant_l, line.plant_c].some(empty))
      missing.push(`${lineLabel(line)}: Planta / prédio (específica da linha)`);
    if (line.use_project_segment === false && empty(line.client_segment))
      missing.push(`${lineLabel(line)}: Segmento do cliente (específico da linha)`);
    if (line.use_project_part_type === false && empty(line.part_type))
      missing.push(`${lineLabel(line)}: Tipo de peças (específico da linha)`);
    const lineEq = equipments.filter((e) => e.line_id === line.id);
    if (!lineEq.length) missing.push(`${lineLabel(line)}: nenhum equipamento selecionado`);
    lineEq.forEach((e) => pendingComponents(e, "E.V").forEach((m) => missing.push(`${lineLabel(line)} · ${m}`)));
  });
  return missing;
}

/** Pendências da Engenharia (E.A) — bloqueiam a conclusão do dimensionamento para Custos. */
export function eaPending(equipments = []) {
  const missing = [];
  if (!equipments.length) missing.push("Nenhum equipamento selecionado");
  equipments.forEach((e) => {
    if (empty(e.model)) missing.push(`${e.equipment_type}: Modelo / configuração`);
    missing.push(...pendingComponents(e, "E.A"));
  });
  return missing;
}