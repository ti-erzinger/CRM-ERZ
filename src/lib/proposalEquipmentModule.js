/**
 * Geração do módulo HTML de cada equipamento na proposta Erzinger.
 *
 * Estrutura fiel à proposta W-TEC (PDF referência):
 *   1. Cabeçalho: NOME DO EQUIPAMENTO / Modelo
 *   2. Bloco 2 colunas: espaço para foto (placeholder) + caixa de descrição
 *   3. Tabela "Dados Técnicos" — linhas vêm do campo proposal_tech_rows da Ficha Técnica,
 *      com valores preenchidos pelas respostas da ficha (specs) e dados do projeto/linha.
 *   4. Características Construtivas (bullets) — texto livre da Ficha Técnica
 *   5. Seção "Opcionais" — componentes marcados como custo separado
 *   6. Espaço para fotos ilustrativas (placeholder para upload manual)
 */

const esc = (s) =>
  String(s ?? "—").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const parseArr = (raw) => { try { return JSON.parse(raw || "[]"); } catch { return []; } };

/**
 * Resolve o valor de uma linha técnica.
 * source: "spec"   → specs[key]  (resposta da ficha do equipamento)
 *         "line"   → dados da linha (envelope_a, speed_avg, etc.)
 *         "input"  → dados do ProjectInputData (state, city, etc.)
 *         "fixed"  → key é o próprio valor literal
 */
const resolveValue = (source, key, { specs = {}, line = {}, input = {} } = {}) => {
  if (source === "spec") return specs[key] ?? "—";
  if (source === "line") return line[key] ?? input[key] ?? "—";
  if (source === "input") return input[key] ?? "—";
  if (source === "fixed") return key;
  return "—";
};

/**
 * Gera o bloco HTML completo de UM equipamento.
 *
 * @param {object} options
 * @param {object} options.equipment - ProjectEquipment record
 * @param {object} options.sheet     - EquipmentSheet record (da Ficha Técnica)
 * @param {object} options.line      - ProjectLine record da linha deste equipamento
 * @param {object} options.input     - ProjectInputData record do projeto
 * @param {string[]} options.optionalComponents - lista de componentes com custo separado
 */
