import React, { useEffect, useState } from "react";
import { Megaphone, Mail, Phone, Building2, ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { PageHeader, Spinner, Badge, EmptyState } from "@/components/shared";
import Select from "@/components/shared/SelectBase";
import { LEAD_STATUS } from "@/lib/constants";

export default function Leads() {
  const [leads, setLeads] = useState(null);
  const [filter, setFilter] = useState("all");
  const [converting, setConverting] = useState(null);

  const load = () => base44.entities.Lead.list().then(setLeads).catch(() => setLeads([]));
  useEffect(() => { load(); }, []);

  const updateStatus = async (lead, status) => {
    await base44.entities.Lead.update(lead.id, { status });
    load();
  };

  const convertToDeal = async (lead) => {
    setConverting(lead.id);
    try {
      await base44.entities.Deal.create({
        title: `${lead.interest || "Novo negócio"} — ${lead.company || lead.name}`,
        company_name: lead.company,
        contact_name: lead.name,
        stage: "qualificacao",
        solution: lead.interest,
        lead_id: lead.id,
      });
      await base44.entities.Lead.update(lead.id, { status: "convertido" });
      load();
    } finally {
      setConverting(null);
    }
  };

  if (leads === null) return <Spinner label="Carregando leads..." />;

  const filtered = filter === "all" ? leads : leads.filter((l) => l.status === filter);

  return (
    <div>
      <PageHeader
        title="Leads do Site"
        subtitle={`${leads.length} leads captados pelo site institucional`}
        icon={Megaphone}
      />
      <div className="px-5 lg:px-8 py-8 max-w-7xl mx-auto">
        {/* Filtros */}
        <div className="flex flex-wrap gap-2 mb-6">
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")} label="Todos" count={leads.length} />
          {LEAD_STATUS.map((s) => (
            <FilterChip key={s.key} active={filter === s.key} onClick={() => setFilter(s.key)} label={s.label} count={leads.filter((l) => l.status === s.key).length} />
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Megaphone} title="Nenhum lead" desc="Leads captados pelo formulário do site aparecerão aqui." />
        ) : (
          <div className="grid gap-4">
            {filtered.map((l) => (
              <div key={l.id} className="p-5 rounded-2xl border border-border bg-card hover:shadow-md transition-shadow">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3 mb-1.5">
                      <h3 className="font-bold text-foreground">{l.name}</h3>
                      <Badge item={l.status} list={LEAD_STATUS} />
                    </div>
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                      {l.email && <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {l.email}</span>}
                      {l.phone && <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {l.phone}</span>}
                      {l.company && <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> {l.company}</span>}
                    </div>
                    {l.interest && <div className="mt-2 text-xs font-medium text-primary">Interesse: {l.interest}</div>}
                    {l.message && <p className="mt-2.5 text-sm text-foreground/80 leading-relaxed bg-muted/40 rounded-lg p-3">{l.message}</p>}
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <Select value={l.status} onChange={(e) => updateStatus(l, e.target.value)} className="h-9 text-xs w-40">
                      {LEAD_STATUS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                    </Select>
                    {l.status !== "convertido" && (
                      <button
                        onClick={() => convertToDeal(l)}
                        disabled={converting === l.id}
                        className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-primary text-white text-xs font-semibold hover:bg-orange-600 transition-colors disabled:opacity-60"
                      >
                        <ArrowRight className="w-3.5 h-3.5" /> {converting === l.id ? "Convertendo..." : "Converter em negócio"}
                      </button>
                    )}
                    {l.status === "convertido" && <span className="text-xs text-emerald-600 font-medium">Convertido ✓</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterChip({ active, onClick, label, count }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full text-sm font-medium transition-colors ${
        active ? "bg-foreground text-white" : "bg-card border border-border text-foreground/70 hover:border-primary/40"
      }`}
    >
      {label}
      <span className={`text-xs ${active ? "text-white/60" : "text-muted-foreground"}`}>{count}</span>
    </button>
  );
}