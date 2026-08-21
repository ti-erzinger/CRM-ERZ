import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Spinner } from "@/components/shared";
import { initials } from "@/lib/constants";
import { rowHours } from "@/lib/timesheet";
import EaCentralPanel from "@/components/eng/EaCentralPanel";
import TimesheetGrid from "@/components/eng/timesheet/TimesheetGrid";

export default function EaActivities() {
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("central");
  const [users, setUsers] = useState([]);
  const [selectedName, setSelectedName] = useState("");
  const [appUser, setAppUser] = useState(null);
  const [deals, setDeals] = useState([]);
  const [resps, setResps] = useState([]);
  const [comments, setComments] = useState([]);
  const [entries, setEntries] = useState([]);
  const [answered, setAnswered] = useState([]);

  const loadAnswered = async () => {
    const [resp, dispatch] = await Promise.all([
      base44.entities.EaRequest.filter({ status: "respondida" }).catch(() => []),
      base44.entities.EaRequest.filter({ status: "pendente", kind: "direcionamento" }).catch(() => []),
    ]);
    setAnswered([...dispatch, ...resp]);
  };

  useEffect(() => {
    (async () => {
      try {
        const u = await base44.auth.me();
        setSelectedName(u?.full_name || "");
        const [allUsers, au, dl, rp, cm] = await Promise.all([
        base44.entities.AppUser.list().catch(() => []),
        base44.entities.AppUser.filter({ user_id: u.id }).catch(() => []),
        base44.entities.Deal.list().catch(() => []),
        base44.entities.OpportunityResponsible.list().catch(() => []),
        base44.entities.OpportunityComment.list().catch(() => [])]
        );
        setUsers(allUsers);
        setAppUser(au[0] || null);
        setDeals(dl.filter((d) => d.funnel_id === "ea"));
        setResps(rp);
        setComments(cm);
        await loadAnswered();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selectedName) return setEntries([]);
    base44.entities.TimeEntry.filter({ person: selectedName }).then(setEntries).catch(() => setEntries([]));
  }, [selectedName, tab]);

  const myDeals = useMemo(() => {
    const mine = new Set(
      resps.filter((r) => !r.end_date && r.responsible_name === selectedName).map((r) => r.deal_id)
    );
    return deals.filter((d) => mine.has(d.id));
  }, [deals, resps, selectedName]);

  const unassigned = useMemo(() => {
    const assigned = new Set(resps.filter((r) => !r.end_date).map((r) => r.deal_id));
    return deals.filter((d) => !assigned.has(d.id));
  }, [deals, resps]);

  const inProgress = myDeals.filter((d) => d.ea_activity_status === "em_andamento");
  const myAnswered = useMemo(
    () => answered.filter((r) => !selectedName || (r.assignee || "") === selectedName),
    [answered, selectedName]
  );
  const overdue = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return myDeals.filter(
      (d) => d.ea_cost_date && d.ea_cost_date < today || d.ea_layout_date && d.ea_layout_date < today
    );
  }, [myDeals]);

  const myComments = useMemo(
    () => comments.filter((c) => (c.mentions || "").includes(selectedName) && myDeals.concat(deals).some((d) => d.id === c.deal_id)),
    [comments, selectedName, myDeals, deals]
  );

  const hoursToday = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return entries.filter((e) => e.entry_date === today).reduce((s, e) => s + rowHours(e), 0);
  }, [entries]);

  if (loading) return <Spinner label="Carregando diário da EA..." />;

  const displayName = selectedName || appUser?.display_name || "Usuário";
  const stats = [
  { label: "para decidir", value: unassigned.length },
  { label: "comentários", value: myComments.length },
  { label: "em andamento", value: inProgress.length },
  { label: "atrasadas", value: overdue.length },
  { label: "horas hoje", value: hoursToday.toFixed(1).replace(".", ",") }];


  return (
    <div>
      <div className="px-5 lg:px-8 pt-8 pb-6 border-b border-border bg-card">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs text-muted-foreground mb-1">
            Engenharia de Aplicação / <span className="text-foreground font-medium">Minhas atividades</span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-primary">Engenharia de Aplicação</div>
              <h1 className="text-2xl lg:text-3xl font-black tracking-tight">Minhas atividades</h1>
              <p className="text-sm text-muted-foreground mt-1 max-w-xl">
                Apontamentos, possíveis atividades, aprovações e pendências técnicas em uma única central.
              </p>
            </div>
            <div className="flex items-end gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Visualizar de</label>
                <select
                  value={selectedName}
                  onChange={(e) => setSelectedName(e.target.value)}
                  className="h-10 w-64 rounded-lg border border-border bg-card px-3 text-sm">
                  
                  <option value="">Selecione</option>
                  {users.map((u) =>
                  <option key={u.id} value={u.display_name || u.email}>{u.display_name || u.email}</option>
                  )}
                </select>
              </div>
              <div className="inline-flex rounded-lg border border-border overflow-hidden">
                <TabBtn active={tab === "central"} onClick={() => setTab("central")}>Central</TabBtn>
                <TabBtn active={tab === "horas"} onClick={() => setTab("horas")}>Apontamento de horas</TabBtn>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:px-8 max-w-7xl space-y-6 pt-8 pr-16 pb-8 pl-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-border bg-card opacity-100 rounded my-1 mx-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
              {initials(displayName)}
            </div>
            <div>
              <div className="font-bold text-foreground">{displayName}</div>
              <div className="text-sm text-primary font-semibold">Engenharia de Aplicações</div>
              <div className="text-xs text-muted-foreground">{appUser?.position || "Layout, Dimensionamento e Custos"}</div>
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

        {tab === "central" ?
        <EaCentralPanel
          unassigned={unassigned}
          inProgress={inProgress}
          overdue={overdue}
          comments={myComments}
          answered={myAnswered}
          author={selectedName}
          onAnsweredDone={loadAnswered} /> :

        selectedName ?
        <TimesheetGrid person={selectedName} deals={deals} /> :

        <p className="text-sm text-muted-foreground py-8 text-center">
            Selecione uma pessoa para lançar o apontamento de horas.
          </p>
        }
      </div>
    </div>);

}

function TabBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`h-10 px-4 text-sm font-semibold transition-colors ${active ? "bg-card text-foreground" : "bg-muted/40 text-muted-foreground hover:text-foreground"}`}>
      
      {children}
    </button>);

}