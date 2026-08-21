// Cabeçalho, marca d'água e rodapé padrão das páginas da proposta Erzinger.

export const ERZINGER_LOGO_URL =
  "https://media.base44.com/images/public/6a7cccbf5dd09051cef9ece7/d752d4227_erzinger-simbolo-lateral.png";

export const ERZINGER_SYMBOL_URL =
  "https://media.base44.com/images/public/6a7cccbf5dd09051cef9ece7/457b7458d_SimboloerzingerpngRGB.png";

export const ERZINGER_CNPJ = "80.986.581/0001-11";
export const PROPOSAL_VALIDITY = "15 dias úteis";

const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const dateBR = (d) => new Date(d || Date.now()).toLocaleDateString("pt-BR");

/** Monta as duas linhas do rodapé com os dados da ficha do projeto. */
export function buildFooterLines({ deal, input, meta }) {
  const empresa = deal?.company_name || deal?.title || "—";
  const proposta = meta?.proposal_code || deal?.code || "—";
  const layout = input?.layout_revision || "—";
  return [
    `${empresa}, proposta nº ${proposta}, Layout Nº ${layout}`,
    `Joinville, ${dateBR(meta?.cost_date)} - Validade da proposta: ${PROPOSAL_VALIDITY}. CNPJ ${ERZINGER_CNPJ}`,
  ];
}

/** HTML do rodapé (usado no preview e na exportação). */
export function buildFooterHtml(ctx) {
  const [l1, l2] = buildFooterLines(ctx);
  return `<div class="proposal-footer"><span>${esc(l1)}</span><span>${esc(l2)}</span></div>`;
}

/** HTML do cabeçalho com a logo. */
export function buildHeaderHtml() {
  return `<div class="proposal-header"><img src="${ERZINGER_LOGO_URL}" alt="Erzinger" crossorigin="anonymous" /></div>`;
}