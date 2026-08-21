import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Spinner } from "@/components/shared";
import { Search, Library } from "lucide-react";
import BankFilters, { SIZE_RANGES } from "@/components/banco/BankFilters";
import ProjectCard from "@/components/banco/ProjectCard";
import ProjectPreview from "@/components/banco/ProjectPreview";
import ReplicateModal from "@/components/banco/ReplicateModal";

/** Book de Projetos — lista à esquerda + prévia ampliada do layout à direita. */
export default function ProjectBank() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ equipment: "", segment: "", partType: "", size: "" });
  const [selected, setSelected] = useState(null);
  const [replicate, setReplicate] = useState(null);

  useEffect(() => {
    (async () => {
      const [inputs, lines, equipments, deals] = await Promise.all([
        base44.entities.ProjectInputData.list("-created_date", 200).catch(() => []),
        base44.entities.ProjectLine.list("-created_date", 300).catch(() => []),
        base44.entities.ProjectEquipment.list("-created_date", 400).catch(() => []),
        base44.entities.Deal.list("-created_date", 200).catch(() => []),
      ]);
      const dealMap = new Map(deals.map((d) => [d.id, d]));
      const lineByDeal = groupBy(lines, "deal_id");
      const eqByDeal = groupBy(equipments, "deal_id");
      const list = inputs
        .map((inp) => {
          const deal = dealMap.get(inp.deal_id);
          if (!deal) return null;
          return { deal, input: inp, lines: lineByDeal.get(inp.deal_id) || [], equipments: eqByDeal.get(inp.deal_id) || [] };
        })
        .filter(Boolean);
      setProjects(list);
      setLoading(false);
    })();
  }, []);

  const segments = useMemo(() => unique(projects.map((p) => p.input.client_segment).filter(Boolean)), [projects]);
  const partTypes = useMemo(() => unique(projects.map((p) => p.input.part_type).filter(Boolean)), [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (filters.equipment && !p.equipments.some((e) => e.equipment_type === filters.equipment)) return false;
      if (filters.segment && p.input.client_segment !== filters.segment) return false;
      if (filters.partType && p.input.part_type !== filters.partType) return false;
      if (filters.size) {
        const maxEnv = Math.max(p.input.envelope_a || 0, p.input.envelope_l || 0, p.input.envelope_c || 0);
        const [min, max] = SIZE_RANGES[filters.size] || [0, Infinity];
        if (maxEnv < min || maxEnv >= max) return false;
      }
      if (search) {
        const q = search.toLowerCase();
        const blob = `${p.deal.title} ${p.deal.company_name} ${p.deal.code} ${p.input.part_type} ${p.input.client_segment}`.toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });
  }, [projects, filters, search]);

  // Mantém um projeto selecionado válido conforme os filtros mudam.
  useEffect(() => {
    if (!selected || !filtered.some((p) => p.deal.id === selected.deal.id)) {
      setSelected(filtered[0] || null);
    }
  }, [filtered]);

  if (loading) return <Spinner label="Carregando book de projetos..." />;

  return (
    <div className="px-5 lg:px-8 py-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Library className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="font-heading font-bold text-2xl text-foreground leading-none">Book de Projetos</h1>
          <p className="text-sm text-muted-foreground mt-1">Pesquise projetos e visualize os layouts em escala ampliada</p>
        </div>
      </div>

      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por cliente, negócio, código..."
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-sm"
        />
      </div>

      <BankFilters filters={filters} setFilters={setFilters} segments={segments} partTypes={partTypes} />

      <div className="grid lg:grid-cols-[380px_1fr] gap-5 items-start">
        {/* Lista de projetos */}
        <div className="space-y-3 lg:max-h-[calc(100vh-240px)] lg:overflow-y-auto lg:pr-1">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Library className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhum projeto encontrado.</p>
            </div>
          ) : (
            filtered.map((p) => (
              <ProjectCard
                key={p.deal.id}
                project={p}
                selected={selected?.deal.id === p.deal.id}
                onSelect={setSelected}
                onReplicate={setReplicate}
              />
            ))
          )}
        </div>

        {/* Prévia ampliada */}
        <div className="lg:sticky lg:top-6">
          <ProjectPreview project={selected} onReplicate={() => selected && setReplicate(selected)} />
        </div>
      </div>

      {replicate && <ReplicateModal project={replicate} onClose={() => setReplicate(null)} />}
    </div>
  );
}

function groupBy(arr, key) {
  const m = new Map();
  for (const item of arr) {
    const k = item[key];
    if (!k) continue;
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(item);
  }
  return m;
}

function unique(arr) {
  return [...new Set(arr)].sort((a, b) => a.localeCompare(b, "pt-BR"));
}