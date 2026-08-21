import React, { useEffect, useMemo, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Spinner } from "@/components/shared";
import { FileText, RefreshCw, Download, Eye, Pencil } from "lucide-react";
import { buildContext, buildBodyHtml } from "@/lib/proposalTemplate";
import { externalizeImages } from "@/lib/proposalImages";
import { exportProposalToPDF } from "@/lib/proposalPdf";
import { buildPricingTableHtml } from "@/lib/projectCosts";
import { buildAllEquipmentModules } from "@/lib/proposalEquipmentModule";
import { getCatalog, loadCatalog } from "@/lib/equipmentCatalog";
import { buildCoverHtml } from "@/lib/proposalCover";
import ProposalDocument from "./proposal/ProposalDocument";
import ItemPicker from "./proposal/ItemPicker";
import RichTextEditor from "./proposal/RichTextEditor";

/** Aba "Proposta" — capa ao vivo + editor rich text com os textos-padrão dos equipamentos. */
export default function ProposalTab({ deal }) {
  const [loaded, setLoaded] = useState(false);
  const [proposal, setProposal] = useState(null);
  const [content, setContent] = useState("");
  const [templates, setTemplates] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [input, setInput] = useState(null);
  const [meta, setMeta] = useState(null);
  const [equipments, setEquipments] = useState([]);
  const [lines, setLines] = useState([]);
  const [costs, setCosts] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [mode, setMode] = useState("view");
  const docRef = useRef(null);

  useEffect(() => {
    loadCatalog();
  }, []);

  useEffect(() => {
    (async () => {
      const [tmpls, props, inputs, metas, eqs, lns, cs] = await Promise.all([
        base44.entities.ProposalTemplate.list().catch(() => []),
        base44.entities.Proposal.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectInputData.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectCostsMeta.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectEquipment.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectLine.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectCost.filter({ deal_id: deal.id }).catch(() => []),
      ]);
      setTemplates(tmpls.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)));
      setInput(inputs[0] || null);
      setMeta(metas[0] || null);
      setEquipments(eqs);
      setLines(lns);
      setCosts(cs);
      const existing = props[0] || null;
      if (existing) {
        setProposal(existing);
        setSelectedKeys(JSON.parse(existing.items || "[]"));
        // Conteúdo vem do arquivo quando o HTML excedeu o limite do campo.
        let loadedContent = existing.content || "";
        if (existing.content_file_url) {
          try {
            const res = await fetch(existing.content_file_url);
            if (res.ok) loadedContent = await res.text();
          } catch { /* keep fallback content */ }
        }
        setContent(loadedContent);
      } else {
        // Proposta nova já nasce com a estrutura-padrão completa selecionada.
        const ordered = tmpls.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
        const keys = ordered.map((t) => t.key);
        const created = await base44.entities.Proposal.create({
          deal_id: deal.id, content: "", items: JSON.stringify(keys), status: "rascunho",
        });
        setProposal(created);
        setSelectedKeys(keys);
        setContent("");
      }
      setLoaded(true);
    })();
  }, [deal.id]);

  const ctx = useMemo(() => buildContext({ deal, input, meta, equipments, lines }), [deal, input, meta, equipments, lines]);
  const pricingHtml = useMemo(
    () => buildPricingTableHtml({ lines, equipments, costs, meta }),
    [lines, equipments, costs, meta]
  );

  const equipmentModulesHtml = useMemo(() => {
    const catalog = getCatalog();
    const sortedLines = [...lines].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    const lineIds = new Set(sortedLines.map((l) => l.id));
    const sortedEq = [...equipments]
      .filter((e) => e.line_id && lineIds.has(e.line_id))
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    return buildAllEquipmentModules({ equipments: sortedEq, lines, input, catalog });
  }, [equipments, lines, input]);

  const coverHtml = useMemo(
    () => buildCoverHtml({ deal, input, meta, equipments }),
    [deal, input, meta, equipments]
  );

  const withTokens = (html) => html
    .replaceAll("{{tabela_precos}}", pricingHtml || "")
    .replaceAll("{{modulos_equipamentos}}", equipmentModulesHtml || "");

  // O conteúdo editado mantém os tokens; eles são expandidos só na visualização/exportação
  // (tabelas e módulos automáticos não passam pelo editor para não serem desconfigurados).
  const renderedContent = useMemo(() => withTokens(content), [content, pricingHtml, equipmentModulesHtml]);

  // Re-monta o corpo a partir dos itens selecionados (sobrescreve edições manuais do corpo).
  const assemble = async () => {
    await loadCatalog();
    const selected = templates.filter((t) => selectedKeys.includes(t.key));
    setContent(withTokens(buildBodyHtml(selected, ctx)));
    setDirty(true);
  };

  // Montagem automática: proposta sem corpo já nasce montada com os dados atuais.
  useEffect(() => {
    if (!loaded || content || !templates.length) return;
    assemble();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, templates.length]);

  const toggleItem = (key) => {
    setSelectedKeys((cur) => {
      const next = cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key];
      const selected = templates.filter((t) => next.includes(t.key));
      setContent(buildBodyHtml(selected, ctx));
      setDirty(true);
      return next;
    });
  };

  const moveTemplate = async (id, dir) => {
    const ordered = [...templates].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    const i = ordered.findIndex((t) => t.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= ordered.length) return;
    [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
    await base44.entities.ProposalTemplate.bulkUpdate(
      ordered.map((t, idx) => ({ id: t.id, sort_order: idx }))
    );
    const reordered = ordered.map((t, idx) => ({ ...t, sort_order: idx }));
    setTemplates(reordered);
    const selected = reordered.filter((t) => selectedKeys.includes(t.key));
    setContent(withTokens(buildBodyHtml(selected, ctx)));
    setDirty(true);
  };

  const persist = async () => {
    if (!proposal) return;
    setSaving(true);
    try {
      // Garante que nenhuma imagem base64 seja gravada no campo de conteúdo.
      const safe = await externalizeImages(content, base44.integrations.Core.UploadFile);
      if (safe !== content) setContent(safe);
      const items = JSON.stringify(selectedKeys);
      try {
        await base44.entities.Proposal.update(proposal.id, { content: safe, content_file_url: "", items });
      } catch (err) {
        const msg = err?.message || String(err);
        if (msg.includes("exceeds the maximum allowed size")) {
          // HTML grande demais — grava como arquivo e guarda a URL.
          const blob = new Blob([safe], { type: "text/html" });
          const file = new File([blob], `proposta-${proposal.id}.html`, { type: "text/html" });
          const { file_url } = await base44.integrations.Core.UploadFile({ file });
          await base44.entities.Proposal.update(proposal.id, { content: "", content_file_url: file_url, items });
        } else {
          throw err;
        }
      }
      setDirty(false);
    } finally { setSaving(false); }
  };

  useEffect(() => {
    if (!proposal || !dirty) return;
    const t = setTimeout(persist, 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, selectedKeys, dirty, proposal]);

  const exportPdf = async () => {
    setExporting(true);
    try {
      await exportProposalToPDF({
        title: `Proposta ${deal?.company_name || ""} ${meta?.proposal_code || ""}`.trim(),
        coverHtml,
        bodyHtml: renderedContent,
        chromeCtx: { deal, input, meta },
      });
    } finally { setExporting(false); }
  };

  if (!loaded) return <Spinner label="Carregando proposta..." />;

  return (
    <div className="grid lg:grid-cols-[260px_1fr] gap-5 items-start">
      <ItemPicker templates={templates} selectedKeys={selectedKeys} onToggle={toggleItem} onMove={moveTemplate} />

      <div className="space-y-4 min-w-0">
        <div className="rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-muted/30 rounded-t-2xl">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <FileText className="w-4 h-4 text-primary" /> Documento da proposta
            </div>
            <div className="flex items-center gap-3">
              <div className="flex rounded-lg border border-border overflow-hidden">
                {[
                  { key: "view", label: "Visualizar", icon: Eye },
                  { key: "edit", label: "Ajustar", icon: Pencil },
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setMode(key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold ${
                      mode === key ? "bg-primary text-white" : "text-muted-foreground hover:bg-muted/40"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {label}
                  </button>
                ))}
              </div>
              <button
                onClick={assemble}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary border border-primary/30 hover:bg-primary/5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Montar proposta
              </button>
              <button
                onClick={exportPdf}
                disabled={exporting || !content}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-primary hover:bg-accent disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" /> {exporting ? "Gerando PDF..." : "Exportar PDF"}
              </button>
              <span className="text-[11px] text-muted-foreground">{saving ? "Salvando..." : dirty ? "Salvando..." : "Salvo"}</span>
            </div>
          </div>
          {mode === "view" ? (
            <ProposalDocument ref={docRef} coverHtml={coverHtml} bodyHtml={renderedContent} chromeCtx={{ deal, input, meta }} />
          ) : (
            <RichTextEditor
              className="proposal-editor"
              value={content}
              onChange={(v) => { setContent(v); setDirty(true); }}
            />
          )}
        </div>
      </div>
    </div>
  );
}