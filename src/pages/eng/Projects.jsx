import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban, Plus, Minimize2, Maximize2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { PageHeader, Spinner, EmptyState } from "@/components/shared";
import Modal from "@/components/shared/Modal";
import { FormField, TextInput, Select, PrimaryButton, SecondaryButton } from "@/components/shared/Form";
import { PROJECT_STATUS, PROJECT_ACTIVITY_STATUS } from "@/lib/constants";
import ProjectsKanban from "@/components/eng/ProjectsKanban";

const empty = { title: "", company_name: "", owner: "", stage: "layout" };

export default function Projects() {
  const navigate = useNavigate();
  const [deals, setDeals] = useState(null);
  const [resps, setResps] = useState([]);
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () =>
    base44.entities.Deal.list()
      .then((d) => setDeals(d.filter((x) => x.funnel_id === "ea")))
      .catch(() => setDeals([]));
  useEffect(() => {
    load();
    base44.entities.OpportunityResponsible.list().then(setResps).catch(() => {});
  }, []);

  const openCreate = (stage) => {
    setForm({ ...empty, stage: stage || "layout" });
    setOpen(true);
  };

  const onMove = async (deal, stage) => {
    setDeals((prev) => prev.map((d) => (d.id === deal.id ? { ...d, stage } : d)));
    try {
      await base44.entities.Deal.update(deal.id, { stage });
      await base44.entities.OpportunityLog.create({
        deal_id: deal.id,
        type: "movimentacao",
        description: `Movido para ${PROJECT_STATUS.find((s) => s.key === stage)?.label || stage}`,
        author: "—",
      });
    } catch {
      load();
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await base44.entities.Deal.create({
        ...form,
        funnel_id: "ea",
        stage: form.stage,
        ea_activity_status: "nao_iniciado",
      });
      setOpen(false);
      setForm(empty);
      load();
    } finally {
      setSaving(false);
    }
  };

  if (deals === null) return <Spinner label="Carregando projetos..." />;

  const respOf = (dealId, discipline) =>
    resps.find((r) => r.deal_id === dealId && r.discipline === discipline && !r.end_date)?.responsible_name || "";

  const cards = deals.map((d) => ({
    id: d.id,
    title: d.title,
    status: d.stage,
    code: d.code,
    company_name: d.company_name,
    manager: d.owner,
    activity_status: d.ea_activity_status,
    complexity: d.complexity,
    is_target: d.is_target,
    is_priority: d.is_priority,
    layout_date: d.ea_layout_date,
    cost_date: d.ea_cost_date,
    resp_layout: respOf(d.id, "layout"),
    resp_dimensionamento: respOf(d.id, "dimensionamento"),
    resp_custos: respOf(d.id, "custos"),
  }));

  return (
    <div>
      <PageHeader
        title="Engenharia de Aplicação"
        subtitle={`${deals.length} oportunidades no funil EA`}
        icon={FolderKanban}
        actions={
          <button
            onClick={() => openCreate("layout")}
            className="inline-flex items-center gap-2 px-4 h-10 rounded-full bg-primary text-white font-semibold text-sm hover:bg-orange-600 transition-colors"
          >
            <Plus className="w-4 h-4" /> Nova oportunidade EA
          </button>
        }
      />

      <div className="px-5 lg:px-8 py-6 max-w-7xl mx-auto">
        <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-border bg-card px-4 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Status</span>
          {PROJECT_ACTIVITY_STATUS.map((s) => (
            <div key={s.key} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
          ))}
          <button
            onClick={() => setCompact((c) => !c)}
            className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-xs font-semibold text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
          >
            {compact ? <><Maximize2 className="w-3.5 h-3.5" /> Visão completa</> : <><Minimize2 className="w-3.5 h-3.5" /> Visão compacta</>}
          </button>
        </div>

        {deals.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="Nenhuma oportunidade na EA"
            desc="Oportunidades transferidas para a Engenharia de Aplicação aparecerão aqui nas raias do funil EA."
          />
        ) : (
          <div className="overflow-x-auto pb-2">
            <ProjectsKanban
              projects={cards}
              compact={compact}
              onMove={onMove}
              onOpen={(p) => navigate(`/crm/negocio/${p.id}`)}
              onAddInStage={openCreate}
            />
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nova oportunidade na EA">
        <form onSubmit={save} className="space-y-4">
          <FormField label="Título" required>
            <TextInput
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              placeholder="Ex.: Skid sanitário de bombeamento"
            />
          </FormField>
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Empresa">
              <TextInput value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
            </FormField>
            <FormField label="Responsável">
              <TextInput value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} />
            </FormField>
            <FormField label="Raia (etapa)">
              <Select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
                {PROJECT_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </Select>
            </FormField>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <SecondaryButton type="button" onClick={() => setOpen(false)}>Cancelar</SecondaryButton>
            <PrimaryButton type="submit" disabled={saving}>{saving ? "Salvando..." : "Criar oportunidade"}</PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}