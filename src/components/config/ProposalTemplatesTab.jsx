import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, Pencil, FileText } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { FormField, TextInput, PrimaryButton, SecondaryButton } from "@/components/shared/Form";
import { AVAILABLE_VARIABLES } from "@/lib/proposalTemplate";
import RichTextEditor from "@/components/crm/ficha/proposal/RichTextEditor";
import { externalizeImages } from "@/lib/proposalImages";

const CATEGORIES = [
  { value: "capa", label: "Capa" },
  { value: "equipamento", label: "Equipamento" },
  { value: "secao", label: "Seção" },
  { value: "rodape", label: "Rodapé" },
];

const empty = { key: "", title: "", category: "equipamento", body: "", sort_order: 0 };

export default function ProposalTemplatesTab() {
  const { toast } = useToast();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () =>
    base44.entities.ProposalTemplate.list()
      .then((r) => setItems(r.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))))
      .catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ key: p.key, title: p.title, category: p.category || "equipamento", body: p.body || "", sort_order: p.sort_order ?? 0 });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = await externalizeImages(form.body, base44.integrations.Core.UploadFile);
      const payload = { ...form, body, sort_order: Number(form.sort_order) || 0 };
      if (editing) await base44.entities.ProposalTemplate.update(editing.id, payload);
      else await base44.entities.ProposalTemplate.create(payload);
      toast({ title: "Modelo salvo" });
      setOpen(false);
      load();
    } finally { setSaving(false); }
  };

  const remove = async (p) => {
    if (!confirm(`Excluir "${p.title}"?`)) return;
    await base44.entities.ProposalTemplate.delete(p.id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-indigo-600" /> Modelos de proposta
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Textos-padrão reutilizáveis. Use <code className="text-xs bg-muted px-1 py-0.5 rounded">[campo]</code> para puxar dados do projeto automaticamente.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Adicionar modelo
        </button>
      </div>

      <div className="rounded-xl border border-border bg-card divide-y divide-border">
        {items === null && (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">Carregando...</div>
        )}
        {items?.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">Nenhum modelo cadastrado ainda.</div>
        )}
        {items?.map((p) => (
          <div key={p.id} className="flex items-start gap-3 px-4 py-3.5 hover:bg-muted/20">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground">{p.title}</span>
                <span className="px-2 py-0.5 rounded-md bg-muted text-xs text-muted-foreground uppercase tracking-wider">{p.category}</span>
                <span className="text-xs text-muted-foreground font-mono">{p.key}</span>
              </div>
              {p.body && (
                <p
                  className="text-sm text-muted-foreground mt-1 line-clamp-2 [&_p]:inline [&_p]:m-0"
                  dangerouslySetInnerHTML={{ __html: p.body }}
                />
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={() => openEdit(p)} className="p-1.5 rounded-md text-primary hover:bg-primary/5"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => remove(p)} className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Editar modelo" : "Adicionar modelo"} size="lg">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Chave" required>
              <TextInput value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} placeholder="EQUIPAMENTO_CT300" required autoFocus />
            </FormField>
            <FormField label="Título" required>
              <TextInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </FormField>
            <FormField label="Categoria">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </FormField>
            <FormField label="Ordem">
              <TextInput type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Texto (use [campo] para variáveis)">
            <RichTextEditor
              className="template-editor rounded-xl border border-input overflow-hidden"
              value={form.body}
              onChange={(v) => setForm({ ...form, body: v })}
            />
          </FormField>
          <p className="text-xs text-muted-foreground">
            Variáveis disponíveis: {AVAILABLE_VARIABLES.map((v) => `[${v}]`).join("  ")}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Tokens especiais: <code className="bg-muted px-1 py-0.5 rounded">{"{{modulos_equipamentos}}"}</code> — insere automaticamente um bloco por equipamento do projeto &nbsp;·&nbsp; <code className="bg-muted px-1 py-0.5 rounded">{"{{tabela_precos}}"}</code> — tabela de preço de venda
          </p>
          <div className="flex justify-end gap-2">
            <SecondaryButton type="button" onClick={() => setOpen(false)}>Cancelar</SecondaryButton>
            <PrimaryButton type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar"}</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}