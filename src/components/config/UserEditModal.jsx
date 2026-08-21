import React, { useState, useEffect } from "react";
import Modal from "@/components/shared/Modal";
import { PrimaryButton, SecondaryButton, FormField, TextInput, Select } from "@/components/shared/Form";
import { useToast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";

export default function UserEditModal({ open, onClose, onReload, user, groups = [] }) {
  const { toast } = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && user) {
      setForm({
        display_name: user.display_name || "",
        group_id: user.group_id || "",
        is_active: user.is_active !== false,
        position: user.position || "",
        phone: user.phone || "",
      });
    }
  }, [open, user]);

  if (!form) return null;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target ? e.target.value : e });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const grp = groups.find((g) => g.id === form.group_id);
      await base44.entities.AppUser.update(user.id, {
        display_name: form.display_name,
        group_id: form.group_id || null,
        group_name: grp ? grp.name : "",
        is_active: form.is_active,
        position: form.position,
        phone: form.phone,
      });
      toast({ title: "Usuário atualizado", description: form.display_name || user.email });
      onReload?.();
      onClose();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro ao atualizar", description: err?.message || "Tente novamente." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Editar usuário" size="md">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-white"
            style={{ backgroundColor: "#006341" }}
          >
            {(form.display_name || user.email || "?").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">{user.email}</div>
            <div className="text-xs text-muted-foreground">Atualize os dados do usuário abaixo.</div>
          </div>
        </div>

        <FormField label="Nome">
          <TextInput value={form.display_name} onChange={set("display_name")} placeholder="Nome completo" />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Cargo">
            <TextInput value={form.position} onChange={set("position")} placeholder="Ex.: Vendedor" />
          </FormField>
          <FormField label="Telefone">
            <TextInput value={form.phone} onChange={set("phone")} placeholder="(00) 00000-0000" />
          </FormField>
        </div>

        <FormField label="Grupo">
          <Select value={form.group_id} onChange={set("group_id")}>
            <option value="">Sem grupo</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Status">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setForm({ ...form, is_active: true })}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border ${
                form.is_active
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              Ativo
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, is_active: false })}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border ${
                !form.is_active
                  ? "bg-rose-50 text-rose-700 border-rose-300"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              Inativo
            </button>
          </div>
        </FormField>

        <div className="flex justify-end gap-2 pt-2">
          <SecondaryButton type="button" onClick={onClose}>
            Cancelar
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Salvando..." : "Salvar alterações"}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}