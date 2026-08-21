import React, { useEffect, useState } from "react";
import {
  X, Lock, Star, Pencil, ChevronRight, Clock, MoreHorizontal,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { formatDate } from "@/lib/constants";
import useFunnel from "@/hooks/useFunnel";
import Modal from "@/components/shared/Modal";
import DealForm from "@/components/crm/DealForm";
import ActivitiesPanel from "./deal-modal/ActivitiesPanel";
import SidebarPanel from "./deal-modal/SidebarPanel";
import LossReasonDropdown from "./LossReasonDropdown";
import WinReasonDropdown from "./WinReasonDropdown";

export default function DealQuickView({ dealId, onClose }) {
  const navigate = useNavigate();
  const { funnel: activeFunnel, stages: funnelStages, loading: funnelLoading } = useFunnel();
  const [deal, setDeal] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [creatingProj, setCreatingProj] = useState(false);
  const [author, setAuthor] = useState("");
  const [lossOpen, setLossOpen] = useState(false);
  const [winOpen, setWinOpen] = useState(false);

  const load = () => {
    if (!dealId) return;
    base44.entities.Deal.get(dealId).then(setDeal).catch(() => setDeal(null));
    base44.entities.Company.list().then(setCompanies).catch(() => {});
    base44.auth.me().then((u) => setAuthor(u?.full_name || u?.email || "")).catch(() => {});
  };
  useEffect(load, [dealId]);

  const saveEdit = async (data) => {
    await base44.entities.Deal.update(dealId, data);
    setEditOpen(false);
    load();
  };

  const setStatus = async (status) => {
    let stage = deal.stage;
    if (status === "perdido") stage = "perdido";
    else if (status === "ganho") stage = "venda";
    else if (["perdido", "venda"].includes(deal.stage)) stage = "leads";
    await base44.entities.Deal.update(dealId, { stage });
    setDeal({ ...deal, stage });
  };

  const handleSaveLoss = async ({ loss_date, loss_reason, loss_notes }) => {
    await base44.entities.Deal.update(dealId, {
      stage: "perdido",
      loss_date,
      loss_reason,
      loss_notes,
    });
    setLossOpen(false);
    load();
  };

  const handleSaveWin = async ({ win_date, win_reason, win_notes }) => {
    await base44.entities.Deal.update(dealId, {
      stage: "venda",
      win_date,
      win_reason,
      win_notes,
    });
    setWinOpen(false);
    load();
  };

  const createProject = async () => {
    setCreatingProj(true);
    try {
      const proj = await base44.entities.EngProject.create({
        title: deal.title,
        deal_id: deal.id,
        company_name: deal.company_name,
        company_id: deal.company_id,
        status: "briefing",
        manager: deal.owner || "",
        solution: deal.solution,
        description: deal.notes || "",
      });
      await base44.entities.Deal.update(deal.id, { project_id: proj.id, stage: "venda" });
      onClose();
      navigate(`/engenharia/projeto/${proj.id}`);
    } finally {
      setCreatingProj(false);
    }
  };

  const open = Boolean(dealId && deal);
  if (!open) return null;

  const status =
    deal.stage === "perdido" ? "perdido" :
    deal.stage === "venda" ? "ganho" : "andamento";

  // days until expected close
  const daysLabel = (() => {
    if (!deal.expected_close_date) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const close = new Date(deal.expected_close_date);
    const diff = Math.round((close - today) / (1000 * 60 * 60 * 24));
    if (diff < 0) return `Atrasado há ${Math.abs(diff)} dias`;
    return `Conclusão em ${diff} dias`;
  })();

  const handleStageClick = async (stageKey) => {
    if (!dealId || stageKey === deal.stage) return;
    const prev = deal.stage;
    setDeal({ ...deal, stage: stageKey });
    try {
      await base44.entities.Deal.update(dealId, { stage: stageKey });
    } catch {
      setDeal({ ...deal, stage: prev });
      load();
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 lg:p-6">
        <div className="absolute inset-0 bg-foreground/50 backdrop-blur-sm animate-in fade-in-0" onClick={onClose} />
        <div className="relative w-full max-w-6xl max-h-[94vh] flex flex-col rounded-2xl bg-white border border-border shadow-2xl overflow-hidden animate-in zoom-in-95">
          {/* Header */}
          <div className="shrink-0 bg-white border-b border-border">
            {/* Top bar */}
            <div className="flex items-start justify-between gap-3 px-6 pt-4 pb-2">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                {deal.code && (
                  <span className="text-xs font-mono font-semibold text-muted-foreground bg-muted/70 px-2 py-1 rounded-full mt-1 shrink-0">
                    #{deal.code}
                  </span>
                )}
                <div className="min-w-0">
                  <h2 className="font-heading text-xl lg:text-2xl font-bold tracking-tight text-foreground leading-tight truncate">
                    {deal.title}
                  </h2>
                  <div className="flex items-center gap-2 mt-1.5 text-xs">
                    {daysLabel && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium border border-emerald-200">
                        <Clock className="w-3 h-3" /> {daysLabel}
                      </span>
                    )}
                    <button className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-border text-muted-foreground hover:bg-muted transition-colors">
                      <Lock className="w-3 h-3" /> Acesso restrito
                    </button>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-header: company + owner */}
            <div className="px-6 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {deal.company_name && (
                  <span className="text-sm font-semibold text-foreground/80 truncate">
                    {deal.company_name}
                  </span>
                )}
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-muted-foreground/40" />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <button
                  onClick={() => { onClose(); navigate(`/crm/negocio/${deal.id}`); }}
                  className="text-primary font-semibold hover:underline"
                >
                  Abrir ficha →
                </button>
                {deal.owner && (
                  <div className="flex items-center gap-1.5">
                    <span>{deal.owner}</span>
                    <button
                      onClick={() => setEditOpen(true)}
                      className="p-0.5 hover:text-foreground"
                      title="Editar"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Status toggles */}
            <div className="px-6 py-2 flex items-center gap-2 border-t border-border">
              <div className="relative">
                <StatusToggle active={status === "perdido"} color="muted" onClick={() => setLossOpen((o) => !o)}>
                  Perdido
                </StatusToggle>
                <LossReasonDropdown
                  open={lossOpen}
                  onClose={() => setLossOpen(false)}
                  onSave={handleSaveLoss}
                  initialLossDate={deal.loss_date}
                  initialLossReason={deal.loss_reason}
                  initialLossNotes={deal.loss_notes}
                />
              </div>
              <StatusToggle active={status === "andamento"} color="amber" onClick={() => setStatus("andamento")}>
                Em andamento
              </StatusToggle>
              <div className="relative">
                <StatusToggle active={status === "ganho"} color="emerald" onClick={() => setWinOpen((o) => !o)}>
                  Ganho
                </StatusToggle>
                <WinReasonDropdown
                  open={winOpen}
                  onClose={() => setWinOpen(false)}
                  onSave={handleSaveWin}
                  initialWinDate={deal.win_date}
                  initialWinReason={deal.win_reason}
                  initialWinNotes={deal.win_notes}
                />
              </div>
              <button className="ml-auto p-1.5 rounded-lg text-muted-foreground hover:bg-muted">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            {/* Funnel progress bar */}
            <div className="px-6 py-3 border-t border-border bg-muted/30">
              <div className="flex items-center gap-1 mb-2">
                <span className="text-xs font-semibold text-muted-foreground">
                  {funnelLoading ? "Carregando funil..." : (activeFunnel?.name || "Funil de Vendas")}
                </span>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {funnelStages.length === 0 && !funnelLoading && (
                  <span className="text-xs text-muted-foreground">
                    Nenhum funil cadastrado. Crie um funil em Configurações para visualizar as etapas.
                  </span>
                )}
                {funnelStages.map((s, i) => {
                  const stageKey = s.key || s.label;
                  const isCurrent = stageKey === deal.stage;
                  const curIdx = funnelStages.findIndex((x) => (x.key || x.label) === deal.stage);
                  const isPast = curIdx >= 0 && i < curIdx;
                  return (
                    <React.Fragment key={stageKey}>
                      <button
                        type="button"
                        onClick={() => handleStageClick(stageKey)}
                        className={`relative flex items-center gap-1 px-3 py-1.5 rounded-md whitespace-nowrap text-xs font-semibold transition-colors cursor-pointer ${
                          isCurrent
                            ? "bg-primary text-white shadow-sm"
                            : isPast
                            ? "bg-primary/10 text-primary"
                            : "bg-white border border-border text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        {s.label}
                        {s.pct != null && <span className="opacity-80">{s.pct}%</span>}
                      </button>
                      {i < funnelStages.length - 1 && (
                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 grid lg:grid-cols-[1fr_400px] gap-0 min-h-0 overflow-hidden">
            {/* Left column — activities */}
            <div className="flex flex-col min-h-0 border-r border-border overflow-y-auto px-5 py-4">
              <ActivitiesPanel deal={deal} author={author} />
            </div>

            {/* Right column — sidebar */}
            <div className="overflow-y-auto px-5 py-4 bg-muted/10">
              <SidebarPanel deal={deal} onConvert={createProject} creatingProj={creatingProj} onUpdated={load} />
            </div>
          </div>

          {/* Footer timestamps */}
          <div className="shrink-0 bg-white border-t border-border px-6 py-2.5 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Criado por {deal.created_by_id ? "Usuário" : "—"} em {formatDate(deal.created_date)}
            </span>
            <span>Última atualização em {formatDate(deal.updated_date)}</span>
          </div>
        </div>
      </div>

      {/* Modal de edição */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Editar negócio">
        <DealForm
          open={editOpen}
          deal={deal}
          companies={companies}
          onSave={saveEdit}
          onClose={() => setEditOpen(false)}
        />
      </Modal>
    </>
  );
}

function StatusToggle({ active, color, onClick, children }) {
  const palette = {
    muted: active ? "bg-muted text-foreground" : "border border-border text-muted-foreground hover:bg-muted",
    amber: active ? "bg-amber-100 text-amber-800 border border-amber-300" : "border border-border text-muted-foreground hover:bg-muted",
    emerald: active ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "border border-border text-muted-foreground hover:bg-muted",
  };
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${palette[color]}`}
    >
      {children}
    </button>
  );
}