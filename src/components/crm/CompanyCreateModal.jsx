import React, { useState, useEffect, useMemo } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { FormField, TextInput, Select, PrimaryButton, SecondaryButton } from "@/components/shared/Form";
import {
  COMPANY_CATEGORIES, COMPANY_ORIGINS, formatCNPJ, formatPhone, formatCEP, normalizeCNPJ,
} from "@/lib/constants";
import { AlertCircle } from "lucide-react";

const empty = {
  name: "", cnpj: "", legal_name: "", category: "cliente_em_potencial",
  origin: "", sector: "", owner: "", email: "", phone: "",
  website: "", social_media: "", postal_code: "", city: "", state: "",
  country: "Brasil", ranking: 0,
};

export default function CompanyCreateModal({ open, onOpenChange, onSave, company, existingCNPJs = [], user }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setError("");
      setForm(
        company
          ? { ...empty, ...company, ranking: company.ranking || 0 }
          : { ...empty, owner: user?.full_name || "" }
      );
    }
  }, [open, company, user]);

  const set = (k) => (e) => {
    const v = e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    if (k === "cnpj") setError("");
  };

  const duplicateCNPJ = useMemo(() => {
    const c = normalizeCNPJ(form.cnpj);
    if (!c) return null;
    if (company && normalizeCNPJ(company.cnpj) === c) return null;
    return existingCNPJs.includes(c) ? c : null;
  }, [form.cnpj, existingCNPJs, company]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name?.trim()) {
      setError("Nome da empresa é obrigatório.");
      return;
    }
    if (duplicateCNPJ) {
      setError("Já existe uma empresa com este CNPJ. Duplicidade não permitida.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({
        ...form,
        cnpj: form.cnpj ? formatCNPJ(form.cnpj) : "",
        phone: form.phone ? formatPhone(form.phone) : "",
        postal_code: form.postal_code ? formatCEP(form.postal_code) : "",
        ranking: Number(form.ranking) || 0,
      });
    } catch (err) {
      setError(err?.message || "Erro ao salvar empresa.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{company ? "Editar empresa" : "Adicionar empresa"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4 pt-2">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Nome" required>
              <TextInput value={form.name} onChange={set("name")} required placeholder="Nome fantasia" />
            </FormField>
            <FormField label="Razão Social">
              <TextInput value={form.legal_name} onChange={set("legal_name")} placeholder="Razão social oficial" />
            </FormField>
            <FormField label="CNPJ">
              <TextInput
                value={form.cnpj}
                onChange={set("cnpj")}
                placeholder="00.000.000/0000-00"
              />
            </FormField>
            <FormField label="Categoria">
              <Select value={form.category} onChange={set("category")}>
                {COMPANY_CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Origem">
              <Select value={form.origin} onChange={set("origin")}>
                <option value="">Selecione...</option>
                {COMPANY_ORIGINS.map((o) => (
                  <option key={o.key} value={o.key}>{o.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Setor">
              <TextInput value={form.sector} onChange={set("sector")} placeholder="Ex.: Estrutura Metálica" />
            </FormField>
            <FormField label="Responsável">
              <TextInput value={form.owner} onChange={set("owner")} placeholder="Vendedor responsável" />
            </FormField>
            <FormField label="Ranking (0-3 estrelas)">
              <Select value={String(form.ranking || 0)} onChange={(e) => setForm({ ...form, ranking: Number(e.target.value) })}>
                <option value="0">0 estrelas</option>
                <option value="1">1 estrela</option>
                <option value="2">2 estrelas</option>
                <option value="3">3 estrelas</option>
              </Select>
            </FormField>
            <FormField label="Email">
              <TextInput type="email" value={form.email} onChange={set("email")} placeholder="contato@empresa.com.br" />
            </FormField>
            <FormField label="Telefone">
              <TextInput value={form.phone} onChange={set("phone")} placeholder="(00) 0000-0000" />
            </FormField>
            <FormField label="Website">
              <TextInput value={form.website} onChange={set("website")} placeholder="www.empresa.com.br" />
            </FormField>
            <FormField label="Redes Sociais">
              <TextInput value={form.social_media} onChange={set("social_media")} placeholder="LinkedIn / Instagram" />
            </FormField>
            <FormField label="CEP">
              <TextInput value={form.postal_code} onChange={set("postal_code")} placeholder="00000-000" />
            </FormField>
            <FormField label="Cidade">
              <TextInput value={form.city} onChange={set("city")} />
            </FormField>
            <FormField label="Estado">
              <TextInput value={form.state} onChange={set("state")} />
            </FormField>
            <FormField label="País">
              <TextInput value={form.country} onChange={set("country")} />
            </FormField>
          </div>

          {duplicateCNPJ && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 text-destructive text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>Já existe uma empresa cadastrada com este CNPJ.</span>
            </div>
          )}
          {error && !duplicateCNPJ && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 text-destructive text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <DialogFooter className="pt-2">
            <SecondaryButton type="button" onClick={() => onOpenChange(false)}>Cancelar</SecondaryButton>
            <PrimaryButton type="submit" disabled={saving || !!duplicateCNPJ}>
              {saving ? "Salvando..." : company ? "Salvar alterações" : "Adicionar empresa"}
            </PrimaryButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}