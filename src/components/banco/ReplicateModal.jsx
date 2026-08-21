import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { X, Loader2, Copy, Plus, Check, Search } from "lucide-react";
import { replicateProject } from "@/lib/projectReplicate";

/** Modal de replicação — cria nova oportunidade ou copia para uma existente. */
export default function ReplicateModal({ project, onClose }) {
  const [mode, setMode] = useState("new");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [deals, setDeals] = useState([]);
  const [targetId, setTargetId] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    base44.entities.Deal.list("-created_date", 100).then(setDeals).catch(() => []);
  }, []);

  const filteredDeals = deals.filter((d) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return `${d.title} ${d.company_name} ${d.code}`.toLowerCase().includes(q);
  });

  const run = async () => {
    setBusy(true);
    try {
      let target = targetId;
      if (mode === "new") {
        const created = await base44.entities.Deal.create({
          title: title.trim() || `Cópia de ${project.deal.title}`,
          company_name: company.trim() || project.deal.company_name,
          company_id: project.deal.company_id,
          contact_id: project.deal.contact_id,
          contact_name: project.deal.contact_name,
          stage: "leads",
          funnel_id: "vendas",
          solution: project.deal.solution,
        });
        target = created.id;
      }
      await replicateProject(project.deal.id, target);
      setDone(target);
    } catch (err) {
      console.error(err);
      window.alert("Erro ao replicar configuração: " + (err?.message || err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl bg-card border border-border shadow-xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Copy className="w-4 h-4 text-primary" />
            <h2 className="font-heading font-bold text-foreground">Replicar configuração</h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>

        {done ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6 text-primary" />
            </div>
            <p className="font-semibold text-foreground">Configuração replicada com sucesso!</p>
            <p className="text-sm text-muted-foreground mt-1">Linhas, equipamentos e dados de projeto copiados.</p>
            <div className="flex gap-2 justify-center mt-5">
              <button onClick={onClose} className="px-4 h-10 rounded-xl border border-border text-sm font-semibold">Fechar</button>
              <a href={`/crm/negocio/${done}`} className="px-4 h-10 rounded-xl bg-primary text-white text-sm font-semibold inline-flex items-center">Abrir ficha</a>
            </div>
          </div>
        ) : (
          <>
            <div className="p-5 overflow-y-auto">
              <div className="text-xs text-muted-foreground mb-4">
                Origem: <span className="font-semibold text-foreground">{project.deal.company_name} — {project.deal.title}</span>
              </div>

              <div className="flex gap-2 mb-5">
                <ModeButton active={mode === "new"} onClick={() => setMode("new")} icon={Plus} label="Nova oportunidade" />
                <ModeButton active={mode === "existing"} onClick={() => setMode("existing")} icon={Copy} label="Existente" />
              </div>

              {mode === "new" ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Título</label>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`Cópia de ${project.deal.title}`} className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">Empresa</label>
                    <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder={project.deal.company_name || "Nome da empresa"} className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm" />
                  </div>
                  <p className="text-xs text-muted-foreground">A nova oportunidade será criada no funil de vendas (etapa Leads) e receberá todos os dados de projeto, linhas e equipamentos.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar oportunidade..." className="h-10 w-full pl-10 pr-3 rounded-xl border border-border bg-card text-sm" />
                  </div>
                  <div className="max-h-64 overflow-y-auto rounded-xl border border-border divide-y divide-border">
                    {filteredDeals.map((d) => (
                      <button key={d.id} onClick={() => setTargetId(d.id)} className={`w-full text-left px-3 py-2.5 flex items-center justify-between ${targetId === d.id ? "bg-primary/10" : "hover:bg-muted/50"}`}>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-foreground truncate">{d.title}</div>
                          <div className="text-xs text-muted-foreground">{d.company_name} · {d.code}</div>
                        </div>
                        {targetId === d.id && <Check className="w-4 h-4 text-primary shrink-0" />}
                      </button>
                    ))}
                    {filteredDeals.length === 0 && <div className="px-3 py-6 text-center text-sm text-muted-foreground">Nenhuma oportunidade encontrada.</div>}
                  </div>
                  {targetId && <p className="text-xs text-muted-foreground">Os dados de projeto existentes serão <strong>sobrescritos</strong> pela configuração replicada.</p>}
                </div>
              )}
            </div>

            <div className="px-5 py-4 border-t border-border flex justify-end gap-2">
              <button onClick={onClose} className="px-4 h-10 rounded-xl border border-border text-sm font-semibold">Cancelar</button>
              <button onClick={run} disabled={busy || (mode === "existing" && !targetId)} className="px-5 h-10 rounded-xl bg-primary text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50">
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Copy className="w-4 h-4" />}
                {busy ? "Replicando..." : "Replicar"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ModeButton({ active, onClick, icon: Icon, label }) {
  return (
    <button onClick={onClick} className={`flex-1 h-11 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${active ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
      <Icon className="w-4 h-4" /> {label}
    </button>
  );
}