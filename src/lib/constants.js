// Constantes compartilhadas entre os módulos CRM e Engenharia

export const DEAL_STAGES = [
  { key: "leads", label: "Leads", pct: 10, color: "bg-slate-50 text-slate-700 border-slate-300", accent: "bg-slate-400", drop: "bg-slate-50" },
  { key: "viabilidade_tecnica", label: "Viabilidade Técnica: EA", pct: 25, color: "bg-indigo-50 text-indigo-700 border-indigo-300", accent: "bg-indigo-500", drop: "bg-indigo-50" },
  { key: "preparacao_proposta", label: "Preparação de Proposta", pct: 40, color: "bg-sky-50 text-sky-700 border-sky-300", accent: "bg-sky-500", drop: "bg-sky-50" },
  { key: "viabilidade_comercial", label: "Viabilidade Comercial: EV", pct: 50, color: "bg-emerald-50 text-emerald-700 border-emerald-300", accent: "bg-emerald-500", drop: "bg-emerald-50" },
  { key: "negociacao_final", label: "Em Negociação Final", pct: 75, color: "bg-amber-50 text-amber-700 border-amber-300", accent: "bg-amber-500", drop: "bg-amber-50" },
  { key: "forecast", label: "Forecast", pct: 90, color: "bg-violet-50 text-violet-700 border-violet-300", accent: "bg-violet-500", drop: "bg-violet-50" },
  { key: "venda", label: "Venda", pct: 100, color: "bg-emerald-100 text-emerald-800 border-emerald-400", accent: "bg-emerald-600", drop: "bg-emerald-50" },
  { key: "perdido", label: "Perdido", pct: null, color: "bg-rose-50 text-rose-700 border-rose-300", accent: "bg-rose-500", drop: "bg-rose-50" },
];

// Mapeamento de stages antigos (legado) para os novos nomes do funil estilo Agendor
export const DEAL_STAGE_LEGACY_MAP = {
  prospecto: "leads",
  qualificacao: "viabilidade_tecnica",
  proposta: "preparacao_proposta",
  negociacao: "negociacao_final",
  ganho: "venda",
  perdido: "perdido",
};

export const LEAD_STATUS = [
  { key: "novo", label: "Novo", color: "bg-emerald-50 text-emerald-700 border-emerald-300" },
  { key: "contatado", label: "Contatado", color: "bg-blue-50 text-blue-700 border-blue-300" },
  { key: "qualificado", label: "Qualificado", color: "bg-amber-50 text-amber-700 border-amber-300" },
  { key: "desqualificado", label: "Desqualificado", color: "bg-slate-100 text-slate-600 border-slate-300" },
  { key: "convertido", label: "Convertido", color: "bg-violet-50 text-violet-700 border-violet-300" },
];

export const PROJECT_STATUS = [
  { key: "layout", label: "Layout", color: "bg-slate-100 text-slate-700 border-slate-300", accent: "bg-slate-400" },
  { key: "quick_win_layout", label: "Quick-Win Layout", color: "bg-sky-50 text-sky-700 border-sky-300", accent: "bg-sky-500" },
  { key: "dimensionamento", label: "Dimensionamento", color: "bg-indigo-50 text-indigo-700 border-indigo-300", accent: "bg-indigo-500" },
  { key: "custos", label: "Custos", color: "bg-violet-50 text-violet-700 border-violet-300", accent: "bg-violet-500" },
  { key: "quick_win_custos", label: "Quick-Win Custos", color: "bg-cyan-50 text-cyan-700 border-cyan-300", accent: "bg-cyan-500" },
  { key: "custos_eletricos", label: "Custos Elétricos", color: "bg-amber-50 text-amber-800 border-amber-300", accent: "bg-amber-600" },
  { key: "prep_docs_eng", label: "Prep. Documentos ENG", color: "bg-blue-50 text-blue-700 border-blue-300", accent: "bg-blue-500" },
  { key: "refinamento_custos", label: "Refinamento de Custos", color: "bg-emerald-50 text-emerald-700 border-emerald-300", accent: "bg-emerald-500" },
];

export const PROJECT_ACTIVITY_STATUS = [
  { key: "nao_iniciado", label: "Não iniciado", dot: "bg-slate-300", color: "bg-slate-100 text-slate-600 border-slate-300", cardBorder: "border-slate-300" },
  { key: "em_andamento", label: "Em andamento", dot: "bg-amber-400", color: "bg-amber-50 text-amber-700 border-amber-300", cardBorder: "border-amber-400" },
  { key: "pausado", label: "Pausado", dot: "bg-blue-500", color: "bg-blue-50 text-blue-700 border-blue-300", cardBorder: "border-blue-400" },
  { key: "aguardando_orcamento", label: "Aguardando Orçamento", dot: "bg-amber-700", color: "bg-amber-100 text-amber-900 border-amber-300", cardBorder: "border-amber-500" },
  { key: "concluido", label: "Concluído", dot: "bg-emerald-500", color: "bg-emerald-50 text-emerald-700 border-emerald-300", cardBorder: "border-emerald-500" },
];

