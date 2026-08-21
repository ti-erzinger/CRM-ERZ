import { buildHeaderHtml, buildFooterHtml, ERZINGER_SYMBOL_URL } from "@/lib/proposalChrome";

const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const PRINT_CSS = `
@page { size: A4; margin: 26mm 18mm 22mm 18mm; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #ffffff; }
body { font-family: "Montserrat", sans-serif; font-size: 12px; line-height: 1.6; color: #1f2421; }

.proposal-watermark { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 0; }
.proposal-watermark img { transform: scale(0.7); opacity: 0.18; max-width: none; max-height: none; }
.proposal-header { position: fixed; top: 8mm; left: 18mm; right: 18mm; z-index: 2; }
.proposal-header img { width: 48mm; height: auto; }
.proposal-footer {
  position: fixed; bottom: 8mm; left: 18mm; right: 18mm; z-index: 2;
  border-top: 1.5px solid #58a583; padding-top: 2mm;
  font-size: 9px; color: #6b736e; display: flex; flex-direction: column; gap: 1px;
}
.proposal-body { position: relative; z-index: 1; }
.page-break { page-break-after: always; }

h1, h2 {
  font-family: "Titillium Web", sans-serif; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.04em; color: #ffffff; background: #006341; padding: 7px 12px;
  margin: 0 0 14px; font-size: 13px; border-radius: 3px; page-break-after: avoid;
}
h3 {
  font-family: "Titillium Web", sans-serif; font-weight: 700; text-transform: uppercase;
  color: #006341; font-size: 12px; letter-spacing: 0.04em;
  border-bottom: 2px solid #00c389; padding-bottom: 3px; margin: 20px 0 10px; page-break-after: avoid;
}
p { margin: 0 0 9px; text-align: justify; }
ul, ol { padding-left: 20px; margin: 0 0 10px; }
li { margin-bottom: 4px; }
img { max-width: 100%; height: auto; }
table { width: 100%; border-collapse: collapse; margin: 0 0 12px; page-break-inside: auto; }
tr { page-break-inside: avoid; }
td, th { border: 1px solid #cbd2ce; padding: 6px 8px; font-size: 12px; vertical-align: top; }

.proposal-cover .cover-hero { text-align: center; margin-bottom: 36px; }
.proposal-cover .cover-hero-title { font-family: "Titillium Web", sans-serif; font-weight: 900; font-size: 30px; color: #006341; text-transform: uppercase; letter-spacing: 0.06em; }
.proposal-cover .cover-hero-sub { font-size: 12.5px; color: #555; margin-top: 6px; }
.proposal-cover .cover-table { width: 100%; border-collapse: collapse; margin-bottom: 32px; }
.proposal-cover .cover-label { width: 32%; background: #006341; color: #fff; font-family: "Titillium Web", sans-serif; font-weight: 700; text-transform: uppercase; font-size: 11px; letter-spacing: 0.04em; border: 1px solid #006341; padding: 6px 10px; vertical-align: top; }
.proposal-cover .cover-value { border: 1px solid #cbd2ce; padding: 6px 10px; font-size: 12px; }
.proposal-cover .cover-equip { margin: 0; padding-left: 16px; }
`;

function waitForReady(win) {
  return new Promise((resolve) => {
    const imgs = Array.from(win.document.images || []);
    Promise.all(
      imgs.map((img) =>
        img.complete ? Promise.resolve() : new Promise((r) => { img.onload = () => r(); img.onerror = () => r(); })
      )
    )
      .then(() => (win.document.fonts?.ready || Promise.resolve()))
      .then(() => setTimeout(resolve, 400));
  });
}

/** Exporta a proposta para PDF usando a impressão nativa do navegador —
 *  texto e imagens reais (não rasterizado), com quebra de página automática
 *  e cabeçalho/marca d'água/rodapé repetidos em todas as páginas. */
export async function exportProposalToPDF({ title, coverHtml, bodyHtml, chromeCtx }) {
  const docHtml = `
    <div class="proposal-watermark"><img src="${ERZINGER_SYMBOL_URL}" alt="" /></div>
    <div class="proposal-header">${buildHeaderHtml()}</div>
    <div class="proposal-footer">${buildFooterHtml(chromeCtx || {})}</div>
    <div class="proposal-body">
      ${coverHtml ? `<div class="proposal-cover">${coverHtml}</div><div class="page-break"></div>` : ""}
      ${bodyHtml || ""}
    </div>`;

  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) {
    alert("Permita pop-ups para exportar a proposta em PDF.");
    return;
  }
  win.document.open();
  win.document.write(
    `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(title)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Titillium+Web:wght@400;600;700;900&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>${PRINT_CSS}</style></head><body>${docHtml}</body></html>`
  );
  win.document.close();
  win.focus();

  await waitForReady(win);
  win.onafterprint = () => { try { win.close(); } catch {} };
  win.print();
}