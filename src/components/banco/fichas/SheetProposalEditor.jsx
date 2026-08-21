/**
 * Editor da seção de proposta de uma Ficha Técnica.
 * Permite definir:
 *  - Descrição do equipamento (texto da caixa lateral na proposta)
 *  - Linhas da tabela "Dados Técnicos" (rótulo + fonte + chave/campo + unidade)
 *  - Características Construtivas (bullets em HTML — rich text)
 */
import React, { useEffect, useState } from "react";
import { Plus, Trash2, GripVertical } from "lucide-react";
import RichTextEditor from "@/components/crm/ficha/proposal/RichTextEditor";
import SheetImageUploader from "./SheetImageUploader";

const parseArr = (raw) => { try { return JSON.parse(raw || "[]"); } catch { return []; } };

const SOURCE_OPTIONS = [
  { value: "spec", label: "Resposta da ficha (componente)" },
  { value: "line", label: "Dados da linha (envelope, velocidade, etc.)" },
  { value: "input", label: "Dados do projeto (estado, cidade, etc.)" },
  { value: "fixed", label: "Valor fixo" },
];

const LINE_KEYS = [
  "envelope_a", "envelope_l", "envelope_c", "tunnel_a", "tunnel_l",
  "speed_min", "speed_avg", "speed_max", "conveyor_capacity",
  "load_min", "load_avg", "load_max", "material", "heaviest_envelope",
  "pieces_per_rack", "weight_per_piece", "rack_pitch", "process_max_speed",
  "hours_per_shift", "days_per_month", "shifts", "efficiency",
];

export default function SheetProposalEditor({ sheet, entries, onSave }) {
  const [description, setDescription] = useState(sheet?.proposal_description || "");
  const [constructive, setConstructive] = useState(sheet?.proposal_constructive_items || "");
  const [techRows, setTechRows] = useState(() => parseArr(sheet?.proposal_tech_rows));
  const [mainImage, setMainImage] = useState(sheet?.proposal_main_image || "");
  const [gallery, setGallery] = useState(() => parseArr(sheet?.proposal_gallery));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDescription(sheet?.proposal_description || "");
    setConstructive(sheet?.proposal_constructive_items || "");
    setTechRows(parseArr(sheet?.proposal_tech_rows));
    setMainImage(sheet?.proposal_main_image || "");
    setGallery(parseArr(sheet?.proposal_gallery));
  }, [sheet?.id]);

  const specKeys = (entries || [])
    .filter((e) => e.equipment_type === sheet?.name)
    .map((e) => e.component);

  const addRow = () => setTechRows((r) => [...r, { label: "", source: "spec", key: "", unit: "" }]);
  const removeRow = (i) => setTechRows((r) => r.filter((_, j) => j !== i));
  const updateRow = (i, field, val) =>
    setTechRows((r) => r.map((row, j) => j === i ? { ...row, [field]: val } : row));

  const save = async () => {
    setSaving(true);
    try {
      await onSave({
        proposal_description: description,
        proposal_tech_rows: JSON.stringify(techRows),
        proposal_constructive_items: constructive,
        proposal_main_image: mainImage,
        proposal_gallery: JSON.stringify(gallery),
      });
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-card p-4">
        <SheetImageUploader
          mainImage={mainImage}
          gallery={gallery}
          onChange={({ mainImage: m, gallery: g }) => { setMainImage(m); setGallery(g); }}
        />
      </div>

      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        <Label>Descrição do equipamento (caixa lateral na proposta)</Label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none"
          placeholder="Texto descritivo que aparece na caixa ao lado da foto na proposta..."
        />
      </div>

      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <Label>Linhas da tabela &quot;Dados Técnicos&quot;</Label>
          <button
            onClick={addRow}
            className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-primary text-white text-xs font-semibold hover:bg-accent"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar linha
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          Cada linha da tabela tem um rótulo, uma fonte de valor e uma unidade. Arraste para reordenar.
        </p>
        {techRows.length === 0 && (
          <p className="text-xs text-muted-foreground py-4 text-center">Nenhuma linha ainda. Clique em "Adicionar linha".</p>
        )}
        <div className="space-y-2">
          {techRows.map((row, i) => (
            <div key={i} className="grid grid-cols-[20px_1fr_1fr_1fr_80px_32px] gap-2 items-center">
              <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
              <input
                value={row.label}
                onChange={(e) => updateRow(i, "label", e.target.value)}
                placeholder="Rótulo (ex: Tamanho Linear)"
                className="h-8 rounded-lg border border-border bg-background px-2 text-xs"
              />
              <select
                value={row.source}
                onChange={(e) => updateRow(i, "source", e.target.value)}
                className="h-8 rounded-lg border border-border bg-background px-2 text-xs"
              >
                {SOURCE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {row.source === "spec" ? (
                <select
                  value={row.key}
                  onChange={(e) => updateRow(i, "key", e.target.value)}
                  className="h-8 rounded-lg border border-border bg-background px-2 text-xs"
                >
                  <option value="">-- Componente --</option>
                  {specKeys.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              ) : row.source === "line" ? (
                <select
                  value={row.key}
                  onChange={(e) => updateRow(i, "key", e.target.value)}
                  className="h-8 rounded-lg border border-border bg-background px-2 text-xs"
                >
                  <option value="">-- Campo da linha --</option>
                  {LINE_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              ) : (
                <input
                  value={row.key}
                  onChange={(e) => updateRow(i, "key", e.target.value)}
                  placeholder={row.source === "fixed" ? "Valor fixo" : "Campo"}
                  className="h-8 rounded-lg border border-border bg-background px-2 text-xs"
                />
              )}
              <input
                value={row.unit}
                onChange={(e) => updateRow(i, "unit", e.target.value)}
                placeholder="Unidade"
                className="h-8 rounded-lg border border-border bg-background px-2 text-xs"
              />
              <button onClick={() => removeRow(i)} className="p-1.5 text-destructive hover:bg-destructive/10 rounded-md">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        <Label>Características Construtivas (bullets na proposta)</Label>
        <RichTextEditor
          className="template-editor rounded-xl border border-input overflow-hidden"
          value={constructive}
          onChange={setConstructive}
        />
      </div>

      <div className="flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className="px-5 h-10 rounded-full bg-primary text-white text-sm font-semibold hover:bg-accent disabled:opacity-60"
        >
          {saving ? "Salvando..." : "Salvar dados de proposta"}
        </button>
      </div>
    </div>
  );
}

function Label({ children }) {
  return <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{children}</label>;
}