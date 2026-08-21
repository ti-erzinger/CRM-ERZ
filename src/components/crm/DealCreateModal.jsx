import React, { useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Search, Building2, User, Briefcase, Calendar, FileText, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { SOLUTIONS } from "@/lib/constants";
import useFunnel from "@/hooks/useFunnel";

const emptyForm = {
  title: "",
  company_id: "",
  company_name: "",
  contact_id: "",
  contact_name: "",
  owner: "",
  value: "",
  stage: "leads",
  start_date: "",
  expected_close_date: "",
  solution: "",
  notes: "",
  opportunity_type: "",
  deal_modality: "",
  win_reason: "",
  opportunity_source: "",
};

const OPPORTUNITY_TYPES = [
  "Nova venda",
  "Venda complementar",
  "Renovação",
  "Upgrade",
  "Serviço / Manutenção",
];

const DEAL_MODALITIES = [
  "Fornecimento de equipamento",
  "Projeto turnkey",
  "Engenharia sob medida",
  "Consultoria técnica",
  "Locação",
];

const OPPORTUNITY_SOURCES = [
  "Website",
  "Indicação",
  "LinkedIn",
  "Feira / Evento",
  "Prospecção ativa",
  "Cliente existente",
  "Anúncio",
];

export default function DealCreateModal({ open, onOpenChange, initialStage = "", onCreated }) {
  const { stages: funnelStages } = useFunnel();
  const [form, setForm] = useState(emptyForm);
  const [companies, setCompanies] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [companyQuery, setCompanyQuery] = useState("");
  const [showCompanyResults, setShowCompanyResults] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  // Reseta o formulário ao abrir e pré-popula a etapa
  useEffect(() => {
    if (open) {
      setForm({ ...emptyForm, stage: initialStage || "" });
      setCompanyQuery("");
      setShowCompanyResults(false);
    }
  }, [open, initialStage]);

  // Pré-seleciona a primeira etapa do funil ativo quando disponível
  useEffect(() => {
    if (open && funnelStages.length && !form.stage) {
      setForm((prev) => ({ ...prev, stage: funnelStages[0].key || funnelStages[0].label }));
    }
  }, [open, funnelStages]);

  // Carrega empresas para a busca em tempo real (limite generoso)
  useEffect(() => {
    if (!open) return;
    base44.entities.Company.list("-created_date", 500)
      .then(setCompanies)
      .catch(() => setCompanies([]));
    base44.entities.Contact.list("-created_date", 500)
      .then(setContacts)
      .catch(() => setContacts([]));
  }, [open]);

  // Filtra empresas conforme o usuário digita
  const companyResults = useMemo(() => {
    if (!companyQuery.trim()) return [];
    const q = companyQuery.toLowerCase();
    return companies
      .filter((c) => c.name && c.name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [companyQuery, companies]);

  const set = (k) => (e) => {
    const value = e.target?.value ?? "";
    setForm((prev) => {
      const next = { ...prev, [k]: value };
      // Auto preenche contactos quando empresa selecionada por ID
      if (k === "company_id" && value) {
        const c = companies.find((co) => co.id === value);
        if (c) next.company_name = c.name;
      }
      return next;
    });
  };

  // Gera o nome do negócio automaticamente quando o usuário seleciona empresa
  const generateDealName = () => {
    if (!form.company_name) return;
    const today = new Date();
    const year = today.getFullYear();
    const autoName = `${form.company_name} — Oportunidade ${year}`;
    setForm((prev) => ({ ...prev, title: autoName }));
  };

  const selectCompany = (company) => {
    const today = new Date();
    const year = today.getFullYear();
    setForm((prev) => ({
      ...prev,
      company_id: company.id,
      company_name: company.name,
      title: prev.title || `${company.name} — Oportunidade ${year}`,
    }));
    setCompanyQuery(company.name);
    setShowCompanyResults(false);
  };

  const handleCompanyInput = (e) => {
    setCompanyQuery(e.target.value);
    const next = { ...form, company_name: e.target.value };
    // se o texto não casa exatamente uma empresa, limpa o company_id
    if (!companies.some((c) => c.name === e.target.value && c.id === form.company_id)) {
      next.company_id = "";
    }
    setForm(next);
    setShowCompanyResults(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title?.trim()) {
      toast({ title: "Nome do negócio é obrigatório", variant: "destructive" });
      return;
    }
    if (!form.company_name?.trim()) {
      toast({ title: "Empresa é obrigatória", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      // Gera próximo código sequencial (inicia em 202601001)
      const existing = await base44.entities.Deal.list("-created_date", 500);
      let maxCode = 0;
      for (const d of existing) {
        if (d.code) {
          const n = parseInt(d.code, 10);
          if (!isNaN(n) && n > maxCode) maxCode = n;
        }
      }
      const newCode = String((maxCode || 202601000) + 1);

      const payload = {
        ...form,
        code: newCode,
        value: form.value === "" ? null : Number(form.value),
        start_date: form.start_date || "",
        expected_close_date: form.expected_close_date || "",
      };
      const created = await base44.entities.Deal.create(payload);
      toast({ title: "Negócio criado com sucesso", description: created.title });
      onOpenChange(false);
      if (onCreated) onCreated(created);
    } catch (err) {
      toast({
        title: "Erro ao criar negócio",
        description: err?.message || "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[95vw] max-w-[720px] max-h-[92vh] flex flex-col rounded-2xl bg-white border border-border shadow-2xl overflow-hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-primary" />
              </div>
              <div>
                <Dialog.Title className="font-heading font-bold text-lg text-foreground leading-none">
                  Adicionar novo negócio
                </Dialog.Title>
                <Dialog.Description className="text-xs text-muted-foreground mt-1 font-body">
                  Preencha as informações do negócio para adicioná-lo ao funil.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
          </div>

          {/* Body — form rolável */}
          <form onSubmit={submit} className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Seção: Dados básicos */}
              <section>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4 font-body flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Dados básicos
                </h4>
                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Empresa/Pessoa — busca em tempo real */}
                  <div className="sm:col-span-2">
                    <Label icon={Building2}>Empresa / Pessoa *</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <input
                        type="text"
                        value={companyQuery}
                        onChange={handleCompanyInput}
                        onFocus={() => setShowCompanyResults(true)}
                        onBlur={() => setTimeout(() => setShowCompanyResults(false), 150)}
                        placeholder="Busque uma empresa existente ou digite um novo nome"
                        className="w-full h-11 pl-10 pr-3 rounded-lg border border-border bg-white text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                      />
                    </div>
                    {showCompanyResults && companyResults.length > 0 && (
                      <div className="mt-1.5 rounded-xl border border-border bg-popover shadow-lg overflow-hidden max-h-60 overflow-y-auto">
                        {companyResults.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => selectCompany(c)}
                            className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-muted/60 transition-colors border-b border-border/40 last:border-0"
                          >
                            <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-foreground truncate">{c.name}</div>
                              <div className="text-xs text-muted-foreground truncate">
                                {c.city ? `${c.city} · ` : ""}
                                {c.industry || "Sem segmento"}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                    {form.company_name && (
                      <div className="mt-1.5 text-xs text-emerald-700 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {form.company_id ? "Empresa vinculada do CRM" : "Nova empresa (será cadastrada sem vincular)"}
                      </div>
                    )}
                  </div>

                  {/* Nome do negócio */}
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <Label icon={Briefcase}>Nome do negócio *</Label>
                      <button
                        type="button"
                        onClick={generateDealName}
                        disabled={!form.company_name}
                        className="text-[11px] font-medium text-primary hover:text-accent disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" /> Gerar automático
                      </button>
                    </div>
                    <input
                      type="text"
                      value={form.title}
                      onChange={set("title")}
                      required
                      placeholder="Ex.: Cabine de pintura — AutoPeças"
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                  </div>

                  {/* Responsável */}
                  <div>
                    <Label icon={User}>Responsável</Label>
                    <input
                      type="text"
                      value={form.owner}
                      onChange={set("owner")}
                      placeholder="Vendedor responsável"
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                  </div>

                  {/* Valor total */}
                  <div>
                    <Label icon={Briefcase}>Valor total (R$)</Label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.value}
                      onChange={set("value")}
                      placeholder="0,00"
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                  </div>

                  {/* Etapa */}
                  <div>
                    <Label icon={Briefcase}>Etapa do funil</Label>
                    <select
                      value={form.stage}
                      onChange={set("stage")}
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    >
                      {funnelStages.length === 0 && <option value="">Selecione um funil…</option>}
                      {funnelStages.map((s) => (
                        <option key={s.key || s.label} value={s.key || s.label}>{s.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Solução */}
                  <div>
                    <Label icon={Sparkles}>Solução de interesse</Label>
                    <select
                      value={form.solution}
                      onChange={set("solution")}
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    >
                      <option value="">Selecione...</option>
                      {SOLUTIONS.map((s) => (
                        <option key={s.key} value={s.label}>{s.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Data de início */}
                  <div>
                    <Label icon={Calendar}>Data de início</Label>
                    <input
                      type="date"
                      value={form.start_date || ""}
                      onChange={set("start_date")}
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                  </div>

                  {/* Data de conclusão / previsão */}
                  <div>
                    <Label icon={Calendar}>Previsão de fechamento</Label>
                    <input
                      type="date"
                      value={form.expected_close_date || ""}
                      onChange={set("expected_close_date")}
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                  </div>

                  {/* Descrição — linha inteira */}
                  <div className="sm:col-span-2">
                    <Label icon={FileText}>Descrição</Label>
                    <textarea
                      value={form.notes}
                      onChange={set("notes")}
                      rows={3}
                      placeholder="Detalhes do negócio, condições, observações relevantes..."
                      className="w-full px-3 py-2.5 rounded-lg border border-border bg-white text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors resize-none"
                    />
                  </div>
                </div>
              </section>

              {/* Seção: Informações adicionais */}
              <section className="pt-2 border-t border-border">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4 font-body flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Informações adicionais
                </h4>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label icon={Briefcase}>Tipo de Oportunidade</Label>
                    <input
                      type="text"
                      list="opportunity-types-list"
                      value={form.opportunity_type}
                      onChange={set("opportunity_type")}
                      placeholder="Ex.: Nova venda"
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                    <datalist id="opportunity-types-list">
                      {OPPORTUNITY_TYPES.map((t) => <option key={t} value={t} />)}
                    </datalist>
                  </div>

                  <div>
                    <Label icon={Briefcase}>Modalidade de Negócio</Label>
                    <input
                      type="text"
                      list="deal-modalities-list"
                      value={form.deal_modality}
                      onChange={set("deal_modality")}
                      placeholder="Ex.: Projeto turnkey"
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                    <datalist id="deal-modalities-list">
                      {DEAL_MODALITIES.map((m) => <option key={m} value={m} />)}
                    </datalist>
                  </div>

                  <div>
                    <Label icon={Sparkles}>Motivo Ganho</Label>
                    <input
                      type="text"
                      value={form.win_reason}
                      onChange={set("win_reason")}
                      placeholder="Preencher quando negócio for ganho"
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                  </div>

                  <div>
                    <Label icon={Search}>Origem da Oportunidade</Label>
                    <input
                      type="text"
                      list="opportunity-sources-list"
                      value={form.opportunity_source}
                      onChange={set("opportunity_source")}
                      placeholder="Ex.: Website"
                      className="w-full h-11 px-3 rounded-lg border border-border bg-white text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                    <datalist id="opportunity-sources-list">
                      {OPPORTUNITY_SOURCES.map((s) => <option key={s} value={s} />)}
                    </datalist>
                  </div>
                </div>
              </section>
            </div>

            {/* Footer fixo com botões */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-muted/30 shrink-0">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="h-10 px-5 rounded-lg border border-border bg-white text-sm font-semibold text-foreground hover:bg-muted transition-colors font-body"
                >
                  Cancelar
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={saving}
                className="h-10 px-6 rounded-lg bg-[#006341] text-white text-sm font-semibold hover:bg-[#005230] disabled:opacity-60 disabled:cursor-not-allowed transition-colors font-body flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Briefcase className="w-4 h-4" />
                    Salvar negócio
                  </>
                )}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Label({ icon: Icon, children }) {
  return (
    <label className="flex items-center gap-1.5 mb-1.5 text-xs font-semibold text-foreground font-body">
      {Icon && <Icon className="w-3.5 h-3.5 text-muted-foreground" />}
      {children}
    </label>
  );
}