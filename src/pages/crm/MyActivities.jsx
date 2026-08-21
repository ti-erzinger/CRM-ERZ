import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AtSign, Phone, AlertTriangle, ChevronRight, Inbox, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Spinner } from "@/components/shared";
import { DEAL_STAGES, initials } from "@/lib/constants";
import EaRequestsQueue from "@/components/crm/EaRequestsQueue";

const FOLLOWUP_TYPES = ["ligacao", "whatsapp", "visita", "reuniao"];

export default function MyActivities() {
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState(null);
  const [appUser, setAppUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedName, setSelectedName] = useState("");
  const [activities, setActivities] = useState([]);
  const [deals, setDeals] = useState([]);
  const [eaRequests, setEaRequests] = useState([]);

  const loadRequests = () =>
  base44.entities.EaRequest.filter({ status: "pendente" }).then(setEaRequests).catch(() => setEaRequests([]));

  useEffect(() => {
    (async () => {
      try {
        const u = await base44.auth.me();
        setMe(u);
        setSelectedName(u?.full_name || "");
        const au = await base44.entities.AppUser.filter({ user_id: u.id }).catch(() => []);
        setAppUser(au[0] || null);
        const allUsers = await base44.entities.AppUser.list().catch(() => []);
        setUsers(allUsers);
        const [acts, dl] = await Promise.all([
        base44.entities.DealActivity.filter({ status: "aberta" }).catch(() => []),
        base44.entities.Deal.list().catch(() => [])]
        );
        setActivities(acts);
        setDeals(dl);
        await loadRequests();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const dealById = useMemo(() => Object.fromEntries(deals.map((d) => [d.id, d])), [deals]);

  const userFollowups = useMemo(() => {
    return activities.
    filter((a) => FOLLOWUP_TYPES.includes(a.type)).
    filter((a) => {
      const owner = (a.responsible || a.author || "").trim();
      return !selectedName || owner === selectedName;
    });
  }, [activities, selectedName]);

  const overdueFollowups = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return userFollowups.filter((a) => a.due_date && new Date(a.due_date) < today);
  }, [userFollowups]);

  const userDecisions = useMemo(() => {
    return deals.
    filter((d) => d.stage === "negociacao_final").
    filter((d) => !selectedName || (d.owner || "") === selectedName);
  }, [deals, selectedName]);

  const myEaRequests = useMemo(
    () =>
    eaRequests.
    filter((r) => r.kind !== "direcionamento").
    filter((r) => !selectedName || (r.assignee || "") === selectedName),
    [eaRequests, selectedName]
  );

  if (loading) return <Spinner label="Carregando seu diário..." />;

  const displayName = me?.full_name || appUser?.display_name || "Usuário";
  const role = appUser?.position || "Executivo de Venda";
  const stats = [
  { label: "para decidir", value: userDecisions.length },
  { label: "comentários", value: 0 },
  { label: "follow-ups", value: userFollowups.length },
  { label: "atrasadas", value: overdueFollowups.length }];


  return (
    <div>
      <div className="px-5 lg:px-8 pt-8 pb-6 border-b border-border bg-card">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs text-muted-foreground mb-1">Comercial / <span className="text-foreground font-medium">Meu diário</span></div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-primary">Comercial</div>
              <h1 className="text-2xl lg:text-3xl font-black tracking-tight">Meu diário</h1>
              <p className="text-sm text-muted-foreground mt-1">Conversas, follow-ups e decisões comerciais organizados em um único lugar.</p>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Visualizar diário de</label>
              <select
                value={selectedName}
                onChange={(e) => setSelectedName(e.target.value)}
                className="h-10 w-64 rounded-lg border border-border bg-card px-3 text-sm">
                
                <option value="">Todos</option>
                {users.map((u) =>
                <option key={u.id} value={u.display_name || u.email}>{u.display_name || u.email}</option>
                )}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 lg:px-8 py-8 max-w-7xl mx-auto space-y-6">
        {/* Perfil do usuário */}
        <div className="flex flex-wrap items-center justify-between gap-4 border border-border bg-card p-5 rounded-xl opacity-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
              {initials(displayName)}
            </div>
            <div>
              <div className="font-bold text-foreground">{displayName}</div>
              <div className="text-sm text-primary font-semibold">{role}</div>
              <div className="text-xs text-muted-foreground">Carteira comercial, relacionamento e negociação</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-6">
            {stats.map((s) =>
            <div key={s.label} className="text-center">
                <div className="text-2xl font-black text-foreground">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            )}
          </div>
        </div>

        {/* Grid de pendências */}
        <div className="grid md:grid-cols-2 gap-5">
          <ActivityCard
            icon="EA"
            iconBg="bg-violet-100 text-violet-700"
            title="Pendências recebidas da EA"
            subtitle={`${myEaRequests.length} pendências`}>
            
            {myEaRequests.length === 0 ?
            <EmptyPendencia /> :

            <EaRequestsQueue requests={myEaRequests} author={displayName} onDone={loadRequests} />
            }
          </ActivityCard>

          <ActivityCard
            icon="↔"
            iconBg="bg-teal-100 text-teal-700"
            title="Negócios que exigem decisão"
            subtitle={`${userDecisions.length} pendências`}>
            
            {userDecisions.length === 0 ?
            <EmptyPendencia /> :

            <div className="divide-y divide-border">
                {userDecisions.map((d) =>
              <FollowupRow key={d.id} deal={d} text="Aguardando decisão de fechamento." to={`/crm/negocio/${d.id}`} />
              )}
              </div>
            }
          </ActivityCard>

          <ActivityCard icon={<AtSign className="w-4 h-4" />} iconBg="bg-sky-100 text-sky-700" title="Comentários aguardando resposta" subtitle="0 pendências">
            <EmptyPendencia />
          </ActivityCard>

          <ActivityCard
            icon={<Phone className="w-4 h-4" />}
            iconBg="bg-amber-100 text-amber-700"
            title="Follow-ups com clientes"
            subtitle={`${userFollowups.length} pendências`}>
            
            {userFollowups.length === 0 ?
            <EmptyPendencia /> :

            <div className="divide-y divide-border">
                {userFollowups.map((a) => {
                const d = dealById[a.deal_id];
                return (
                  <FollowupRow
                    key={a.id}
                    deal={d}
                    text={a.content || a.subject}
                    to={d ? `/crm/negocio/${d.id}` : null} />);


              })}
              </div>
            }
          </ActivityCard>
        </div>

        {/* Atrasados */}
        <ActivityCard
          icon={<AlertTriangle className="w-4 h-4" />}
          iconBg="bg-rose-100 text-rose-700"
          title="Follow-ups atrasados"
          subtitle={`${overdueFollowups.length} pendências`}>
          
          {overdueFollowups.length === 0 ?
          <EmptyPendencia text="Nenhum follow-up atrasado." /> :

          <div className="divide-y divide-border">
              {overdueFollowups.map((a) => {
              const d = dealById[a.deal_id];
              return (
                <FollowupRow
                  key={a.id}
                  deal={d}
                  text={a.content || a.subject}
                  to={d ? `/crm/negocio/${d.id}` : null} />);


            })}
            </div>
          }
        </ActivityCard>
      </div>
    </div>);

}

function ActivityCard({ icon, iconBg, title, subtitle, children }) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold ${iconBg}`}>{icon}</div>
        <div>
          <div className="font-bold text-foreground leading-tight">{title}</div>
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        </div>
      </div>
      <div className="p-5 flex-1">{children}</div>
    </div>);

}

function EmptyPendencia({ text = "Nenhuma pendência nesta fila." }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-6">
      <CheckCircle2 className="w-10 h-10 text-primary mb-2" />
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>);

}

function FollowupRow({ deal, text, to }) {
  const stage = deal && DEAL_STAGES.find((s) => s.key === deal.stage);
  const content =
  <div className="flex items-center gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {deal?.code && <span className="font-mono">{deal.code}</span>}
          <span className="font-bold text-foreground truncate">{deal?.title || "Negócio"}</span>
          {stage &&
        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold border bg-slate-50 text-slate-600 border-slate-200 uppercase">
              {stage.label}
            </span>
        }
        </div>
        {text && <div className="text-sm text-muted-foreground mt-0.5 line-clamp-1">{text}</div>}
      </div>
      <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
    </div>;

  return to ?
  <Link to={to} className="block hover:bg-muted/30 transition-colors">{content}</Link> :

  <div>{content}</div>;

}