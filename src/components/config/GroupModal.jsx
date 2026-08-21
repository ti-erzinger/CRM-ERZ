import React, { useState, useEffect } from "react";
import Modal from "@/components/shared/Modal";
import { PrimaryButton, SecondaryButton, FormField, TextInput } from "@/components/shared/Form";
import { useToast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";
import { MODULES, GROUP_COLORS } from "@/lib/permissions";

export default function GroupModal({ open, onClose, onReload, group }) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [color, setColor] = useState(GROUP_COLORS[0]);
  const [perms, setPerms] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(group ? group.name : "");
      setColor(group ? group.color || GROUP_COLORS[0] : GROUP_COLORS[0]);
      setPerms(group ? group.permissions || [] : []);
    }
  }, [open, group]);

  const togglePerm = (key) => {
    setPerms((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ variant: "destructive", title: "Nome obrigatório" });
      return;
    }
    setSaving(true);
    try {
      const payload = { name: name.trim(), color, permissions: perms };
      if (group) {
        await base44.entities.UserGroup.update(group.id, payload);
        // Propaga nome/cor para AppUser vinculados
        const members = await base44.entities.AppUser.filter({ group_id: group.id });
        if (members.length) {
          await base44.entities.AppUser.bulkUpdate(
            members.map((m) => ({ id: m.id, group_name: payload.name }))
          );
        }
        toast({ title: "Grupo atualizado", description: payload.name });
      } else {
        await base44.entities.UserGroup.create(payload);
        toast({ title: "Grupo criado", description: payload.name });
      }
      onReload?.();
      onClose();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro ao salvar grupo", description: err?.message || "Tente novamente." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={group ? "Editar grupo" : "Novo grupo"} size="md">
      <form onSubmit={submit} className="space-y-4">
        <FormField label="Nome do grupo" required>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Vendas" required autoFocus />
        </FormField>

        <FormField label="Cor do grupo">
          <div className="flex flex-wrap gap-2">
            {GROUP_COLORS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full border-2 transition ${
                  color === c ? "border-foreground scale-110" : "border-transparent"
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Cor ${c}`}
              />
            ))}
          </div>
        </FormField>

        <FormField label="Permissões de módulo">
          <div className="space-y-2">
            {MODULES.map((m) => {
              const checked = perms.includes(m.key);
              return (
                <label
                  key={m.key}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    checked ? "bg-primary/5 border-primary/30" : "bg-card border-border"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePerm(m.key)}
                    className="w-4 h-4 accent-primary"
                  />
                  <span className="text-sm font-medium text-foreground">{m.label}</span>
                </label>
              );
            })}
          </div>
        </FormField>

        <div className="flex justify-end gap-2 pt-2">
          <SecondaryButton type="button" onClick={onClose}>
            Cancelar
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Salvando..." : group ? "Salvar alterações" : "Criar grupo"}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}