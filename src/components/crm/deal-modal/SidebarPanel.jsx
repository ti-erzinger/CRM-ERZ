import React, { useState } from "react";
import {
  Mail, Phone, MessageCircle, FileText, Copy, Calendar,
  User, Briefcase, Sparkles, CheckCircle2, Loader2, FolderKanban,
  Info,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/constants";
import { useToast } from "@/components/ui/use-toast";
import ProductsSection from "./ProductsSection";

export default function SidebarPanel({ deal, onConvert, creatingProj, onUpdated }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    if (!deal.code) return;
    navigator.clipboard?.writeText(deal.code);
    setCopied(true);
    toast({ title: "Código copiado" });
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-3">
      {/* 1. Valor do negócio + Produtos */}
      <Section>
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-muted-foreground">Valor do negócio</span>
        </div>
        <div className="text-2xl font-black text-foreground">
          {deal.value != null ? formatCurrency(deal.value) : "—"}
        </div>
        <div className="mt-3 pt-3 border-t border-border">
          <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
            Produtos e serviços
          </div>
          <ProductsSection deal={deal} onUpdated={onUpdated} />
        </div>
      </Section>

      {/* 2. Dados do negócio */}
      <Section title="Dados do negócio">
        <Row icon={User} label="Responsável" value={deal.owner || "—"} />
        <Row icon={Calendar} label="Data de início" value={formatDate(deal.start_date)} />
        <Row icon={Calendar} label="Data de conclusão" value={formatDate(deal.expected_close_date)} />
        <Row icon={Briefcase} label="Tipo de Oportunidade" value={deal.opportunity_type || "—"} />
        <Row icon={Briefcase} label="Modalidade de Negócio" value={deal.deal_modality || "—"} />
        <Row icon={Sparkles} label="Origem da Oportunidade" value={deal.opportunity_source || "—"} />
        {deal.stage === "perdido" && (
          <>
            <Row icon={Sparkles} label="Motivo da Perda" value={deal.loss_reason || "—"} />
            <Row icon={Calendar} label="Data da Perda" value={formatDate(deal.loss_date)} />
          </>
        )}
        {deal.stage === "venda" && (
          <>
            <Row icon={Sparkles} label="Motivo do Ganho" value={deal.win_reason || "—"} />
            <Row icon={Calendar} label="Data do Ganho" value={formatDate(deal.win_date)} />
          </>
        )}
      </Section>

      {/* 3. Dados do contato */}
      {deal.contact_name && (
        <Section title="Dados do contato">
          <Row icon={User} label="Nome" value={deal.contact_name} />
          <Row icon={Mail} label="E-mail" value={deal.contact_email || "—"} />
        </Section>
      )}

      {/* 4. Ações rápidas */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 px-1">
          Ações
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { icon: Mail, label: "Enviar e-mail" },
            { icon: Phone, label: "Fazer ligação" },
            { icon: FileText, label: "Gerar proposta" },
            { icon: MessageCircle, label: "Enviar WhatsApp" },
          ].map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.label}
                onClick={() => toast({ title: "Em breve", description: a.label })}
                className="flex items-center justify-center gap-1.5 h-8 px-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-accent transition-colors"
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{a.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Engenharia de Aplicação */}
      <Section title="Engenharia de Aplicação">
        {deal.project_id ? (
          <a
            href={`/engenharia/projeto/${deal.project_id}`}
            className="flex items-center justify-center gap-2 w-full h-8 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Projeto vinculado
          </a>
        ) : (
          <button
            onClick={onConvert}
            disabled={creatingProj}
            className="flex items-center justify-center gap-2 w-full h-8 rounded-lg bg-foreground text-white text-xs font-semibold hover:bg-primary transition-colors disabled:opacity-60"
          >
            {creatingProj ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Criando...
              </>
            ) : (
              <>
                <FolderKanban className="w-3.5 h-3.5" /> Criar projeto
              </>
            )}
          </button>
        )}
      </Section>

      {/* 6. Código do negócio */}
      <Section>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
          <span>Código do negócio</span>
          <Info className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
        <div className="flex items-center gap-2">
          <code className="flex-1 px-3 py-2 rounded-lg bg-muted/60 text-sm font-mono text-foreground truncate">
            {deal.code || "—"}
          </code>
          <button
            onClick={copyCode}
            className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Copiar código"
          >
            {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="p-3 rounded-xl border border-border bg-muted/20">
      {title && (
        <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5 py-1.5">
      <Icon className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-sm font-medium text-foreground truncate">{value}</div>
      </div>
    </div>
  );
}