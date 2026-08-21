// Capa oficial da proposta Erzinger — HTML compartilhado entre o preview em tela e o PDF.

const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const row = (label, value) => `
  <tr>
    <td class="cover-label">${esc(label)}</td>
    <td class="cover-value">${esc(value || "—")}</td>
  </tr>`;

/** Monta a capa: bloco "Somos a Erzinger" + tabela de identificação. */
export function buildCoverHtml({ deal, input, meta, equipments }) {
  const equipList = (equipments || []).map((e) => e.equipment_type).filter(Boolean);
  const equipHtml = equipList.length
    ? `<ul class="cover-equip">${equipList.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>`
    : `<span>—</span>`;

  return `
<div class="proposal-cover">
  <div class="cover-hero">
    <div class="cover-hero-title">Somos a Erzinger</div>
    <div class="cover-hero-sub">Impactando a vida das pessoas com cor, tecnologia e sustentabilidade</div>
  </div>
  <table class="cover-table">
    ${row("Empresa", deal?.company_name)}
    ${row("Cidade", input?.city)}
    ${row("Estado", input?.state)}
    ${row("Proposta", meta?.proposal_code)}
    ${row("Revisão do layout", input?.layout_revision)}
    <tr>
      <td class="cover-label">Equipamentos</td>
      <td class="cover-value">${equipHtml}</td>
    </tr>
  </table>
</div>`;
}