export function buildEquipmentModuleHtml({ equipment, sheet, line = {}, input = {}, optionalComponents = [] }) {
  const name = equipment?.equipment_type || "EQUIPAMENTO";
  const model = equipment?.model || "";
  const qty = equipment?.quantity ?? 1;
  let specs = {};
  try { specs = JSON.parse(equipment?.specs || "{}"); } catch { specs = {}; }

  // --- Descrição (caixa lateral) ---
  const description = sheet?.proposal_description || "";

  // --- Dados Técnicos ---
  const techRows = parseArr(sheet?.proposal_tech_rows);

  // --- Características Construtivas ---
  const constructive = sheet?.proposal_constructive_items || "";

  // --- Opcionais ---
  const optionalSet = new Set(optionalComponents);

  const ctx = { specs, line, input };

  // ---- HTML ----

  // Cabeçalho do equipamento (igual ao PDF: fundo branco, nome em bold maiúsculo grande)
  let html = `
<div style="page-break-inside: avoid; margin-bottom: 32px;">
  <h2 style="font-family:'Titillium Web',sans-serif; font-size:16px; font-weight:900; text-transform:uppercase; letter-spacing:0.05em; color:#1a1a1a; border-bottom:3px solid #006341; padding-bottom:4px; margin-bottom:4px;">${esc(name)}</h2>
  ${model ? `<p style="font-size:11px; color:#555; text-transform:uppercase; letter-spacing:0.08em; margin:0 0 14px;">${esc(model)}</p>` : '<p style="margin:0 0 14px;"></p>'}
  ${qty > 1 ? `<p style="font-size:11px; color:#006341; font-weight:700; margin:0 0 10px;">Quantidade: ${qty} un.</p>` : ""}
`;

  // Bloco 2 colunas: foto principal da ficha + descrição
  const mainImage = sheet?.proposal_main_image || "";
  const gallery = parseArr(sheet?.proposal_gallery);

  if (description || mainImage) {
    html += `
  <table style="width:100%; margin-bottom:16px; border-collapse:collapse;">
    <tr>
      <td style="width:45%; vertical-align:top; padding-right:16px;">
        ${mainImage
          ? `<img src="${esc(mainImage)}" alt="${esc(name)}" style="width:100%; border-radius:4px; display:block;" />`
          : `<div style="border:1px dashed #bbb; border-radius:4px; min-height:120px; background:#f8faf9; text-align:center; color:#aaa; font-size:11px; padding:40px 12px;">[Inserir foto ilustrativa do equipamento]</div>`}
        <p style="font-size:10px; color:#999; text-align:center; margin:4px 0 0;">Imagens ilustrativas</p>
      </td>
      <td style="width:55%; vertical-align:top;">
        <div style="border:1px solid #ccc; border-radius:4px; padding:12px; font-size:12px; line-height:1.6; color:#333; text-align:justify;">
          ${description}
        </div>
      </td>
    </tr>
  </table>`;
  }

  // Tabela Dados Técnicos
  if (techRows.length > 0) {
    html += `<p style="font-weight:700; font-size:12px; margin:12px 0 6px;">Dados Técnicos</p>
  <table style="width:100%; border-collapse:collapse; margin-bottom:14px;">`;
    techRows.forEach((row) => {
      const val = resolveValue(row.source, row.key, ctx);
      html += `
    <tr>
      <td style="border:1px solid #d0d7d3; padding:5px 8px; font-size:11.5px; width:55%;">${esc(row.label)}</td>
      <td style="border:1px solid #d0d7d3; padding:5px 8px; font-size:11.5px;">${esc(val)}</td>
      <td style="border:1px solid #d0d7d3; padding:5px 8px; font-size:11px; color:#555; width:18%;">${esc(row.unit || "")}</td>
    </tr>`;
    });
    html += `</table>`;
  } else {
    // Tabela fallback com dados de linha disponíveis (silhueta, velocidade, carga)
    const rows = [];
    if (line?.envelope_a) rows.push({ label: "Silhueta (A × L)", val: `${line.envelope_a} × ${line.envelope_l || "—"}`, unit: "mm" });
    if (line?.speed_avg) rows.push({ label: "Velocidade de operação", val: line.speed_avg, unit: "m/min" });
    if (line?.speed_min && line?.speed_max) rows.push({ label: "Velocidade min e máx", val: `${line.speed_min} a ${line.speed_max}`, unit: "m/min" });
    if (line?.conveyor_capacity) rows.push({ label: "Carga por metro", val: line.conveyor_capacity, unit: "kg/m" });
    if (rows.length > 0) {
      html += `<p style="font-weight:700; font-size:12px; margin:12px 0 6px;">Dados Técnicos</p>
  <table style="width:100%; border-collapse:collapse; margin-bottom:14px;">`;
      rows.forEach((r) => {
        html += `<tr>
      <td style="border:1px solid #d0d7d3; padding:5px 8px; font-size:11.5px; width:55%;">${esc(r.label)}</td>
      <td style="border:1px solid #d0d7d3; padding:5px 8px; font-size:11.5px;">${esc(r.val)}</td>
      <td style="border:1px solid #d0d7d3; padding:5px 8px; font-size:11px; color:#555;">${esc(r.unit)}</td>
    </tr>`;
      });
      html += `</table>`;
    }
  }

  // Características Construtivas
  if (constructive) {
    html += `<p style="font-weight:700; font-size:12px; margin:12px 0 6px;">Características Construtivas</p>
  <div style="font-size:12px; line-height:1.7;">${constructive}</div>`;
  }

  // Opcionais (componentes com custo separado)
  if (optionalSet.size > 0) {
    html += `<p style="font-weight:700; font-size:12px; margin:14px 0 6px;">Opcionais</p>
  <table style="width:100%; border-collapse:collapse; margin-bottom:10px;">
    <thead>
      <tr style="background:#006341; color:#fff; font-size:11px; text-transform:uppercase; letter-spacing:0.04em;">
        <th style="text-align:left; padding:5px 8px;">Item</th>
        <th style="text-align:center; padding:5px 8px;">Status</th>
      </tr>
    </thead>
    <tbody>`;
    [...optionalSet].forEach((comp) => {
      html += `<tr>
        <td style="border:1px solid #d0d7d3; padding:5px 8px; font-size:11.5px;">${esc(comp)}</td>
        <td style="border:1px solid #d0d7d3; padding:5px 8px; font-size:11.5px; text-align:center;">A consultar</td>
      </tr>`;
    });
    html += `</tbody></table>`;
  }

  // Fotos ilustrativas — vêm da galeria da Ficha Técnica
  if (gallery.length > 0) {
    html += `<p style="font-weight:700; font-size:12px; margin:14px 0 6px;">Fotos ilustrativas</p>
  <table style="width:100%; border-collapse:collapse; margin-bottom:8px;"><tr>`;
    gallery.forEach((url, i) => {
      if (i > 0 && i % 2 === 0) html += `</tr><tr>`;
      html += `<td style="width:50%; vertical-align:top; padding:4px;">
        <img src="${esc(url)}" alt="${esc(name)} ${i + 1}" style="width:100%; border-radius:4px; display:block;" />
      </td>`;
    });
    html += `</tr></table>`;
  }

  html += `</div>`;
  return html;
}

/**
 * Monta todos os módulos de equipamento para a proposta.
 * Retorna HTML concatenado.
 */
export function buildAllEquipmentModules({ equipments, lines, input, catalog }) {
  const { sheets = [], entries = [] } = catalog || {};

  return equipments.map((eq) => {
    const line = lines.find((l) => l.id === eq.line_id) || {};
    const sheet = sheets.find((s) => s.name === eq.equipment_type) || {};
    let optionalComponents = [];
    try { optionalComponents = JSON.parse(eq.optional_items || "[]"); } catch { optionalComponents = []; }

    return buildEquipmentModuleHtml({ equipment: eq, sheet, line, input, optionalComponents });
  }).join(`<hr style="border:none; border-top:2px solid #eef2ef; margin:32px 0;">\n`);
}