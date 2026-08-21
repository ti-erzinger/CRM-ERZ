// Helpers da montagem de proposta — injeção de variáveis [campo] e montagem do corpo HTML.

const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const fmt = (v) => {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "number") return v.toLocaleString("pt-BR");
  return String(v);
};

// Substitui tokens [campo] pelos valores do contexto (data).
export const injectVariables = (text, data = {}) =>
  String(text ?? "").replace(/\[([a-z_]+)\]/gi, (m, key) => {
    const v = data[key];
    if (Array.isArray(v)) return v.length ? v.map(esc).join(", ") : "—";
    return esc(fmt(v));
  });

// Monta o objeto de contexto para injeção a partir dos dados do projeto.
export const buildContext = ({ deal, input, meta, equipments, lines }) => ({
  empresa: deal?.company_name,
  cidade: input?.city,
  estado: input?.state,
  proposta: meta?.proposal_code,
  layout: input?.layout_revision,
  material: input?.material,
  segmento: input?.client_segment,
  tipo_pecas: input?.part_type,
  envelope_a: input?.envelope_a,
  envelope_l: input?.envelope_l,
  envelope_c: input?.envelope_c,
  velocidade_media: input?.speed_avg,
  velocidade_max: input?.speed_max,
  carga_media: input?.load_avg,
  carga_max: input?.load_max,
  turnos: input?.shifts,
  eficiencia: input?.efficiency,
  equipamentos: (equipments || []).map((e) => e.equipment_type).filter(Boolean),
  linhas: (lines || []).map((l) => l.name).filter(Boolean),
});

// Gera o HTML de uma seção de catálogo com variáveis injetadas.
export const buildSectionHtml = (template, ctx) =>
  `<h2>${esc(template.title)}</h2>${injectVariables(template.body || "", ctx)}`;

// Monta o corpo completo a partir dos templates selecionados (em ordem).
export const buildBodyHtml = (templates, ctx) =>
  templates.map((t) => buildSectionHtml(t, ctx)).join("");

// Lista de variáveis disponíveis (para exibir como dica na edição de modelos).
export const AVAILABLE_VARIABLES = [
  "empresa", "cidade", "estado", "proposta", "layout",
  "material", "segmento", "tipo_pecas",
  "envelope_a", "envelope_l", "envelope_c",
  "velocidade_media", "velocidade_max", "carga_media", "carga_max",
  "turnos", "eficiencia", "equipamentos", "linhas",
];

// Tokens especiais (substituídos em buildBodyHtml do ProposalTab):
// {{modulos_equipamentos}} — bloco gerado automaticamente para cada equipamento do projeto
// {{tabela_precos}}        — tabela de preço de venda dos equipamentos