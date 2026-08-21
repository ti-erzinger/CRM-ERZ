import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase, TrendingUp, Target, DollarSign, ArrowRight, FolderKanban,
  Building2, Trophy,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { PageHeader, Spinner } from "@/components/shared";
import { formatCurrency } from "@/lib/constants";
import BiCard from "@/components/crm/bi/BiCard";
import FunnelByStage from "@/components/crm/bi/FunnelByStage";
import RevenueTimeline from "@/components/crm/bi/RevenueTimeline";
import DealsBySolution from "@/components/crm/bi/DealsBySolution";
import DealsByOwner from "@/components/crm/bi/DealsByOwner";
import ConversionFunnel from "@/components/crm/bi/ConversionFunnel";
import TopCompanies from "@/components/crm/bi/TopCompanies";

export default function CrmDashboard() {
  const [deals, setDeals] = useState(null);
  const [leads, setLeads] = useState(null);
  const [companies, setCompanies] = useState(null);

  useEffect(() => {
    base44.entities.Deal.list().then(setDeals).catch(() => setDeals([]));
    base44.entities.Lead.list().then(setLeads).catch(() => setLeads([]));
    base44.entities.Company.list().then(setCompanies).catch(() => setCompanies([]));
  }, []);

  const loading = deals === null || leads === null || companies === null;

  const metrics = useMemo(() => {
    const d = deals || [];
    const won = d.filter((x) => x.stage === "venda");
    const lost = d.filter((x) => x.stage === "perdido");
    const active = d.filter((x) => !["venda", "perdido"].includes(x.stage));
    const closed = won.length + lost.length;
    const pipeline = active.reduce((s, x) => s + (x.value || 0), 0);
    const wonValue = won.reduce((s, x) => s + (x.value || 0), 0);
    const avgTicket = won.length ? wonValue / won.length : 0;
    const conversion = closed ? Math.round((won.length / closed) * 100) : 0;
    const forecastValue = d
      .filter((x) => ["forecast", "negociacao_final", "viabilidade_comercial"].includes(x.stage))
      .reduce((s, x) => s + (x.value || 0), 0);

    return { won, lost, active, pipeline, wonValue, avgTicket, conversion, forecastValue, total: d.length };
  }, [deals]);

  if (loading) return <Spinner label="Carregando dashboard..." />;

  return (
    <div>
      <PageHeader
        title="BI de Vendas"
        subtitle="Painel completo de inteligência comercial — pipeline, conversão e receita"
        icon={Briefcase}
      />
      <div className="px-5 lg:px-8 py-6 max-w-[1400px] mx-auto space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard icon={DollarSign} label="Pipeline ativo" value={formatCurrency(metrics.pipeline)} sub={`${metrics.active.length} negócios em aberto`} tone="primary" />
          <KpiCard icon={Trophy} label="Vendas ganhas (R$)" value={formatCurrency(metrics.wonValue)} sub={`${metrics.won.length} negócios fechados`} tone="emerald" />
          <KpiCard icon={Target} label="Taxa de conversão" value={`${metrics.conversion}%`} sub={`${metrics.won.length} ganhos / ${metrics.lost.length} perdidos`} tone="violet" />
          <KpiCard icon={TrendingUp} label="Ticket médio" value={formatCurrency(metrics.avgTicket)} sub={`Forecast: ${formatCurrency(metrics.forecastValue)}`} tone="blue" />
        </div>

        {/* Linha 1 */}
        <div className="grid lg:grid-cols-2 gap-4">
          <BiCard
            title="Pipeline por etapa"
            subtitle="Distribuição de negócios e valor por estágio"
            action={
              <Link to="/crm/negocios" className="text-xs text-primary font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                Funil <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            <FunnelByStage deals={deals} />
          </BiCard>

          <BiCard
            title="Funil de conversão"
            subtitle="Leads do site → negociação → vendas"
          >
            <ConversionFunnel deals={deals} leads={leads} />
          </BiCard>
        </div>

        {/* Linha 2 */}
        <div className="grid lg:grid-cols-3 gap-4">
          <BiCard
            title="Receita por mês"
            subtitle="Vendas fechadas ao longo do tempo"
            className="lg:col-span-2"
          >
            <RevenueTimeline deals={deals} />
          </BiCard>
          <BiCard title="Negócios por solução" subtitle="Pipeline por linha de produto">
            <DealsBySolution deals={deals} />
          </BiCard>
        </div>

        {/* Linha 3 */}
        <div className="grid lg:grid-cols-3 gap-4">
          <BiCard
            title="Pipeline por vendedor"
            subtitle="Negócios em aberto por responsável"
            className="lg:col-span-2"
          >
            <DealsByOwner deals={deals} />
          </BiCard>
          <BiCard
            title="Top empresas"
            subtitle="Maiores valores de pipeline por cliente"
          >
            <TopCompanies deals={deals} />
          </BiCard>
        </div>

        {/* Atalhos */}
        <div className="grid sm:grid-cols-3 gap-4">
          <Shortcut to="/crm/negocios" icon={Briefcase} title="Funil de Vendas" desc="Gerencie negócios por etapa" />
          <Shortcut to="/crm/empresas" icon={Building2} title="Empresas" desc="CRM de clientes e CNPJ" />
          <Shortcut to="/engenharia" icon={FolderKanban} title="Engenharia" desc="Projetos de aplicação" />
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, tone }) {
  const toneMap = {
    primary: "bg-primary/10 text-primary",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    blue: "bg-blue-50 text-blue-600",
  };
  return (
    <div className="p-5 rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${toneMap[tone]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1.5 text-2xl font-black tracking-tight text-foreground">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

function Shortcut({ to, icon: Icon, title, desc }) {
  return (
    <Link to={to} className="group p-5 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors">
        <Icon className="w-5 h-5 text-primary group-hover:text-white transition-colors" />
      </div>
      <div>
        <div className="font-bold text-foreground">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary ml-auto transition-colors" />
    </Link>
  );
}