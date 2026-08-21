import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import useAppProfile from "@/hooks/useAppProfile";
import { useToast } from "@/components/ui/use-toast";
import { PrimaryButton } from "@/components/shared/Form";
import { UserCog } from "lucide-react";

export default function MyDataTab() {
  const { user } = useAuth();
  const { profile } = useAppProfile();
  const { toast } = useToast();
  const [form, setForm] = useState({ display_name: "", position: "", phone: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        display_name: profile.display_name || user?.full_name || "",
        position: profile.position || "",
        phone: profile.phone || "",
      });
    }
  }, [profile, user]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Atualiza perfil na entidade AppUser
      if (profile?.id) {
        await base44.entities.AppUser.update(profile.id, {
          display_name: form.display_name,
          position: form.position,
          phone: form.phone,
        });
      }
      // Atualiza também o nome completo do usuário base44 (quando alterado)
      if (user && form.display_name && form.display_name !== user.full_name) {
        try {
          await base44.auth.updateMe({ full_name: form.display_name });
        } catch {
          /* ignore updateMe restrictions */
        }
      }
      toast({ title: "Dados salvos", description: "Suas informações foram atualizadas." });
    } catch (err) {
      toast({ variant: "destructive", title: "Erro ao salvar", description: err?.message || "Tente novamente." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-5">
        <h2 className="font-heading text-xl font-bold text-foreground">Meus dados</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Atualize suas informações pessoais.</p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-border">
          <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-white text-lg font-bold">
            {(form.display_name || user?.email || "?").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="font-bold text-foreground">{form.display_name || "Novo usuário"}</div>
            <div className="text-sm text-muted-foreground">{user?.email}</div>
            <div className="flex items-center gap-1 text-xs text-primary mt-1">
              <UserCog className="w-3 h-3" /> {profile?.is_admin ? "Administrador" : profile?.group_name || "Usuário"}
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <Field label="Nome completo">
            <input
              value={form.display_name}
              onChange={set("display_name")}
              className="input-base"
              placeholder="Seu nome"
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Cargo">
              <input
                value={form.position}
                onChange={set("position")}
                className="input-base"
                placeholder="Ex.: Vendedor"
              />
            </Field>
            <Field label="Telefone">
              <input
                value={form.phone}
                onChange={set("phone")}
                className="input-base"
                placeholder="(00) 00000-0000"
              />
            </Field>
          </div>
          <div className="pt-2">
            <PrimaryButton type="submit" disabled={saving}>
              {saving ? "Salvando..." : "Salvar dados"}
            </PrimaryButton>
          </div>
        </form>
      </div>

      <style>{`
        .input-base {
          width: 100%;
          padding: 0.5rem 0.75rem;
          height: 2.5rem;
          border-radius: 0.5rem;
          border: 1px solid hsl(var(--border));
          background: hsl(var(--card));
          font-size: 0.875rem;
          color: hsl(var(--foreground));
          outline: none;
        }
        .input-base:focus { box-shadow: 0 0 0 2px hsl(var(--primary)/0.25); border-color: hsl(var(--primary)); }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">{label}</span>
      {children}
    </label>
  );
}