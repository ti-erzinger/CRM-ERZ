// Snapshot, diff e controle de revisões dos Dados de Projeto.
import { parseSpecs } from "@/lib/projectData";
import { catalogComponentsFor } from "@/lib/equipmentCatalog";

const PROJECT_FIELDS = {
  state: "Estado",
  city: "Cidade",
  client_segment: "Segmento do cliente",
  part_type: "Tipo de peças / produto do cliente",
  plant_a: "Planta — Altura (mm)",
  plant_l: "Planta — Largura (mm)",
  plant_c: "Planta — Comprimento (mm)",
  layout_revision: "Revisão do layout",
  layout_date: "Data da revisão do layout",
};

const LINE_FIELDS = {
  name: "Nome da linha",
  line_type: "Tipo de linha",
  envelope_a: "Envelope — Altura (mm)",
  envelope_l: "Envelope — Largura (mm)",
  envelope_c: "Envelope — Comprimento (mm)",
  tunnel_a: "Túnel — Altura (mm)",
  tunnel_l: "Túnel — Largura (mm)",
  plant_a: "Planta da linha — Altura (mm)",
  plant_l: "Planta da linha — Largura (mm)",
  plant_c: "Planta da linha — Comprimento (mm)",
  conveyor_capacity: "Capacidade de carga do transportador (kg/m)",
  speed_min: "Velocidade mínima (m/min)",
  speed_avg: "Velocidade média (m/min)",
  speed_max: "Velocidade máxima (m/min)",
  load_min: "Carga mínima (kg)",
  load_avg: "Carga média (kg)",
  load_max: "Carga máxima (kg)",
  material: "Material a ser processado",
  client_segment: "Segmento do cliente",
  part_type: "Tipo de peças",
  heaviest_envelope: "Envelope mais pesado (kg)",
  max_thickness: "Maior espessura / seção (mm)",
  pieces_per_rack: "Peças por gancheira",
  weight_per_piece: "Peso por peça (kg)",
  rack_pitch: "Passo da gancheira (m)",
  process_max_speed: "Velocidade máx. de processo (m/min)",
  hours_per_shift: "Horas por turno",
  days_per_month: "Dias por mês",
  shifts: "Quantidade de turnos",
  efficiency: "Eficiência (%)",
  layout_revision: "Revisão do layout da linha",
  layout_date: "Data da revisão do layout da linha",
};

/** Campos que impactam layout e/ou custos — exigem avaliação da EA. */
const CRITICAL_KEYS = new Set([
  "envelope_a", "envelope_l", "envelope_c", "tunnel_a", "tunnel_l",
  "plant_a", "plant_l", "plant_c", "conveyor_capacity",
  "speed_min", "speed_avg", "speed_max", "speed_max_process", "process_max_speed",
  "load_min", "load_avg", "load_max", "material", "heaviest_envelope",
  "pieces_per_rack", "weight_per_piece", "rack_pitch", "line_type",
  "hours_per_shift", "days_per_month", "shifts", "efficiency",
]);

const lineLabel = (l) => l.name || l.line_type || "Linha";

/** Mapa plano { "caminho|rótulo": valor } para comparação entre revisões. */
export function buildSnapshot(project = {}, lines = [], equipments = []) {
  const snap = {};
  Object.entries(PROJECT_FIELDS).forEach(([k, label]) => {
    snap[`projeto.${k}|Projeto · ${label}`] = project[k] ?? "";
  });
  lines.forEach((line) => {
    const ln = lineLabel(line);
    Object.entries(LINE_FIELDS).forEach(([k, label]) => {
      snap[`linha.${line.id}.${k}|${ln} · ${label}`] = line[k] ?? "";
    });
    equipments
      .filter((e) => e.line_id === line.id)
      .forEach((e) => {
        const base = `${ln} · ${e.equipment_type}`;
        snap[`eq.${e.id}.model|${base} — Modelo`] = e.model ?? "";
        snap[`eq.${e.id}.quantity|${base} — Quantidade`] = e.quantity ?? "";
        const specs = parseSpecs(e.specs);
        catalogComponentsFor(e.equipment_type).forEach((c) => {
          snap[`eq.${e.id}.spec.${c.component}|${base} — ${c.component}`] = specs[c.component] ?? "";
        });
      });
  });
  return snap;
}

const fieldKey = (path) => path.split("|")[0].split(".").pop();

/** Diferenças entre dois snapshots, com marcação de criticidade. */
export function diffSnapshots(prev = {}, next = {}) {
  const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
  const changes = [];
  keys.forEach((path) => {
    const from = prev[path] ?? "";
    const to = next[path] ?? "";
    if (String(from) === String(to)) return;
    const isEquip = path.startsWith("eq.");
    changes.push({
      label: path.split("|")[1] || path,
      from: String(from) || "—",
      to: String(to) || "—",
      critical: CRITICAL_KEYS.has(fieldKey(path)) || (isEquip && !(path in prev)) || (isEquip && !(path in next)),
    });
  });
  return changes.sort((a, b) => Number(b.critical) - Number(a.critical));
}

export const nextRevisionCode = (revisions = []) =>
  String(revisions.length).padStart(2, "0");

export const latestRevision = (revisions = []) =>
  [...revisions].sort((a, b) => (a.revision > b.revision ? 1 : -1)).pop() || null;