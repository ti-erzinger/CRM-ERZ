import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, Pencil, Tag } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { FormField, TextInput, TextArea, PrimaryButton, SecondaryButton } from "@/components/shared/Form";
import { formatCurrency } from "@/lib/constants";

const empty = { name: "", description: "", category: "", price: "" };

export default function ProductsServicesTab() {
  const { toast } = useToast();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => base44.entities.ProductService.list().then(setItems).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (p) => { setEditing(p); setForm({ name: p.name, description: p.description || "", category: p.category || "", price: p.price ?? "" }); setOpen(true); };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: form.price === "" ? undefined : Number(form.price) };
      if (editing) await base44.entities.ProductService.update(editing.id, payload);
      else await base44.entities.ProductService.create(payload);
      toast({ title: "Salvo" });
      setOpen(false);
      load();
    } finally { setSaving(false); }
  };

  const remove = async (p) => {
    if (!confirm(`Excluir "${p.name}"?`)) return;
    await base44.entities.ProductService.delete(p.id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2.5">
            <Tag className="w-5 h-5 text-indigo-600" /> Produtos e serviços
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">Catálogo de soluções ofertadas pela Erzinger.</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Adicionar
        </button>
      </div>

      <div className="rounded-xl border border-border bg-card divide-y divide-border">
        {items === null && (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">Carregando...</div>
        )}
        {items?.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">Nenhum produto ou serviço cadastrado.</div>
        )}
        {items?.map((p) => (
          <div key={p.id} className="flex items-start gap-3 px-4 py-3.5 hover:bg-muted/20">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Tag className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground">{p.name}</span>
                {p.category && <span className="px-2 py-0.5 rounded-md bg-muted text-xs text-muted-foreground">{p.category}</span>}
                {p.price != null && <span className="text-sm font-semibold text-primary">{formatCurrency(p.price)}</span>}
              </div>
              {p.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{p.description}</p>}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={() => openEdit(p)} className="p-1.5 rounded-md text-primary hover:bg-primary/5"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => remove(p)} className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Editar produto/serviço" : "Adicionar produto/serviço"} size="lg">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Nome" required>
              <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required autoFocus />
            </FormField>
            <FormField label="Categoria">
              <TextInput value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Ex.: Cabines" />
            </FormField>
            <FormField label="Preço base (R$)">
              <TextInput type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0" />
            </FormField>
          </div>
          <FormField label="Descrição">
            <TextArea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
          </FormField>
          <div className="flex justify-end gap-2">
            <SecondaryButton type="button" onClick={() => setOpen(false)}>Cancelar</SecondaryButton>
            <PrimaryButton type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar"}</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}