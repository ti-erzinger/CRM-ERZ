import React, { useState } from "react";
import Modal from "@/components/shared/Modal";
import { PrimaryButton, SecondaryButton, FormField, TextInput, Select } from "@/components/shared/Form";
import { useToast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";

export default function InviteUserModal({ open, onClose, onReload, groups = [] }) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [group_id, setGroupId] = useState("");
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEmail("");
    setRole("user");
    setGroupId("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast({ variant: "destructive", title: "E-mail inválido", description: "Informe um e-mail válido." });
      return;
    }
    setSaving(true);
    try {
      await base44.users.inviteUser(email, role || "user");
      const grp = groups.find((g) => g.id === group_id);
      await base44.entities.AppUser.create({
        email,
        display_name: email.split("@")[0],
        role: role || "user",
        is_admin: role === "admin",
        is_active: true,
        group_id: group_id || null,
        group_name: grp ? grp.name : "",
      });
      toast({ title: "Convite enviado", description: `E-mail enviado para ${email}.` });
      reset();
      onReload?.();
      onClose();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro ao convidar", description: err?.message || "Tente novamente." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Convidar usuário" size="md">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <span className="text-primary font-bold text-sm">@</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Convide um novo membro por e-mail. Ele receberá um convite para acessar a plataforma Erzinger Flow.
          </p>
        </div>

        <FormField label="E-mail" required>
          <TextInput
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@empresa.com.br"
            required
            autoFocus
          />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Papel">
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="user">Usuário</option>
              <option value="admin">Administrador</option>
            </Select>
          </FormField>
          <FormField label="Grupo">
            <Select value={group_id} onChange={(e) => setGroupId(e.target.value)}>
              <option value="">Sem grupo</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <SecondaryButton type="button" onClick={onClose}>
            Cancelar
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Enviando convite..." : "Convidar"}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}