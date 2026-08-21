// Helpers da aba de Custos — postos operativos, mão de obra, formatação e totais.

export const POSTOS = [
  { key: "posto_dp", label: "DP" },
  { key: "posto_dea", label: "DEA" },
  { key: "posto_prod", label: "PROD" },
  { key: "posto_painel", label: "PAINEL" },
  { key: "posto_mont_ext", label: "MONT EXT" },
];

// Postos que compõem o custo de mão de obra (MONT EXT é um capítulo à parte).
export const LABOR_RATES = [
  { posto: "posto_dp", rate: "rate_dp" },
  { posto: "posto_dea", rate: "rate_dea" },
  { posto: "posto_prod", rate: "rate_prod" },
  { posto: "posto_painel", rate: "rate_painel" },
];

// Índices de reajuste da matéria-prima (editáveis por projeto em ProjectCostsMeta).
export const DEFAULT_REAJUSTE = 6; // % de reajuste
export const DEFAULT_SUCATA = 5; // % (tinta, insumos e sucata)

export const materialFactor = (reajustePct = DEFAULT_REAJUSTE, sucataPct = DEFAULT_SUCATA) =>
  (1 + (Number(reajustePct) || 0) / 100) * (1 + (Number(sucataPct) || 0) / 100);

// Formatação monetária pt-BR: separador de milhar (ponto) + 2 casas decimais (vírgula).
export const fmtBRL = (n) =>
  (Number(n) || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const laborCost = (c, rates = {}) =>
  LABOR_RATES.reduce(
    (sum, { posto, rate }) => sum + (Number(c[posto]) || 0) * (Number(rates[rate]) || 0),
    0
  );

// Material unitário já reajustado pelos índices (reajuste + sucata).
export const adjustedMaterialUnit = (c, rates = {}) =>
  (Number(c.material_cost) || 0) * materialFactor(rates.reajuste_pct, rates.sucata_pct);

// Material total = quantidade × unitário reajustado.
export const adjustedMaterial = (c, rates = {}) => {
  const qty = Number(c.quantity) || 0;
  return qty * adjustedMaterialUnit(c, rates);
};

export const lineTotal = (c, rates = {}) => {
  const labor = laborCost(c, rates);
  const qty = Number(c.quantity) || 0;
  const service = qty * (Number(c.service_cost) || 0);
  const material = adjustedMaterial(c, rates);
  return labor + service + material;
};

export const grandTotal = (rows, rates = {}) =>
  rows.reduce((sum, c) => sum + lineTotal(c, rates), 0);

const escHtml = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---- Preço de Venda ----
// Alíquota de imposto por estado (ICMS ST / ICMS normal). RS, SC, PR, SP = 18,05%.
export const IMPOSTOS = { RS: 0.1805, SC: 0.1805, PR: 0.1805, SP: 0.1805, OUTROS: 0.20 };

// IRPJ + CS: (MARKUP / 0,66) - MARKUP — o 0,66 representa 34% de carga tributária sobre o lucro.
export const irpjCS = (markupPct = 0) => {
  const m = (Number(markupPct) || 0) / 100;
  return m / 0.66 - m;
};

// Preço de venda = custo ÷ (1 − (imposto + IRPJ+CS + markup)) — cálculo "por dentro".
export const precoVenda = (custo, markupPct, impostoPct) => {
  const m = (Number(markupPct) || 0) / 100;
  const irpj = m / 0.66 - m;
  const divisor = 1 - (m + irpj + (Number(impostoPct) || 0));
  return divisor > 0 ? (Number(custo) || 0) / divisor : 0;
};

// Monta a tabela HTML de preços de venda para inserção na proposta (token {{tabela_precos}}).
// Usa o markup inicial como preço de tabela (preço cheio) enviado ao cliente.
export const buildPricingTableHtml = ({ lines, equipments, costs, meta }) => {
  const num = (k, def) => {
    const v = meta?.[k];
    return v === 0 ? 0 : (Number(v) || def);
  };
  const rates = {
    rate_dp: num("rate_dp", 340), rate_dea: num("rate_dea", 340),
    rate_prod: num("rate_prod", 220), rate_painel: num("rate_painel", 220),
    rate_mont_ext: num("rate_mont_ext", 300),
    reajuste_pct: num("reajuste_pct", 6), sucata_pct: num("sucata_pct", 5),
  };
  const imposto = IMPOSTOS[meta?.pricing_state] ?? 0.20;
  const markup = num("markup_inicial", 25);

  const sortedLines = [...(lines || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const lineIds = new Set(sortedLines.map((l) => l.id));
  const sortedEq = (equipments || [])
    .filter((e) => e.line_id && lineIds.has(e.line_id))
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

  let body = "";
  let grand = 0;
  sortedLines.forEach((line) => {
    const lineEqs = sortedEq.filter((e) => e.line_id === line.id);
    if (!lineEqs.length) return;
    body += `<tr><td colspan="3" style="background:#eef5f0;font-weight:700;color:#006341;text-transform:uppercase;font-size:11px;letter-spacing:0.04em;">${escHtml(line.name || "Linha")}</td></tr>`;
    lineEqs.forEach((eq) => {
      const eqCosts = costs.filter((c) => c.equipment_id === eq.id);
      const custo = eqCosts.reduce((s, c) => s + lineTotal(c, rates), 0);
      const qty = eqCosts.find((c) => !c.is_sub_item)?.quantity || 1;
      const preco = precoVenda(custo, markup, imposto);
      grand += preco;
      body += `<tr><td>${escHtml(eq.equipment_type || "Equipamento")}${eq.model ? ` <em>— ${escHtml(eq.model)}</em>` : ""}</td><td style="text-align:center;">${qty}</td><td style="text-align:right;">${fmtBRL(preco)}</td></tr>`;
    });
  });
  body += `<tr style="font-weight:700;background:#f0f5f2;"><td colspan="2">TOTAL GERAL</td><td style="text-align:right;">${fmtBRL(grand)}</td></tr>`;

  return `<table><thead><tr style="background:#006341;color:#fff;font-size:11px;text-transform:uppercase;letter-spacing:0.04em;"><th style="text-align:left;">Equipamento</th><th style="text-align:center;">Qtd</th><th style="text-align:right;">Preço de Venda (R$)</th></tr></thead><tbody>${body}</tbody></table>`;
};