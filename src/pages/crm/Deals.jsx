import React, { useEffect, useState } from "react";
import { Plus, Briefcase, TrendingUp } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { PageHeader, Spinner } from "@/components/shared";
import { formatCurrency } from "@/lib/constants";
import KanbanBoard from "@/components/crm/KanbanBoard";
import DealQuickView from "@/components/crm/DealQuickView";
import DealCreateModal from "@/components/crm/DealCreateModal";

export default function Deals() {
  const [deals, setDeals] = useState(null);
  const [activeDealId, setActiveDealId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [initialStage, setInitialStage] = useState("");

  const load = () => {
    base44.entities.Deal.list()
      .then((d) => setDeals(d.filter((x) => x.funnel_id !== "ea")))
      .catch(() => setDeals([]));
  };
  useEffect(load, []);

  const openCreateFromHeader = () => {
    setInitialStage("");
    setModalOpen(true);
  };
  const openCreateFromColumn = (stageKey) => {
    setInitialStage(stageKey);
    setModalOpen(true);
  };
  const move = async (deal, stageKey) => {
    // Otimismo local
    setDeals((prev) =>
      prev.map((d) => (d.id === deal.id ? { ...d, stage: stageKey } : d))
    );
    try {
      await base44.entities.Deal.update(deal.id, { stage: stageKey });
    } catch {
      load();
    }
  };

  if (deals === null) return <Spinner label="Carregando funil..." />;

  const totalPipeline = deals
    .filter((d) => !["venda", "perdido"].includes(d.stage))
    .reduce((s, d) => s + (d.value || 0), 0);
  const wonTotal = deals
    .filter((d) => d.stage === "venda")
    .reduce((s, d) => s + (d.value || 0), 0);

  return (
    <div className="min-h-screen flex flex-col">
      <PageHeader
        title="Funil de Vendas"
        subtitle={`${deals.length} negócios · Pipeline ativo: ${formatCurrency(totalPipeline)}`}
        icon={Briefcase}
        actions={
          <button
            onClick={openCreateFromHeader}
            className="inline-flex items-center gap-2 px-4 h-10 rounded-full bg-primary text-white font-semibold text-sm hover:bg-accent transition-colors"
          >
            <Plus className="w-4 h-4" /> Adicionar negócio
          </button>
        }
      />

      {/* Barra de métricas */}
      <div className="px-5 lg:px-8 pb-2 flex flex-wrap gap-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-muted/60 text-xs font-medium">
          <TrendingUp className="w-3.5 h-3.5 text-primary" />
          <span className="text-muted-foreground">Pipeline em aberto</span>
          <span className="font-bold text-foreground">{formatCurrency(totalPipeline)}</span>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-50 text-xs font-medium text-emerald-700">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          Vendas ganhas
          <span className="font-bold">{formatCurrency(wonTotal)}</span>
        </div>
      </div>

      {/* Board Kanban com drag-and-drop */}
      <div className="flex-1 overflow-x-auto px-5 lg:px-8 py-4">
        <KanbanBoard
          deals={deals}
          onMove={move}
          onOpen={(d) => setActiveDealId(d.id)}
          onAddInStage={openCreateFromColumn}
        />
      </div>

      {/* Drawer lateral — abre oportunidade na mesma tela */}
      <DealQuickView dealId={activeDealId} onClose={() => setActiveDealId(null)} />

      {/* Modal de criação */}
      <DealCreateModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialStage={initialStage}
        onCreated={load}
      />
    </div>
  );
}