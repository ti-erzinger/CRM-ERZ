import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Search, Pencil } from "lucide-react";
import InviteUserModal from "./InviteUserModal";
import UserEditModal from "./UserEditModal";
import { avatarColorFromName, initials } from "@/lib/permissions";

export default function UsersTab() {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showActive, setShowActive] = useState(true);
  const [q, setQ] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [u, g] = await Promise.all([
        base44.entities.AppUser.list(undefined, 200).catch(() => []),
        base44.entities.UserGroup.list().catch(() => []),
      ]);
      setUsers(u || []);
      setGroups(g || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return users
      .filter((u) => u.is_active === showActive)
      .filter((u) =>
        !query ||
          (u.display_name || "").toLowerCase().includes(query) ||
          (u.email || "").toLowerCase().includes(query)
      );
  }, [users, showActive, q]);

  const groupBadge = (gId) => {
    const grp = groups.find((g) => g.id === gId);
    if (!grp) return <span className="text-xs text-muted-foreground">—</span>;
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
        style={{ backgroundColor: `${grp.color}1a`, color: grp.color }}
      >
        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: grp.color }} />
        {grp.name}
      </span>
    );
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground">Usuários</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Gerencie membros, convites e acessos da plataforma.</p>
        </div>
        <button
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Convidar
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nome ou e-mail"
            className="w-full pl-9 pr-3 h-10 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div className="inline-flex rounded-lg border border-border bg-card p-1">
          <button
            onClick={() => setShowActive(true)}
            className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition ${
              showActive ? "bg-primary text-white" : "text-muted-foreground"
            }`}
          >
            Ativos
          </button>
          <button
            onClick={() => setShowActive(false)}
            className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition ${
              !showActive ? "bg-rose-500 text-white" : "text-muted-foreground"
            }`}
          >
            Inativos
          </button>
        </div>
      </div>

      {/* Tabela */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-muted/50 border-b border-border">
              <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Nome</th>
              <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3 hidden sm:table-cell">E-mail</th>
              <th className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Grupo</th>
              <th className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground px-5 py-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-sm text-muted-foreground">Carregando...</td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-sm text-muted-foreground">
                  {users.length === 0 ? "Nenhum usuário convidado ainda. Clique em \"Convidar\"." : "Nenhum resultado para o filtro atual."}
                </td>
              </tr>
            )}
            {!loading &&
              filtered.map((u) => (
                <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: avatarColorFromName(u.display_name || u.email) }}
                      >
                        {initials(u.display_name || u.email)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-foreground truncate">{u.display_name || u.email.split("@")[0]}</div>
                        <div className="text-xs text-muted-foreground sm:hidden truncate">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 hidden sm:table-cell">
                    <span className="text-sm text-muted-foreground">{u.email}</span>
                  </td>
                  <td className="px-5 py-3.5">{groupBadge(u.group_id)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => setEditUser(u)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-primary hover:bg-primary/5 transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <InviteUserModal open={inviteOpen} onClose={() => setInviteOpen(false)} onReload={load} groups={groups} />
      <UserEditModal open={!!editUser} onClose={() => setEditUser(null)} onReload={load} user={editUser} groups={groups} />
    </div>
  );
}