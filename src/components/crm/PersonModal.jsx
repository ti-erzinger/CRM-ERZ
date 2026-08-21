import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import Modal from "@/components/shared/Modal";
import { FormField, TextInput, TextArea, Select, PrimaryButton, SecondaryButton } from "@/components/shared/Form";
import StarsRanking from "@/components/crm/StarsRanking";

export const PEOPLE_CATEGORIES = [
  { key: "cliente", label: "Cliente" },
  { key: "prospecto", label: "Prospecto" },
  { key: "fornecedor", label: "Fornecedor" },
  { key: "parceiro", label: "Parceiro" },
  { key: "influenciador", label: "Influenciador" },
  { key: "outro", label: "Outro" },
];

const empty = {
  name: "",
  email: "",
  phone: "",
  position: "",
  company_id: "",
  company_name: "",
  category: "",
  responsible: "",
  ranking: 0,
  notes: "",
};

export default function PersonModal({ open, onClose, onSaved, person, companies }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(person ? { ...empty, ...person } : empty);
    }
  }, [open, person]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const company = companies.find((c) => c.id === form.company_id);
      const payload = {
        ...form,
        ranking: Number(form.ranking) || 0,
        company_name: company?.name || form.company_name || "",
      };
      if (person?.id) {
        await base44.entities.Contact.update(person.id, payload);
      } else {
        await base44.entities.Contact.create(payload);
      }
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={person ? "Editar pessoa" : "Adicionar pessoa"} size="lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Nome" required>
            <TextInput value={form.name} onChange={set("name")} required />
          </FormField>
          <FormField label="Cargo">
            <TextInput value={form.position} onChange={set("position")} />
          </FormField>
          <FormField label="Email" required>
            <TextInput type="email" value={form.email} onChange={set("email")} required />
          </FormField>
          <FormField label="Telefone">
            <TextInput value={form.phone} onChange={set("phone")} />
          </FormField>
          <FormField label="Empresa">
            <Select value={form.company_id} onChange={set("company_id")}>
              <option value="">Selecione...</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Categoria">
            <Select value={form.category} onChange={set("category")}>
              <option value="">Selecione...</option>
              {PEOPLE_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Responsável">
            <TextInput value={form.responsible} onChange={set("responsible")} placeholder="Nome do responsável" />
          </FormField>
          <FormField label="Ranking">
            <div className="h-11 flex items-center">
              <StarsRanking value={form.ranking} onChange={(v) => setForm({ ...form, ranking: v })} size={22} />
            </div>
          </FormField>
        </div>
        <FormField label="Observações">
          <TextArea value={form.notes} onChange={set("notes")} />
        </FormField>
        <div className="flex justify-end gap-2 pt-1">
          <SecondaryButton type="button" onClick={onClose}>Cancelar</SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar"}</PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}