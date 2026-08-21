import React, { useEffect, useState } from "react";
import useAppProfile from "@/hooks/useAppProfile";
import { hasModule } from "@/lib/permissions";
import UsersTab from "@/components/config/UsersTab";
import GroupsTab from "@/components/config/GroupsTab";
import AdminsTab from "@/components/config/AdminsTab";
import MyDataTab from "@/components/config/MyDataTab";
import AccountDataTab from "@/components/config/AccountDataTab";
import FunnelsTab from "@/components/config/FunnelsTab";
import LookupListTab from "@/components/config/LookupListTab";
import ProductsServicesTab from "@/components/config/ProductsServicesTab";
import ProposalTemplatesTab from "@/components/config/ProposalTemplatesTab";
import ComingSoonTab from "@/components/config/ComingSoonTab";
import { Spinner } from "@/components/shared";
import {
  Users, Crown, UserCog, Building2, Settings as SettingsIcon, ShieldCheck,
  Filter, Ban, Group, Tag, FormInput, Mail, MessageCircle, Bell, FileText,
} from "lucide-react";

const ACCOUNT_TABS = [
  { key: "users", label: "Usuários", icon: Users },
  { key: "groups", label: "Grupos", icon: ShieldCheck },
  { key: "admins", label: "Administradores da conta", icon: Crown },
  { key: "mydata", label: "Meus dados", icon: UserCog },
  { key: "account", label: "Dados da conta", icon: Building2 },
];

const CRM_TABS = [
  { key: "funis", label: "Funis e etapas", icon: Filter },
  { key: "loss_reasons", label: "Motivos de perda", icon: Ban },
  { key: "client_origins", label: "Origens de clientes", icon: Filter },
  { key: "client_categories", label: "Categorias de clientes", icon: Group, color: true },
  { key: "sectors", label: "Setores", icon: Building2 },
  { key: "products_services", label: "Produtos e serviços", icon: Tag },
  { key: "proposal_templates", label: "Modelos de proposta", icon: FileText },
  { key: "forms", label: "Personalização de formulários", icon: FormInput, soon: true },
  { key: "email", label: "Email", icon: Mail, soon: true },
  { key: "whatsapp", label: "WhatsApp Sync", icon: MessageCircle, badge: "Novidade", soon: true },
  { key: "notifications", label: "Notificações", icon: Bell, soon: true },
];

export default function Settings() {
  const { profile, loading } = useAppProfile();
  const isAdmin = hasModule(profile, "config") || profile?.is_admin === true;
  const allTabs = isAdmin ? [...ACCOUNT_TABS, ...CRM_TABS] : [{ key: "mydata", label: "Meus dados", icon: UserCog }];

  const [tab, setTab] = useState("users");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!loading && profile) setTab((cur) => (allTabs.some((t) => t.key === cur) ? cur : allTabs[0].key));
  }, [loading, profile]);

  if (loading) return <Spinner label="Carregando configurações..." />;

  const active = allTabs.find((t) => t.key === tab) || allTabs[0];
  const reload = () => setReloadTick((n) => n + 1);

  const renderTab = (t) => {
    switch (t.key) {
      case "users": return <UsersTab />;
      case "groups": return <GroupsTab />;
      case "admins": return <AdminsTab />;
      case "mydata": return <MyDataTab />;
      case "account": return <AccountDataTab isAdmin={isAdmin} />;
      case "funis": return <FunnelsTab />;
      case "loss_reasons": return (
        <LookupListTab lookupType="loss_reason" title="Motivos de perda" description="Liste os motivos usados ao marcar negócios como perdidos." icon={Ban} placeholder="Adicionar motivo" />
      );
      case "client_origins": return (
        <LookupListTab lookupType="client_origin" title="Origens de clientes" description="Capte a origem das empresas e leads no CRM." icon={Filter} placeholder="Adicionar origem" />
      );
      case "client_categories": return (
        <LookupListTab lookupType="client_category" title="Categorias de clientes" description="Classifique as empresas por categoria comercial." icon={Group} placeholder="Adicionar categoria" showColor />
      );
      case "sectors": return (
        <LookupListTab lookupType="sector" title="Setores" description="Segmentos de mercado das empresas cadastradas." icon={Building2} placeholder="Adicionar setor" />
      );
      case "products_services": return <ProductsServicesTab />;
      case "proposal_templates": return <ProposalTemplatesTab />;
      case "forms": return <ComingSoonTab title="Personalização de formulários" description="Customize os formulários de captação do site." icon={FormInput} />;
      case "email": return <ComingSoonTab title="Email" description="Configuração de remetente e templates." icon={Mail} />;
      case "whatsapp": return <ComingSoonTab title="WhatsApp Sync" description="Sincronização de conversas com WhatsApp." icon={MessageCircle} badge="Novidade" />;
      case "notifications": return <ComingSoonTab title="Notificações" description="Alertas e preferências de comunicação." icon={Bell} />;
      default: return null;
    }
  };

  const renderNavBtn = (t, section) => {
    const isActive = active.key === t.key;
    return (
      <button
        key={t.key}
        onClick={() => setTab(t.key)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${
          isActive
            ? section === "crm"
              ? "bg-indigo-50 text-indigo-700 font-semibold"
              : "bg-primary text-white font-semibold shadow-sm"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <t.icon className={`w-4 h-4 shrink-0 ${isActive && section === "crm" ? "text-indigo-600" : ""}`} />
        <span className="flex-1">{t.label}</span>
        {t.badge && (
          <span className="px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[9px] font-bold uppercase tracking-wider">
            {t.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row lg:min-h-screen bg-background">
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-card/40">
        <div className="px-5 pt-6 pb-4 hidden lg:block">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <SettingsIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="font-heading font-bold text-foreground tracking-tight leading-none text-base">Configurações</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Gestão da conta Erzinger</div>
            </div>
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden lg:flex flex-col px-3 pb-6 gap-4">
          {isAdmin && (
            <div className="space-y-0.5">
              <div className="px-3 pt-2 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">Conta e acessos</div>
              {ACCOUNT_TABS.map((t) => renderNavBtn(t, "account"))}
            </div>
          )}
          {isAdmin && (
            <div className="space-y-0.5">
              <div className="px-3 pt-2 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-indigo-600/70">Gestão do CRM</div>
              {CRM_TABS.map((t) => renderNavBtn(t, "crm"))}
            </div>
          )}
          {!isAdmin && renderNavBtn(allTabs[0], "account")}
        </nav>

        {/* Mobile nav */}
        <nav className="lg:hidden flex gap-2 overflow-x-auto px-3 py-3">
          {allTabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm shrink-0 whitespace-nowrap ${
                active.key === t.key ? "bg-primary text-white font-semibold" : "bg-muted text-muted-foreground"
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </nav>
      </aside>

      <section className="flex-1 min-w-0 p-5 lg:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-2.5 mb-6 lg:hidden">
            <SettingsIcon className="w-5 h-5 text-primary" />
            <h1 className="font-heading font-bold text-xl text-foreground">Configurações</h1>
          </div>
          <div key={reloadTick}>{renderTab(active)}</div>
        </div>
      </section>
    </div>
  );
}