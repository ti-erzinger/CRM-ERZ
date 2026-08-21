import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, FileText, FileCheck2, Eye } from "lucide-react";
import EntryRow from "./EntryRow";
import SheetProposalEditor from "./SheetProposalEditor";
import SheetModulePreview from "./SheetModulePreview";

const parseArr = (raw) => { try { return JSON.parse(raw || "[]"); } catch { return []; } };

/** Editor da ficha técnica selecionada — modelos, entradas e dados de proposta. */
export default function SheetEditor({ sheet, entries, onSave, onDeleteSheet }) {
  const [modelsText, setModelsText] = useState("");
  const [draft, setDraft] = useState([]);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("ficha");

  useEffect(() => {
    setModelsText(parseArr(sheet?.models).join("\n"));
    setDraft(
      [...entries]
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        .map((e) => ({ ...e }))
    );
  }, [sheet?.id, entries]);

  const setEntry = (i, next) => setDraft((d) => d.map((e, idx) => (idx === i ? next : e)));
  const addEntry = () =>
    setDraft((d) => [...d, { component: "", question: "", resp: "E.V", default_answer: "", is_default: true, sort_order: d.length }]);
  const removeEntry = (i) => setDraft((d) => d.filter((_, idx) => idx !== i));
  const moveEntry = (i, dir) =>
    setDraft((d) => {
      const j = i + dir;
      if (j < 0 || j >= d.length) return d;
      const n = [...d];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const save = async () => {
    setSaving(true);
    try {
      const models = modelsText.split("\n").map((m) => m.trim()).filter(Boolean);
      const cleaned = draft
        .filter((e) => (e.component || "").trim())
        .map((e, i) => ({ ...e, sort_order: i, is_default: e.is_default !== false }));
      await onSave({ models: JSON.stringify(models) }, cleaned);
    } finally { setSaving(false); }
  };

  const saveProposalData = async (proposalPatch) => {
    await onSave(proposalPatch, null);
  };

  const defaultCount = draft.filter((e) => e.is_default !== false).length;

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border bg-muted/30">
        <div className="min-w-0">
          <div className="font-heading font-bold text-lg text-foreground truncate">{sheet?.name}</div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {draft.length} {draft.length === 1 ? "item" : "itens"} · {defaultCount} padrão
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onDeleteSheet}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-semibold text-destructive border border-destructive/30 hover:bg-destructive/5"
          >
            <Trash2 className="w-3.5 h-3.5" /> Excluir ficha
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg text-xs font-semibold text-white bg-primary hover:bg-accent disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" /> {saving ? "Salvando..." : "Salvar ficha"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border px-5 pt-3 gap-1">
        {[
          { key: "ficha", label: "Ficha Técnica", icon: FileText },
          { key: "proposta", label: "Dados de Proposta", icon: FileCheck2 },
          { key: "previa", label: "Prévia do módulo", icon: Eye },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors ${
              activeTab === key
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {activeTab === "previa" ? (
        <div className="p-4">
          <SheetModulePreview sheet={sheet} entries={entries} />
        </div>
      ) : activeTab === "proposta" ? (
        <div className="p-5">
          <SheetProposalEditor
            sheet={sheet}
            entries={entries}
            onSave={saveProposalData}
          />
        </div>
      ) : (
      <div className="p-5 space-y-5">
        {/* Modelos / configurações */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            Modelos / configurações (um por linha)
          </label>
          <textarea
            value={modelsText}
            onChange={(e) => setModelsText(e.target.value)}
            rows={Math.min(6, Math.max(2, modelsText.split("\n").length))}
            className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
            placeholder="AUTOMÁTICA - AÇO CARBONO - FIXA&#10;AUTOMÁTICA - AÇO CARBONO - ROLL ON/OFF"
          />
        </div>

        {/* Entradas / componentes */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-primary" />
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Entradas (seleção de equipamentos)
              </label>
            </div>
            <button
              onClick={addEntry}
              className="inline-flex items-center gap-1 px-2.5 h-7 rounded-md text-[11px] font-semibold text-primary border border-primary/30 hover:bg-primary/5"
            >
              <Plus className="w-3 h-3" /> Adicionar item
            </button>
          </div>
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="grid grid-cols-[1.1fr_1.4fr_64px_1.2fr_44px_56px] gap-2 px-3 py-2 bg-primary/10 text-[11px] font-bold uppercase tracking-wider text-primary">
              <span>Componente</span><span>Entrada</span><span className="text-center">Resp.</span>
              <span>Resposta predefinida</span>
              <span className="text-center" title="Incluir por padrão">Padrão</span>
              <span></span>
            </div>
            {draft.length === 0 ? (
              <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                Nenhum item. Clique em "Adicionar item" para começar.
              </div>
            ) : (
              draft.map((e, i) => (
                <EntryRow
                  key={i}
                  entry={e}
                  index={i}
                  total={draft.length}
                  onChange={(next) => setEntry(i, next)}
                  onMove={(dir) => moveEntry(i, dir)}
                  onDelete={() => removeEntry(i)}
                />
              ))
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  );
}