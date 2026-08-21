// Solicitações entre Comercial e Engenharia de Aplicação (EA).
import { base44 } from "@/api/base44Client";

export const LAYOUT_LANES = ["layout", "quick_win_layout", "dimensionamento"];
export const COST_LANES = ["custos", "quick_win_custos", "custos_eletricos"];

/** Atividades que o Comercial pode solicitar à EA. */
export const EA_ACTIVITIES = [
  { key: "layout", label: "Layout" },
  { key: "dimensionamento", label: "Dimensionamento" },
  { key: "custos", label: "Custos" },
];

/** Raias possíveis no direcionamento pelo responsável técnico. */
export const DIRECT_LANES = [
  { key: "layout", label: "Layout" },
  { key: "dimensionamento", label: "Dimensionamento" },
  { key: "custos", label: "Custos" },
];

// `finalizes`: a pendência do EV encerra o ciclo (não retorna à EA).
export const REQUEST_KINDS = {
  devolucao: { label: "Devolve para o Comercial", desc: "Encerra a atividade da EA e devolve o cartão ao funil de vendas.", finalizes: true },
  aprovacao_layout: { label: "Solicita aprovação de layout", desc: "Volta ao funil de vendas com pendência de aprovação para o EV.", finalizes: false },
  info_adicional: { label: "Solicita informações adicionais", desc: "Volta ao funil de vendas com pendência de informações para o EV.", finalizes: false },
  proposta_custos: { label: "Devolver para elaboração da proposta", desc: "Retorna à posição definida pelo Comercial e abre pendência de proposta.", finalizes: true },
  direcionamento: { label: "Solicitação do Comercial para a EA", desc: "Pendência de direcionamento para o responsável técnico.", finalizes: false },
};

/** Ações disponíveis conforme a raia atual da oportunidade. */
export function actionsForLane(lane) {
  if (COST_LANES.includes(lane)) return ["proposta_custos"];
  if (LAYOUT_LANES.includes(lane)) return ["devolucao", "aprovacao_layout", "info_adicional"];
  return ["devolucao"];
}

async function log(dealId, description, author) {
  try {
    await base44.entities.OpportunityLog.create({ deal_id: dealId, type: "movimentacao", description, author: author || "—" });
  } catch { /* ignore */ }
}

/** Disciplina que recebe a pendência de direcionamento. */
export function disciplineForActivities(activities) {
  if (activities.includes("layout")) return "layout";
  if (activities.includes("dimensionamento")) return "dimensionamento";
  return "custos";
}

/** Responsável técnico da disciplina, pelo cargo cadastrado do usuário. */
export function ownerForDiscipline(users, discipline) {
  const term = discipline.toLowerCase();
  const u = users.find((x) => (x.position || "").toLowerCase().includes(term));
  return u ? u.display_name || u.email : "";
}

function base(deal) {
  return {
    deal_id: deal.id,
    deal_code: deal.code || "",
    deal_title: deal.title || "",
    company_name: deal.company_name || "",
  };
}

/** EA → Comercial: devolução / solicitação. Sempre retorna ao funil de vendas. */
export async function createRequest({ deal, kind, message, requester }) {
  await base44.entities.EaRequest.create({
    ...base(deal),
    kind,
    from_lane: deal.stage,
    requester,
    assignee: deal.owner || "",
    message: message || "",
    status: "pendente",
  });
  await base44.entities.Deal.update(deal.id, {
    funnel_id: "vendas",
    stage: deal.commercial_stage || "leads",
  });
  await log(deal.id, `${REQUEST_KINDS[kind].label} — enviado ao Comercial (${deal.owner || "EV"})`, requester);
}

/** Comercial → EA: solicita atividades e gera pendência de direcionamento. */
export async function createDispatchRequest({ deal, activities, message, requester, users }) {
  const discipline = disciplineForActivities(activities);
  const assignee = ownerForDiscipline(users, discipline);
  const labels = activities.map((a) => EA_ACTIVITIES.find((x) => x.key === a)?.label || a).join(", ");
  await base44.entities.EaRequest.create({
    ...base(deal),
    kind: "direcionamento",
    requested_activities: activities.join(","),
    from_lane: deal.stage,
    requester,
    assignee,
    message: message || "",
    status: "pendente",
  });
  await base44.entities.Deal.update(deal.id, { commercial_stage: deal.stage, ea_request_date: new Date().toISOString().slice(0, 10) });
  await log(deal.id, `Solicitação enviada à EA (${labels}) — direcionamento pendente de ${assignee || "responsável técnico"}`, requester);
}

/** Comercial responde a uma solicitação da EA. */
export async function answerRequest(request, response, responder) {
  const finalizes = REQUEST_KINDS[request.kind].finalizes;
  await base44.entities.EaRequest.update(request.id, {
    response,
    responded_by: responder,
    status: finalizes ? "concluida" : "respondida",
    assignee: finalizes ? request.assignee : request.requester,
  });
  await log(
    request.deal_id,
    finalizes
      ? `${REQUEST_KINDS[request.kind].label} — concluída pelo Comercial${response ? `: ${response}` : ""}`
      : `${REQUEST_KINDS[request.kind].label} — respondida pelo Comercial${response ? `: ${response}` : ""}`,
    responder
  );
}

/** Responsável técnico direciona a oportunidade para a raia e define as datas. */
export async function routeToLane(request, { lane, layout_date, cost_date }, author) {
  const patch = { funnel_id: "ea", stage: lane };
  if (layout_date) patch.ea_layout_date = layout_date;
  if (cost_date) patch.ea_cost_date = cost_date;
  await base44.entities.Deal.update(request.deal_id, patch);
  await base44.entities.EaRequest.update(request.id, { status: "concluida" });
  const laneLabel = DIRECT_LANES.find((l) => l.key === lane)?.label || lane;
  const dates = [layout_date && `layout ${layout_date}`, cost_date && `custos ${cost_date}`].filter(Boolean).join(" · ");
  await log(request.deal_id, `Direcionada para ${laneLabel}${dates ? ` — novas datas: ${dates}` : ""}`, author);
}