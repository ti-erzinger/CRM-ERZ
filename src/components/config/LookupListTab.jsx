import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, Pencil } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { FormField, TextInput, PrimaryButton, SecondaryButton } from "@/components/shared/Form";

export default function LookupListTab({
  lookupType,
  title,
  description,
  icon: Icon,
  placeholder = "Adicionar",
  showColor = false,
}) {
  const { toast } = useToast();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ label: "", color: "#6366f1" });
  const [saving, setSaving] = useState(false);

  const load = () =>
    base44.entities.LookupItem.filter({ type: lookupType }).then(setItems).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ label: "", color: "#6366f1" }); setOpen(true); };
  const openEdit = (it) => { setEditing(it); setForm({ label: it.label, color: it.color || "#6366f1" }); setOpen(true); };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { label: form.label };
      if (showColor) payload.color = form.color;
      if (editing) await base44.entities.LookupItem.update(editing.id, payload);
      else await base44.entities.LookupItem.create({ type: lookupType, ...payload });
      toast({ title: "Salvo" });
      setOpen(false);
      load();
    } finally { setSaving(false); }
  };

  const remove = async (it) => {
    if (!confirm(`Excluir "${it.label}"?`)) return;
    await base44.entities.LookupItem.delete(it.id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2.5">
            {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
            {title}
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 shadow-sm"
        >
          <Plus className="w-4 h-4" /> {placeholder}
        </button>
      </div>

      <div className="rounded-xl border border-border bg-card divide-y divide-border">
        {items === null && (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">Carregando...</div>
        )}
        {items?.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">Nenhum item cadastrado ainda.</div>
        )}
        {items?.map((it, i) => (
          <div key={it.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/20">
            <span className="w-8 text-xs font-semibold text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            {showColor && it.color && <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: it.color }} />}
            <span className="flex-1 font-medium text-foreground">{it.label}</span>
            <button onClick={() => openEdit(it)} className="p-1.5 rounded-md text-primary hover:bg-primary/5">
              <Pencil className="w-4 h-4" />
            </button>
            <button onClick={() => remove(it)} className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Editar" : "Adicionar"}>
        <form onSubmit={submit} className="space-y-4">
          <FormField label="Nome" required>
            <TextInput value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} required autoFocus />
          </FormField>
          {showColor && (
            <FormField label="Cor">
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="h-10 w-16 rounded-lg border border-input bg-card cursor-pointer"
              />
            </FormField>
          )}
          <div className="flex justify-end gap-2">
            <SecondaryButton type="button" onClick={() => setOpen(false)}>Cancelar</SecondaryButton>
            <PrimaryButton type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar"}</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}