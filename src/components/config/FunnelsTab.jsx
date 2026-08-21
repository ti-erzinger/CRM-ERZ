import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import Modal from "@/components/shared/Modal";
import { FormField, TextInput, PrimaryButton, SecondaryButton } from "@/components/shared/Form";
import { Plus, Trash2, Link2, GripVertical } from "lucide-react";

export default function FunnelsTab() {
  const { toast } = useToast();
  const [funnels, setFunnels] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: "", sigla: "" });
  const [stagesFunnel, setStagesFunnel] = useState(null);
  const [stages, setStages] = useState([]);
  const [stageInput, setStageInput] = useState({ label: "", pct: 0 });
  const [saving, setSaving] = useState(false);

  const load = () => base44.entities.Funnel.list().then(setFunnels).catch(() => setFunnels([]));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sigla.trim()) {
      toast({ title: "Preencha nome e sigla", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await base44.entities.Funnel.create({ name: form.name, sigla: form.sigla.toUpperCase(), stages: "[]" });
      toast({ title: "Funil criado" });
      setForm({ name: "", sigla: "" });
      setCreateOpen(false);
      load();
    } catch (err) {
      toast({ title: "Erro ao criar funil", description: err?.message || "Tente novamente.", variant: "destructive" });
    } finally { setSaving(false); }
  };

  const remove = async (f) => {
    if (!confirm(`Excluir o funil "${f.name}"?`)) return;
    await base44.entities.Funnel.delete(f.id);
    toast({ title: "Funil excluído" });
    load();
  };

  const openStages = (f) => {
    setStagesFunnel(f);
    try { setStages(JSON.parse(f.stages || "[]")); } catch { setStages([]); }
  };
  const addStage = () => {
    if (!stageInput.label) return;
    setStages([...stages, { label: stageInput.label, pct: Number(stageInput.pct) || 0 }]);
    setStageInput({ label: "", pct: 0 });
  };
  const saveStages = async () => {
    setSaving(true);
    try {
      await base44.entities.Funnel.update(stagesFunnel.id, { stages: JSON.stringify(stages) });
      toast({ title: "Etapas salvas" });
      setStagesFunnel(null);
      load();
    } catch (err) {
      toast({ title: "Erro ao salvar etapas", description: err?.message || "Tente novamente.", variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <div>
      <div className="mb-5">
        <h2 className="font-heading text-xl font-bold text-foreground">Personalizar funis</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Crie e personalize os pipelines de vendas da plataforma.</p>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="w-8 px-2"></th>
              <th className="w-10 px-2 py-3"></th>
              <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground">NOME</th>
              <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground">SIGLA</th>
              <th className="px-3 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-muted-foreground">AÇÕES</th>
            </tr>
          </thead>
          <tbody>
            {funnels === null && (
              <tr><td colSpan={5} className="px-3 py-10 text-center text-sm text-muted-foreground">Carregando...</td></tr>
            )}
            {funnels?.length === 0 && (
              <tr><td colSpan={5} className="px-3 py-10 text-center text-sm text-muted-foreground">Nenhum funil cadastrado.</td></tr>
            )}
            {funnels?.map((f, i) => (
              <tr key={f.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                <td className="px-2 py-3 text-muted-foreground/40"><GripVertical className="w-4 h-4" /></td>
                <td className="px-2 py-3 text-xs font-semibold text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</td>
                <td className="px-3 py-3 font-semibold text-foreground">{f.name}</td>
                <td className="px-3 py-3">
                  <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold">{f.sigla}</span>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <button onClick={() => openStages(f)} className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
                      <Link2 className="w-4 h-4" /> Editar etapas
                    </button>
                    <button onClick={() => remove(f)} className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:underline">
                      <Trash2 className="w-4 h-4" /> Excluir funil
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={() => setCreateOpen(true)}
        className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 shadow-sm"
      >
        <Plus className="w-4 h-4" /> Adicionar funil
      </button>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Adicionar funil">
        <form onSubmit={create} className="space-y-4">
          <FormField label="Nome" required>
            <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required autoFocus />
          </FormField>
          <FormField label="Sigla" required>
            <TextInput value={form.sigla} onChange={(e) => setForm({ ...form, sigla: e.target.value })} required placeholder="PRE" maxLength={4} />
          </FormField>
          <div className="flex justify-end gap-2">
            <SecondaryButton type="button" onClick={() => setCreateOpen(false)}>Cancelar</SecondaryButton>
            <PrimaryButton type="submit" disabled={saving}>{saving ? "Criando..." : "Criar funil"}</PrimaryButton>
          </div>
        </form>
      </Modal>

      <Modal open={!!stagesFunnel} onClose={() => setStagesFunnel(null)} title={`Etapas — ${stagesFunnel?.name || ""}`} size="lg">
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              value={stageInput.label}
              onChange={(e) => setStageInput({ ...stageInput, label: e.target.value })}
              placeholder="Nome da etapa"
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addStage(); } }}
              className="flex-1 h-10 px-3 rounded-lg border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <input
              value={stageInput.pct}
              onChange={(e) => setStageInput({ ...stageInput, pct: e.target.value })}
              type="number"
              min="0"
              max="100"
              placeholder="%"
              className="w-20 h-10 px-3 rounded-lg border border-input bg-card text-sm"
            />
            <SecondaryButton type="button" onClick={addStage}>Adicionar</SecondaryButton>
          </div>
          <div className="space-y-1.5">
            {stages.length === 0 && <p className="text-sm text-muted-foreground py-4 text-center">Nenhuma etapa ainda. Adicione as etapas do funil acima.</p>}
            {stages.map((s, idx) => (
              <div key={idx} className="flex items-center gap-3 px-3 py-2 rounded-lg border border-border bg-muted/30">
                <span className="text-xs font-semibold text-muted-foreground w-6 tabular-nums">{String(idx + 1).padStart(2, "0")}</span>
                <span className="flex-1 text-sm font-medium text-foreground">{s.label}</span>
                <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold">{s.pct}%</span>
                <button onClick={() => setStages(stages.filter((_, j) => j !== idx))} className="p-1 text-rose-500 hover:bg-rose-50 rounded">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton type="button" onClick={() => setStagesFunnel(null)}>Cancelar</SecondaryButton>
            <PrimaryButton type="button" onClick={saveStages} disabled={saving}>{saving ? "Salvando..." : "Salvar etapas"}</PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}