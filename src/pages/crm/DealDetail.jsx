import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate, Link, useSearchParams } from "react-router-dom";
import { Check, Eye } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Spinner } from "@/components/shared";
import { DEAL_STAGES, PROJECT_STATUS } from "@/lib/constants";
import FichaHeader from "@/components/crm/ficha/FichaHeader";
import CommentsColumn from "@/components/crm/ficha/CommentsColumn";
import EaPanel from "@/components/crm/ficha/EaPanel";
import ProjectDataTab from "@/components/crm/ficha/ProjectDataTab";
import CostsTab from "@/components/crm/ficha/CostsTab";
import ProposalTab from "@/components/crm/ficha/ProposalTab";
import PricingTab from "@/components/crm/ficha/PricingTab";
import LogCard from "@/components/crm/ficha/LogCard";
import { eaPending } from "@/lib/projectReadiness";
import { loadCatalog } from "@/lib/equipmentCatalog";

const TAB_LABELS = { atividade: "Atividade", dados: "Dados do Projeto", custos: "Custos", preco: "Preço de venda", propostas: "Propostas" };

export default function DealDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const readOnly = searchParams.get("ro") === "1";
  const [deal, setDeal] = useState(null);
  const [users, setUsers] = useState([]);
  const [author, setAuthor] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [tab, setTab] = useState("atividade");
  const [logKey, setLogKey] = useState(0);

  const load = () => {
    base44.entities.Deal.get(id)
      .then((d) => { if (!d) setNotFound(true); else setDeal(d); })
      .catch(() => setNotFound(true));
  };
  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    base44.entities.AppUser.list().then(setUsers).catch(() => {});
    base44.auth.me().then((u) => setAuthor(u?.full_name || u?.email || "")).catch(() => {});
    loadCatalog();
  }, []);

  const logEvent = useCallback(async (type, description) => {
    try {
      await base44.entities.OpportunityLog.create({ deal_id: id, type, description, author });
      setLogKey((k) => k + 1);
    } catch { /* ignore */ }
  }, [id, author]);

  const onReload = async (patch) => {
    if (patch) {
      try { await base44.entities.Deal.update(id, patch); } catch { /* ignore */ }
    }
    load();
  };

  const updateField = async (patch, log) => {
    try { await base44.entities.Deal.update(id, patch); } catch { /* ignore */ }
    load();
    if (log) await logEvent(log.type, log.desc);
  };

  const transfer = async () => {
    const isEa = deal.funnel_id === "ea";
    if (isEa) {
      await base44.entities.Deal.update(id, { funnel_id: "vendas", stage: deal.commercial_stage || "leads" });
      await logEvent("movimentacao", "Oportunidade devolvida para o Funil de Vendas");
    } else {
      await base44.entities.Deal.update(id, { funnel_id: "ea", stage: "layout", commercial_stage: deal.stage });
      await logEvent("movimentacao", "Oportunidade transferida para Engenharia de Aplicação");
    }
    load();
  };

  const concludeReview = async () => {
    if (deal.funnel_id === "ea") {
      const [allEquipments, lines] = await Promise.all([
        base44.entities.ProjectEquipment.filter({ deal_id: id }).catch(() => []),
        base44.entities.ProjectLine.filter({ deal_id: id }).catch(() => []),
      ]);
      const lineIds = new Set(lines.map((l) => l.id));
      const equipments = allEquipments.filter((e) => e.line_id && lineIds.has(e.line_id));
      const missing = eaPending(equipments);
      if (missing.length) {
        window.alert(
          `Preencha os dados de equipamentos de responsabilidade da EA antes de concluir (necessário para Custos):\n\n• ${missing.join("\n• ")}`
        );
        setTab("dados");
        return;
      }
    }
    await base44.entities.Deal.update(id, { ea_activity_status: "concluido" });
    await logEvent("movimentacao", "Revisão concluída");
    load();
  };

  if (notFound) {
    return (
      <div className="px-5 py-20 text-center">
        <p className="text-muted-foreground">Negócio não encontrado.</p>
        <Link to="/crm/negocios" className="mt-4 inline-block text-primary font-semibold">Voltar ao funil</Link>
      </div>
    );
  }
  if (!deal) return <Spinner label="Carregando ficha..." />;

  const isEa = deal.funnel_id === "ea";
  const stageList = isEa ? PROJECT_STATUS : DEAL_STAGES;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <FichaHeader
        deal={deal}
        stageList={stageList}
        onChange={updateField}
        onClose={() => navigate(-1)}
        tab={tab}
        setTab={setTab}
      />

      <div className="flex-1 px-5 lg:px-8 py-6 max-w-7xl mx-auto w-full">
        {tab === "dados" ? (
          <ProjectDataTab deal={deal} author={author} />
        ) : tab === "custos" ? (
          <CostsTab deal={deal} author={author} />
        ) : tab === "atividade" ? (
          <div className="grid lg:grid-cols-2 gap-5 items-start">
            <div className="space-y-5">
              <CommentsColumn deal={deal} users={users} author={author} onReload={load} logEvent={logEvent} />
              <LogCard deal={deal} refreshKey={logKey} />
            </div>
            <EaPanel
              deal={deal}
              users={users}
              author={author}
              onTransfer={transfer}
              onReload={onReload}
              logEvent={logEvent}
              logRefreshKey={logKey}
            />
          </div>
        ) : tab === "preco" ? (
          <PricingTab deal={deal} />
        ) : tab === "propostas" ? (
          <ProposalTab deal={deal} author={author} />
        ) : (
          <div className="rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground">
            <p className="font-medium text-foreground">Aba "{TAB_LABELS[tab]}"</p>
            <p className="text-sm mt-1">Esta aba será detalhada posteriormente.</p>
          </div>
        )}
      </div>

      <div className="border-t border-border bg-card px-5 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {readOnly ? (
            <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Eye className="w-4 h-4 text-primary" /> Modo visualização — somente consulta da ficha.
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Check className="w-4 h-4 text-primary" /> Alterações salvas automaticamente nesta avaliação.
            </div>
          )}
          {!readOnly && (
            <button
              onClick={concludeReview}
              className="px-5 h-10 rounded-full bg-primary text-white font-semibold text-sm hover:bg-accent transition-colors"
            >
              Concluir revisão
            </button>
          )}
        </div>
      </div>
    </div>
  );
}