export const TASK_STATUS = [
  { key: "nao_iniciado", label: "Não Iniciado", color: "bg-slate-100 text-slate-700 border-slate-300" },
  { key: "em_andamento", label: "Em Andamento", color: "bg-blue-50 text-blue-700 border-blue-300" },
  { key: "concluido", label: "Concluído", color: "bg-emerald-50 text-emerald-700 border-emerald-300" },
  { key: "atrasado", label: "Atrasado", color: "bg-rose-50 text-rose-700 border-rose-300" },
  { key: "bloqueado", label: "Bloqueado", color: "bg-amber-50 text-amber-700 border-amber-300" },
];

export const TASK_PRIORITY = [
  { key: "baixa", label: "Baixa", color: "bg-slate-100 text-slate-600" },
  { key: "media", label: "Média", color: "bg-blue-100 text-blue-700" },
  { key: "alta", label: "Alta", color: "bg-amber-100 text-amber-700" },
  { key: "critica", label: "Crítica", color: "bg-rose-100 text-rose-700" },
];

export const SOLUTIONS = [
  { key: "cabines", label: "Cabines de Pintura", desc: "Soluções para captação e retenção do overspray em aplicações líquidas e pó." },
  { key: "pre-tratamento", label: "Sistemas de Pré-Tratamento", desc: "Por aspersão ou imersão, combinando eficiência sobre ação mecânica e química." },
  { key: "estufas", label: "Estufas Industriais", desc: "Destinadas para secagem, cura e polimerização de peças." },
  { key: "transportadores", label: "Transportadores Industriais", desc: "Transportadores aéreos e de piso para movimentação e intralogística." },
  { key: "e-coat", label: "E-coat | KTL", desc: "Linhas de pintura por eletrodeposição catódica construídas sob rígidos requisitos de qualidade." },
  { key: "equipamentos", label: "Equipamentos de Aplicação", desc: "Fácil operação, robustez e economia de pó." },
  { key: "robo", label: "Robô de Pintura Inteligente", desc: "Tecnologia de auto-aprendizado para processos automatizados." },
  { key: "especiais", label: "Projetos Especiais", desc: "Conciliando custo benefício com alto nível de comprometimento e durabilidade." },
];

export function formatCurrency(value) {
  if (value == null) return "—";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}

export function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  } catch {
    return value;
  }
}

export const COMPANY_CATEGORIES = [
  { key: "cliente_em_potencial", label: "Cliente em potencial", color: "bg-amber-50 text-amber-700 border-amber-300" },
  { key: "cliente_ativo", label: "Cliente ativo", color: "bg-emerald-50 text-emerald-700 border-emerald-300" },
  { key: "cliente_recorrente", label: "Cliente recorrente", color: "bg-blue-50 text-blue-700 border-blue-300" },
  { key: "prospecto_frio", label: "Prospecto frio", color: "bg-slate-100 text-slate-700 border-slate-300" },
  { key: "parceiro", label: "Parceiro", color: "bg-violet-50 text-violet-700 border-violet-300" },
  { key: "ex_cliente", label: "Ex-cliente", color: "bg-rose-50 text-rose-700 border-rose-300" },
];

export const COMPANY_ORIGINS = [
  { key: "vendedor", label: "Vendedor" },
  { key: "indicacao_representante", label: "Indicação Representante" },
  { key: "indicacao_cliente", label: "Indicação de Cliente" },
  { key: "site", label: "Site Erzinger" },
  { key: "evento", label: "Evento / Feira" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "google", label: "Google" },
  { key: "outro", label: "Outro" },
];

export function normalizeCNPJ(value) {
  return String(value || "").replace(/\D/g, "");
}

export function formatCNPJ(value) {
  const d = normalizeCNPJ(value);
  if (!d) return "";
  if (d.length < 14) return value;
  return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
}

export function formatPhone(value) {
  if (!value) return "";
  const d = String(value).replace(/\D/g, "");
  if (d.length === 11) return d.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  if (d.length === 10) return d.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  return value;
}

export function formatCEP(value) {
  if (!value) return "";
  const d = String(value).replace(/\D/g, "");
  if (d.length === 8) return d.replace(/(\d{5})(\d{3})/, "$1-$2");
  return value;
}

export function initials(name) {
  if (!name) return "?";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatValueShort(value) {
  if (value == null) return "—";
  if (value >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `R$ ${(value / 1_000).toFixed(0)}k`;
  return formatCurrency(value);
}