import React, { useEffect, useState, useMemo } from "react";
import { Building2, Plus, Search, SlidersHorizontal, ArrowDownUp, LayoutGrid, Download } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { PageHeader, Spinner, EmptyState } from "@/components/shared";
import CompaniesTable from "@/components/crm/CompaniesTable";
import CompanyCreateModal from "@/components/crm/CompanyCreateModal";
import { useToast } from "@/components/ui/use-toast";
import { normalizeCNPJ, COMPANY_CATEGORIES } from "@/lib/constants";

export default function Companies() {
  const [companies, setCompanies] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [user, setUser] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    load();
  }, []);

  const load = () =>
    base44.entities.Company.list().then(setCompanies).catch(() => setCompanies([]));

  const existingCNPJs = useMemo(
    () => (companies || []).map((c) => normalizeCNPJ(c.cnpj)).filter(Boolean),
    [companies]
  );

  const filtered = useMemo(() => {
    if (!companies) return [];
    const q = query.trim().toLowerCase();
    let list = companies;
    if (q) {
      list = list.filter((c) =>
        [c.name, c.legal_name, c.cnpj, c.sector, c.email, c.owner]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
      );
    }
    if (categoryFilter) list = list.filter((c) => c.category === categoryFilter);
    list = [...list].sort((a, b) => {
      const av = (a[sortKey] || "").toString().toLowerCase();
      const bv = (b[sortKey] || "").toString().toLowerCase();
      return av.localeCompare(bv);
    });
    return list;
  }, [companies, query, categoryFilter, sortKey]);

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c); setModalOpen(true); };

  const handleSave = async (data) => {
    if (editing) {
      const updated = await base44.entities.Company.update(editing.id, data);
      toast({ title: "Empresa atualizada" });
      setCompanies((prev) => prev.map((c) => (c.id === editing.id ? { ...c, ...updated } : c)));
    } else {
      const created = await base44.entities.Company.create(data);
      toast({ title: "Empresa cadastrada" });
      setCompanies((prev) => [...prev, created]);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Excluir a empresa "${c.name}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await base44.entities.Company.delete(c.id);
      toast({ title: "Empresa excluída" });
      setCompanies((prev) => prev.filter((x) => x.id !== c.id));
    } catch (err) {
      toast({ title: "Erro ao excluir", variant: "destructive" });
    }
  };

  const exportCSV = () => {
    const cols = ["name", "cnpj", "legal_name", "category", "origin", "sector", "owner", "email", "phone", "website", "social_media", "postal_code", "city", "state", "country", "ranking"];
    const header = ["Nome", "CNPJ", "Razão Social", "Categoria", "Origem", "Setor", "Responsável", "Email", "Telefone", "Website", "Redes Sociais", "CEP", "Cidade", "Estado", "País", "Ranking"].join(";");
    const rows = filtered.map((c) => cols.map((k) => `"${(c[k] || "").toString().replace(/"/g, '""')}"`).join(";"));
    const csv = [header, ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "empresas-erzinger.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (companies === null) return <Spinner label="Carregando empresas..." />;

  return (
    <div className="min-h-screen flex flex-col">
      <PageHeader
        title="Empresas"
        subtitle={`${companies.length} empresas cadastradas · ${filtered.length} exibidas`}
        icon={Building2}
        actions={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 h-10 rounded-full bg-primary text-white font-semibold text-sm hover:bg-accent transition-colors"
          >
            <Plus className="w-4 h-4" /> Adicionar empresa
          </button>
        }
      />

      <div className="px-5 lg:px-8 pt-4 pb-2">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[260px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nome, razão social, CNPJ ou responsável"
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div className="relative">
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 pl-9 pr-8 rounded-lg border border-border bg-card text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
            >
              <option value="">Filtros: Todas categorias</option>
              {COMPANY_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <ArrowDownUp className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value)}
              className="h-10 pl-9 pr-8 rounded-lg border border-border bg-card text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
            >
              <option value="name">Ordenar: Nome</option>
              <option value="cnpj">Ordenar: CNPJ</option>
              <option value="legal_name">Ordenar: Razão Social</option>
              <option value="sector">Ordenar: Setor</option>
              <option value="owner">Ordenar: Responsável</option>
            </select>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 h-10 rounded-lg border border-border bg-card text-sm font-medium text-muted-foreground">
            <LayoutGrid className="w-3.5 h-3.5" /> Colunas
          </div>

          <div className="ml-auto flex items-center gap-4">
            <span className="text-sm text-muted-foreground font-medium cursor-not-allowed opacity-50">Importar</span>
            <button onClick={exportCSV} className="text-sm text-primary font-semibold hover:underline inline-flex items-center gap-1">
              <Download className="w-3.5 h-3.5" /> Exportar
            </button>
          </div>
        </div>
      </div>

      <div className="px-5 lg:px-8 pt-3 pb-8">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Building2}
            title={companies.length === 0 ? "Nenhuma empresa cadastrada" : "Nenhuma empresa encontrada"}
            desc={companies.length === 0 ? "Cadastre as empresas clientes da Erzinger." : "Ajuste os filtros de busca."}
          />
        ) : (
          <CompaniesTable
            companies={filtered}
            onRowClick={openEdit}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        )}
      </div>

      <CompanyCreateModal
        open={modalOpen}
        onOpenChange={(o) => { setModalOpen(o); if (!o) setEditing(null); }}
        onSave={handleSave}
        company={editing}
        existingCNPJs={existingCNPJs}
        user={user}
      />
    </div>
  );
}