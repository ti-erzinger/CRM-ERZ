// Ordenação e datas de referência das raias da Engenharia de Aplicação.

const LAYOUT_LANES = ["layout", "quick_win_layout", "dimensionamento"];

/** Campo de data relevante para a raia informada. */
export function laneDateField(lane) {
  return LAYOUT_LANES.includes(lane) ? "layout_date" : "cost_date";
}

const STATUS_RANK = {
  em_andamento: 1,
  aguardando_orcamento: 3,
  pausado: 4,
};

/** Prioridade fica logo abaixo das atividades em andamento. */
const rank = (c) => (c.activity_status === "em_andamento" ? 1 : c.is_priority ? 2 : STATUS_RANK[c.activity_status] || 5);

/** Ordena os cartões de uma raia: em andamento → prioridade → status → data → target → complexidade. */
export function sortLaneCards(cards, lane) {
  const field = laneDateField(lane);
  return [...cards].sort((a, b) => {
    const r = rank(a) - rank(b);
    if (r !== 0) return r;
    const da = a[field] || "9999-12-31";
    const db = b[field] || "9999-12-31";
    if (da !== db) return da < db ? -1 : 1;
    const ta = a.is_target ? 0 : 1;
    const tb = b.is_target ? 0 : 1;
    if (ta !== tb) return ta - tb;
    return (a.complexity || 0) - (b.complexity || 0);
  });
}