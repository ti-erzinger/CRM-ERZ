import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { PrimaryButton } from "@/components/shared/Form";
import { Building2, Upload, Lock } from "lucide-react";
import { formatCEP, formatCNPJ } from "@/lib/constants";

export default function AccountDataTab({ isAdmin }) {
  const { toast } = useToast();
  const [account, setAccount] = useState(null);
  const [form, setForm] = useState({ company_name: "", cnpj: "", address: "", logo_url: "" });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const list = await base44.entities.AccountInfo.list().catch(() => []);
      const acc = (list && list[0]) || null;
      setAccount(acc);
      if (acc) {
        setForm({
          company_name: acc.company_name || "",
          cnpj: acc.cnpj || "",
          address: acc.address || "",
          logo_url: acc.logo_url || "",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        company_name: form.company_name,
        cnpj: form.cnpj.replace(/\D/g, ""),
        address: form.address,
        logo_url: form.logo_url,
        version: account?.version || "1.0.0",
      };
      if (account?.id) {
        await base44.entities.AccountInfo.update(account.id, payload);
      } else {
        await base44.entities.AccountInfo.create(payload);
      }
      toast({ title: "Dados da conta salvos", description: "As informações foram atualizadas." });
      load();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro ao salvar", description: err?.message || "Tente novamente." });
    } finally {
      setSaving(false);
    }
  };

  const onLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setForm((f) => ({ ...f, logo_url: file_url }));
      toast({ title: "Logotipo carregado" });
    } catch (err) {
      toast({ variant: "destructive", title: "Falha no upload", description: err?.message });
    }
  };

  if (loading) return <div className="text-sm text-muted-foreground">Carregando dados da conta...</div>;

  return (
    <div>
      <div className="mb-5">
        <h2 className="font-heading text-xl font-bold text-foreground">Dados da conta</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Informações institucionais da conta Erzinger.</p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 max-w-2xl">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-border">
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden">
            {form.logo_url ? (
              <img src={form.logo_url} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <Building2 className="w-6 h-6 text-primary" />
            )}
          </div>
          <div className="flex-1">
            <div className="font-bold text-foreground">{form.company_name || "Conta Erzinger"}</div>
            <div className="text-xs text-muted-foreground">
              {account?.created_date ? `Criada em ${new Date(account.created_date).toLocaleDateString("pt-BR")}` : "Conta recém-criada"} · Versão {account?.version || "1.0.0"}
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <Field label="Nome da empresa">
            <input
              value={form.company_name}
              onChange={set("company_name")}
              disabled={!isAdmin}
              className="input-base disabled:opacity-60"
              placeholder="Erzinger Equipamentos Ltda."
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="CNPJ">
              <input
                value={formatCNPJ(form.cnpj)}
                onChange={(e) => setForm({ ...form, cnpj: e.target.value.replace(/\D/g, "") })}
                disabled={!isAdmin}
                className="input-base disabled:opacity-60"
                placeholder="00.000.000/0000-00"
              />
            </Field>
            <Field label="Endereço">
              <input
                value={form.address}
                onChange={set("address")}
                disabled={!isAdmin}
                className="input-base disabled:opacity-60"
                placeholder="Rua, número, cidade — UF, CEP"
              />
            </Field>
          </div>

          <Field label="Logotipo">
            <div className="flex items-center gap-3">
              <input
                value={form.logo_url}
                onChange={set("logo_url")}
                disabled={!isAdmin}
                className="input-base flex-1 disabled:opacity-60"
                placeholder="https://..."
              />
              <label className={`inline-flex items-center gap-2 px-3 py-2.5 rounded-lg border border-border bg-muted text-sm font-medium ${isAdmin ? "cursor-pointer hover:bg-muted/70" : "opacity-50 pointer-events-none"}`}>
                <Upload className="w-4 h-4" />
                Enviar
                <input type="file" accept="image/*" className="hidden" onChange={onLogoUpload} disabled={!isAdmin} />
              </label>
            </div>
          </Field>

          <div className="pt-2 flex items-center justify-between">
            {isAdmin ? (
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition shadow-sm disabled:opacity-60"
              >
                {saving ? "Salvando..." : "Salvar alterações"}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="w-3.5 h-3.5" /> Apenas administradores podem editar
              </span>
            )}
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