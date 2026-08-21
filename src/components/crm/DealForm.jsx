import React, { useState } from "react";
import { FormField, TextInput, TextArea, Select, PrimaryButton, SecondaryButton } from "@/components/shared/Form";
import { DEAL_STAGES, SOLUTIONS } from "@/lib/constants";

const empty = {
  title: "", company_name: "", contact_name: "", value: "", stage: "leads",
  owner: "", expected_close_date: "", solution: "", notes: "",
};

export default function DealForm({ open, onClose, onSave, deal, companies }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (open) setForm(deal ? { ...empty, ...deal, value: deal.value || "" } : empty);
  }, [open, deal]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...form,
        value: form.value === "" ? null : Number(form.value),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <FormField label="Título" required>
          <TextInput value={form.title} onChange={set("title")} required placeholder="Ex.: Cabine de pintura para AutoPeças" />
        </FormField>
        <FormField label="Empresa">
          <TextInput value={form.company_name} onChange={set("company_name")} placeholder="Nome da empresa" list="companies-list" />
          <datalist id="companies-list">
            {(companies || []).map((c) => <option key={c.id} value={c.name} />)}
          </datalist>
        </FormField>
        <FormField label="Contato">
          <TextInput value={form.contact_name} onChange={set("contact_name")} placeholder="Pessoa de contato" />
        </FormField>
        <FormField label="Responsável">
          <TextInput value={form.owner} onChange={set("owner")} placeholder="Vendedor responsável" />
        </FormField>
        <FormField label="Valor (R$)">
          <TextInput type="number" min="0" value={form.value} onChange={set("value")} placeholder="0" />
        </FormField>
        <FormField label="Etapa">
          <Select value={form.stage} onChange={set("stage")}>
            {DEAL_STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </Select>
        </FormField>
        <FormField label="Solução">
          <Select value={form.solution} onChange={set("solution")}>
            <option value="">Selecione...</option>
            {SOLUTIONS.map((s) => <option key={s.key} value={s.label}>{s.label}</option>)}
          </Select>
        </FormField>
        <FormField label="Previsão de fechamento">
          <TextInput type="date" value={form.expected_close_date || ""} onChange={set("expected_close_date")} />
        </FormField>
      </div>
      <FormField label="Observações">
        <TextArea value={form.notes} onChange={set("notes")} placeholder="Detalhes do negócio..." />
      </FormField>
      <div className="flex justify-end gap-2 pt-2">
        <SecondaryButton type="button" onClick={onClose}>Cancelar</SecondaryButton>
        <PrimaryButton type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar negócio"}</PrimaryButton>
      </div>
    </form>
  );
}