import React, { useState } from "react";
import ErzingerMark from "@/components/ErzingerMark";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Globe, Megaphone, Users, Briefcase, KanbanSquare, Building2,
  LayoutDashboard, FolderKanban, Menu, X, ChevronRight, Sparkles, Settings, Inbox, CalendarClock, BarChart3, Archive, ClipboardList
} from "lucide-react";
import useAppProfile from "@/hooks/useAppProfile";

const navGroups = [
  {
    module: "marketing",
    label: "Marketing & Site",
    icon: Megaphone,
    items: [
      { to: "/", label: "Início", icon: Globe, end: true },
      { to: "/solucoes", label: "Soluções", icon: Sparkles },
      { to: "/contato", label: "Fale Conosco", icon: Megaphone },
      { to: "/crm/leads", label: "Leads do Site", icon: Inbox },
    ],
  },
  {
    module: "crm",
    label: "Comercial",
    icon: KanbanSquare,
    items: [
      { to: "/crm", label: "Dashboard", icon: LayoutDashboard, end: true },
      { to: "/crm/atividades", label: "Minhas atividades", icon: CalendarClock },
      { to: "/crm/performance", label: "Performance do time", icon: BarChart3 },
      { to: "/crm/negocios", label: "Funil de Vendas", icon: Briefcase },
      { to: "/crm/contatos", label: "Pessoas", icon: Users },
      { to: "/crm/empresas", label: "Empresas", icon: Building2 },
    ],
  },
  {
    module: "engenharia",
    label: "Engenharia de Aplicação",
    icon: FolderKanban,
    items: [
      { to: "/engenharia", label: "Projetos", icon: FolderKanban, end: true },
      { to: "/engenharia/atividades", label: "Minhas atividades", icon: CalendarClock },
      { to: "/engenharia/performance", label: "Performance do time", icon: BarChart3 },
    ],
  },
  {
    module: "banco",
    label: "Acervo Técnico",
    icon: Archive,
    items: [
      { to: "/banco-de-projetos", label: "Book de Projetos", icon: Archive, end: true },
      { to: "/banco-de-projetos/fichas", label: "Fichas Técnicas", icon: ClipboardList },
    ],
  },
];

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { profile } = useAppProfile();

  const activeModule = (() => {
    if (location.pathname.startsWith("/crm/leads")) return "marketing";
    if (location.pathname.startsWith("/crm")) return "crm";
    if (location.pathname.startsWith("/engenharia")) return "engenharia";
    if (location.pathname.startsWith("/banco")) return "banco";
    return "marketing";
  })();

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border shrink-0">
        <SidebarContent activeModule={activeModule} profile={profile} />
      </aside>

      {/* Sidebar mobile */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex flex-col w-72 bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
            <button className="absolute top-4 right-4 text-sidebar-foreground/70 hover:text-white" onClick={() => setMobileOpen(false)}>
              <X className="w-5 h-5" />
            </button>
            <SidebarContent activeModule={activeModule} onNavigate={() => setMobileOpen(false)} profile={profile} />
          </aside>
        </div>
      )}

      {/* Conteúdo */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar mobile */}
        <header className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-border bg-card">
          <button onClick={() => setMobileOpen(true)} className="p-2 -ml-2">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold tracking-tight text-foreground">Erzinger Flow</span>
          <div className="w-9" />
        </header>
        <main className="flex-1 min-w-0 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ activeModule, onNavigate, profile }) {
  const showAll = !profile || profile.is_admin === true;
  const permitted = showAll ? null : profile.group_permissions || [];
  const groups = navGroups.filter((g) => g.module === "banco" || showAll || permitted.includes(g.module));
  return (
    <>
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2.5">
            <ErzingerMark className="w-9 h-9" />
            <div>
              <div className="font-heading font-bold text-white tracking-tight leading-none text-base">ERZINGER</div>
              <div className="text-[10px] text-sidebar-foreground/60 mt-0.5 tracking-widest uppercase font-body">Flow</div>
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-6 space-y-6">
        {groups.map((group) => {
          const isCrm = group.module === "crm";
          const isEng = group.module === "engenharia";
          const moduleActive = activeModule === group.module;
          return (
            <div key={group.module}>
              <div className="flex items-center gap-2 px-3 mb-2">
                <group.icon className={`w-4 h-4 ${moduleActive ? "text-primary" : "text-sidebar-foreground/50"}`} />
                <span className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/50 font-body">{group.label}</span>
              </div>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                        isActive
                          ? "bg-primary text-white font-semibold shadow-sm"
                          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white"
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      {profile?.is_admin && (
        <div className="px-3 pt-2 border-t border-sidebar-border">
          <NavLink
            to="/configuracoes"
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mt-2 ${
                isActive
                  ? "bg-primary text-white font-semibold shadow-sm"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white"
              }`
            }
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>Configurações</span>
          </NavLink>
        </div>
      )}

      <div className="px-4 py-4 border-t border-sidebar-border">
        <div className="text-[10px] text-sidebar-foreground/50 leading-relaxed font-body">
          Erzinger — Impactar a vida das pessoas com cor, tecnologia e sustentabilidade.
        </div>
      </div>
    </>
  );
}