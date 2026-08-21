import React, { useState } from "react";
import { FormField, TextInput, Select, PrimaryButton, SecondaryButton } from "@/components/shared/Form";
import { TASK_STATUS, TASK_PRIORITY } from "@/lib/constants";

const empty = { title: "", owner: "", status: "nao_iniciado", priority: "media", start_date: "", due_date: "", progress: 0, notes: "" };

export default function TaskForm({ open, task, onSave, onClose }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (open) setForm(task ? { ...empty, ...task, progress: task.progress || 0 } : empty);
  }, [open, task]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({ ...form, progress: Number(form.progress) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <FormField label="Tarefa" required>
        <TextInput value={form.title} onChange={set("title")} required placeholder="Ex.: Elaborar diagrama de layout" />
      </FormField>
      <div className="grid sm:grid-cols-2 gap-4">
        <FormField label="Responsável"><TextInput value={form.owner} onChange={set("owner")} /></FormField>
        <FormField label="Prioridade">
          <Select value={form.priority} onChange={set("priority")}>
            {TASK_PRIORITY.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </Select>
        </FormField>
        <FormField label="Status">
          <Select value={form.status} onChange={set("status")}>
            {TASK_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </Select>
        </FormField>
        <FormField label="Progresso (%)">
          <TextInput type="number" min="0" max="100" value={form.progress} onChange={set("progress")} />
        </FormField>
        <FormField label="Início"><TextInput type="date" value={form.start_date || ""} onChange={set("start_date")} /></FormField>
        <FormField label="Prazo"><TextInput type="date" value={form.due_date || ""} onChange={set("due_date")} /></FormField>
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <SecondaryButton type="button" onClick={onClose}>Cancelar</SecondaryButton>
        <PrimaryButton type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar tarefa"}</PrimaryButton>
      </div>
    </form>
  );
}