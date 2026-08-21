import React, { useEffect, useMemo, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import {
  Search, SlidersHorizontal, ArrowUpDown, Columns3, Plus, Pencil, Trash2,
  UserRound, Download, Upload,
} from "lucide-react";
import PersonModal, { PEOPLE_CATEGORIES } from "@/components/crm/PersonModal";
import StarsRanking from "@/components/crm/StarsRanking";
import { avatarColorFromName, initials } from "@/lib/permissions";
import { formatPhone } from "@/lib/constants";

const COLUMNS = [
  { key: "name", label: "NOME" },
  { key: "company_name", label: "EMPRESA" },
  { key: "category", label: "CATEGORIA" },
  { key: "responsible", label: "RESPONSÁVEL" },
  { key: "email", label: "EMAIL" },
  { key: "phone", label: "TELEFONE" },
  { key: "ranking", label: "RANKING" },
];

const SORT_OPTIONS = [
  { key: "name", label: "Nome" },
  { key: "company_name", label: "Empresa" },
  { key: "email", label: "Email" },
  { key: "ranking", label: "Ranking" },
];

const categoryLabel = (k) => PEOPLE_CATEGORIES.find((c) => c.key === k)?.label || k || "";

export default function Contacts() {
  const { toast } = useToast();
  const [people, setPeople] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterResponsible, setFilterResponsible] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [hiddenCols, setHiddenCols] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const fileImportRef = useRef(null);

  const load = () => {
    base44.entities.Contact.list(undefined, 500).then(setPeople).catch(() => setPeople([]));
    base44.entities.Company.list().then(setCompanies).catch(() => setCompanies([]));
  };
  useEffect(() => { load(); }, []);

  const responsibles = useMemo(
    () => [...new Set((people || []).map((p) => p.responsible).filter(Boolean))].sort(),
    [people]
  );

  const filtered = useMemo(() => {
    if (!people) return [];
    const q = search.trim().toLowerCase();
    let list = people.filter((p) => {
      if (filterCategory && p.category !== filterCategory) return false;
      if (filterResponsible && p.responsible !== filterResponsible) return false;
      if (!q) return true;
      return [p.name, p.company_name, p.email, p.position, p.notes]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q));
    });
    list = [...list].sort((a, b) => {
      let av = a[sortKey] ?? "";
      let bv = b[sortKey] ?? "";
      if (sortKey === "ranking") { av = Number(av) || 0; bv = Number(bv) || 0; }
      else { av = String(av).toLowerCase(); bv = String(bv).toLowerCase(); }
      return av < bv ? (sortDir === "asc" ? -1 : 1) : av > bv ? (sortDir === "asc" ? 1 : -1) : 0;
    });
    return list;
  }, [people, search, filterCategory, filterResponsible, sortKey, sortDir]);

  const toggleCol = (k) => setHiddenCols((h) => (h.includes(k) ? h.filter((x) => x !== k) : [...h, k]));
  const toggleSort = (k) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("asc"); }
  };

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (p) => { setEditing(p); setModalOpen(true); };

  const doDelete = async () => {
    try {
      await base44.entities.Contact.delete(confirmDel.id);
      toast({ title: "Pessoa excluída", description: confirmDel.name });
      setConfirmDel(null);
      load();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: err?.message || "Tente novamente." });
    }
  };

  const setRanking = async (p, value) => {
    try {
      await base44.entities.Contact.update(p.id, { ranking: value });
      setPeople((arr) => (arr || []).map((x) => (x.id === p.id ? { ...x, ranking: value } : x)));
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: err?.message });
    }
  };

  const exportCSV = () => {
    const headers = ["name", "email", "phone", "position", "company_name", "category", "responsible", "ranking", "notes"];
    const esc = (v) => {
      const s = String(v ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [headers.join(","), ...filtered.map((p) => headers.map((h) => esc(p[h])).join(","))];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "pessoas.csv"; a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exportado", description: `${filtered.length} registros` });
  };

  const onImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const rows = text.replace(/\uFEFF/g, "").split(/\r?\n/).filter(Boolean);
      if (!rows.length) return;
      const headers = rows[0].split(",").map((h) => h.trim().toLowerCase());
      const records = rows.slice(1).map((line) => {
        const cells = line.split(",");
        const obj = {};
        headers.forEach((h, i) => { obj[h] = (cells[i] || "").trim(); });
        return obj;
      });
      const payload = records
        .filter((r) => r.name && r.email)
        .map((r) => ({
          name: r.name,
          email: r.email,
          phone: r.phone || "",
          position: r.position || "",
          company_name: r.company_name || "",
          category: r.category || "",
          responsible: r.responsible || "",
          ranking: Number(r.ranking) || 0,
          notes: r.notes || "",
        }));
      if (!payload.length) {
        toast({ variant: "destructive", title: "Nada para importar", description: "Verifique as colunas name e email." });
        return;
      }
      await base44.entities.Contact.bulkCreate(payload);
      toast({ title: "Importação concluída", description: `${payload.length} pessoas adicionadas` });
      load();
    } catch (err) {
      toast({ variant: "destructive", title: "Falha na importação", description: err?.message });
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="px-5 lg:px-8 pt-8 pb-5 border-b border-border bg-card">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-foreground">Pessoas</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{people?.length ?? 0} cadastros</p>
        </div>
      </div>

      <div className="px-5 lg:px-8 py-6 max-w-7xl mx-auto">
        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-md">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, empresa, email ou cargo"
              className="w-full h-10 pl-3 pr-10 rounded-lg border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
            />
            <Search className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setOpenMenu(openMenu === "filter" ? null : "filter")}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-muted/50"
              >
                <SlidersHorizontal className="w-4 h-4 text-primary" />
                Filtros
              </button>
              {openMenu === "filter" && (
                <Dropdown onClose={() => setOpenMenu(null)}>
                  <div className="space-y-3 w-56">
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Categoria</label>
                      <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="w-full h-9 px-2 rounded-md border border-input bg-card text-sm"
                      >
                        <option value="">Todas</option>
                        {PEOPLE_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Responsável</label>
                      <select
                        value={filterResponsible}
                        onChange={(e) => setFilterResponsible(e.target.value)}
                        className="w-full h-9 px-2 rounded-md border border-input bg-card text-sm"
                      >
                        <option value="">Todos</option>
                        {responsibles.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                    {(filterCategory || filterResponsible) && (
                      <button
                        onClick={() => { setFilterCategory(""); setFilterResponsible(""); }}
                        className="text-xs text-primary font-medium hover:underline"
                      >
                        Limpar filtros
                      </button>
                    )}
                  </div>
                </Dropdown>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => setOpenMenu(openMenu === "sort" ? null : "sort")}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-muted/50"
              >
                <ArrowUpDown className="w-4 h-4 text-primary" />
                Ordenar
              </button>
              {openMenu === "sort" && (
                <Dropdown onClose={() => setOpenMenu(null)}>
                  <div className="w-48 py-1">
                    {SORT_OPTIONS.map((o) => (
                      <button
                        key={o.key}
                        onClick={() => toggleSort(o.key)}
                        className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md hover:bg-muted/50 ${sortKey === o.key ? "text-primary font-semibold" : ""}`}
                      >
                        {o.label}
                        {sortKey === o.key && <span>{sortDir === "asc" ? "↑" : "↓"}</span>}
                      </button>
                    ))}
                  </div>
                </Dropdown>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => setOpenMenu(openMenu === "cols" ? null : "cols")}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-muted/50"
              >
                <Columns3 className="w-4 h-4 text-primary" />
                Colunas
              </button>
              {openMenu === "cols" && (
                <Dropdown onClose={() => setOpenMenu(null)}>
                  <div className="w-48 py-1">
                    {COLUMNS.map((c) => (
                      <label key={c.key} className="flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-muted/50 rounded-md cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!hiddenCols.includes(c.key)}
                          onChange={() => toggleCol(c.key)}
                          className="accent-primary"
                        />
                        {c.label}
                      </label>
                    ))}
                  </div>
                </Dropdown>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-1 ml-1">
              <button onClick={() => fileImportRef.current?.click()} className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-sm font-medium text-primary hover:bg-primary/5">
                <Upload className="w-4 h-4" />
                Importar
              </button>
              <input ref={fileImportRef} type="file" accept=".csv" className="hidden" onChange={onImport} />
              <button onClick={exportCSV} className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-sm font-medium text-primary hover:bg-primary/5">
                <Download className="w-4 h-4" />
                Exportar
              </button>
            </div>

            <button
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition shadow-sm ml-1"
            >
              <Plus className="w-4 h-4" />
              Adicionar pessoa
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-4 py-3 w-10"></th>
                  {COLUMNS.filter((c) => !hiddenCols.includes(c.key)).map((c) => (
                    <th key={c.key} className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-muted-foreground w-28">Ações</th>
                </tr>
              </thead>
              <tbody>
                {people === null && (
                  <tr><td colSpan={COLUMNS.length + 2} className="px-4 py-12 text-center text-sm text-muted-foreground">Carregando...</td></tr>
                )}
                {people !== null && filtered.length === 0 && (
                  <tr>
                    <td colSpan={COLUMNS.length + 2} className="px-4 py-16 text-center">
                      <UserRound className="w-9 h-9 text-muted-foreground/40 mx-auto mb-2" />
                      <p className="font-semibold text-foreground">Nenhuma pessoa encontrada</p>
                      <p className="text-sm text-muted-foreground mt-1">Cadastre pessoas ou ajuste a busca.</p>
                    </td>
                  </tr>
                )}
                {filtered.map((p, idx) => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition">
                    <td className="px-4 py-3.5 text-xs font-semibold text-muted-foreground tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </td>
                    {COLUMNS.filter((c) => !hiddenCols.includes(c.key)).map((c) => {
                      const visible = COLUMNS.filter((x) => !hiddenCols.includes(x.key));
                      const isFirst = visible[0]?.key === c.key;
                      if (isFirst) {
                        return (
                          <td key={c.key} className="px-4 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0"
                                style={{ backgroundColor: avatarColorFromName(p.name || p.email) }}
                              >
                                {initials(p.name || p.email)}
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-foreground text-sm truncate">{p.name}</div>
                                {p.position && <div className="text-xs text-muted-foreground truncate">{p.position}</div>}
                              </div>
                            </div>
                          </td>
                        );
                      }
                      if (c.key === "responsible") {
                        return (
                          <td key={c.key} className="px-4 py-3.5">
                            {p.responsible ? (
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                                  style={{ backgroundColor: avatarColorFromName(p.responsible) }}
                                >
                                  {initials(p.responsible)}
                                </div>
                                <span className="text-sm text-foreground">{p.responsible}</span>
                              </div>
                            ) : <GrayUndefined />}
                          </td>
                        );
                      }
                      if (c.key === "ranking") {
                        return (
                          <td key={c.key} className="px-4 py-3.5">
                            <StarsRanking value={p.ranking || 0} onChange={(v) => setRanking(p, v)} />
                          </td>
                        );
                      }
                      if (c.key === "category") {
                        return (
                          <td key={c.key} className="px-4 py-3.5">
                            {p.category ? (
                              <span className="text-sm text-foreground">{categoryLabel(p.category)}</span>
                            ) : <GrayUndefined />}
                          </td>
                        );
                      }
                      if (c.key === "phone") {
                        return (
                          <td key={c.key} className="px-4 py-3.5">
                            {p.phone ? <span className="text-sm text-foreground whitespace-nowrap">{formatPhone(p.phone)}</span> : <GrayUndefined />}
                          </td>
                        );
                      }
                      return (
                        <td key={c.key} className="px-4 py-3.5">
                          {p[c.key] ? <span className="text-sm text-foreground">{p[c.key]}</span> : <GrayUndefined />}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded-md text-primary hover:bg-primary/5" title="Editar">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => setConfirmDel(p)} className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50" title="Excluir">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <PersonModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={load}
        person={editing}
        companies={companies}
      />

      {confirmDel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={() => setConfirmDel(null)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl p-6">
            <h3 className="font-bold text-foreground mb-2">Excluir pessoa?</h3>
            <p className="text-sm text-muted-foreground mb-6">
              <span className="font-semibold text-foreground">{confirmDel.name}</span> será removida permanentemente.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDel(null)} className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted">Cancelar</button>
              <button onClick={doDelete} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-rose-500 hover:bg-rose-600">Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GrayUndefined() {
  return <span className="text-sm text-muted-foreground/60 italic">Indefinido</span>;
}

function Dropdown({ children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    setTimeout(() => document.addEventListener("mousedown", onDown), 0);
    return () => document.removeEventListener("mousedown", onDown);
  }, [onClose]);
  return (
    <div ref={ref} className="absolute top-11 left-0 z-40 mt-1 rounded-xl border border-border bg-card shadow-xl p-2">
      {children}
    </div>
  );
}