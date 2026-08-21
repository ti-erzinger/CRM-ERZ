export const TIME_ACTIVITIES = [
  { key: "custos", label: "Custos" },
  { key: "layout", label: "Layout" },
  { key: "dimensionamento", label: "Dimensionamento" },
  { key: "suporte_externo", label: "Suporte Externo" },
  { key: "suporte_interno", label: "Suporte Interno" },
  { key: "atividade_nao_produtiva", label: "Atividade Não Produtiva" },
  { key: "atividade_pos_fechamento", label: "Atividade Pós-Fechamento" },
  { key: "ausencia", label: "Ausência" },
];

export const MIN_DAILY_HOURS = 8.8;

const toMin = (t) => {
  if (!t || !t.includes(":")) return null;
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

const round2 = (n) => Math.round(n * 100) / 100;

/** Minutos de suporte (interno + externo) da linha. */
export function supportMinutes(row) {
  return Number(row.support_internal_min || 0) + Number(row.support_external_min || 0);
}

/** Horas de suporte da linha — descontadas da atividade, mas somadas ao total. */
export function supportHours(row) {
  return round2(supportMinutes(row) / 60);
}

/** Duração total da linha (horário final - inicial), em horas decimais. */
export function rowHours(row) {
  const s = toMin(row.start_time);
  const e = toMin(row.end_time);
  const mins = s != null && e != null && e > s ? e - s : 0;
  return round2(mins / 60);
}

/** Horas efetivas da atividade: duração menos o tempo gasto em suporte. */
export function activityHours(row) {
  return round2(Math.max(0, rowHours(row) - supportHours(row)));
}

export function formatHours(h) {
  if (!h) return "0,00";
  return h.toFixed(2).replace(".", ",");
}

export const emptyRow = (person, date) => ({
  person: person || "",
  entry_date: date || new Date().toISOString().slice(0, 10),
  activity: "custos",
  deal_id: "",
  deal_code: "",
  client_name: "",
  revision_layout: "",
  revision_costs: "",
  notes: "",
  start_time: "",
  end_time: "",
  support_internal_min: 0,
  support_external_min: 0,
});