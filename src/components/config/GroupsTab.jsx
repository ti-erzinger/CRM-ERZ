import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Pencil, Trash2, ShieldCheck } from "lucide-react";
import GroupModal from "./GroupModal";

const MODULE_LABELS = {
  marketing: "Marketing & Site",
  crm: "CRM",
  engenharia: "Engenharia",
  config: "Config",
};

export default function GroupsTab() {
  const { toast } = useToast();
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [g, u] = await Promise.all([
        base44.entities.UserGroup.list().catch(() => []),
        base44.entities.AppUser.list(undefined, 200).catch(() => []),
      ]);
      setGroups(g || []);
      setUsers(u || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(() => {
    const map = {};
    for (const u of users) if (u.group_id) map[u.group_id] = (map[u.group_id] || 0) + 1;
    return map;
  }, [users]);

  const doDelete = async () => {
    try {
      await base44.entities.UserGroup.delete(confirmDelete.id);
      const members = users.filter((u) => u.group_id === confirmDelete.id);
      if (members.length) {
        await base44.entities.AppUser.bulkUpdate(
          members.map((m) => ({ id: m.id, group_id: null, group_name: "" }))
        );
      }
      toast({ title: "Grupo excluído", description: confirmDelete.name });
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro ao excluir", description: err?.message || "Tente novamente." });
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground">Grupos</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Controle de acesso por módulo para cada time.</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Novo grupo
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading &&
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 rounded-2xl border border-border bg-card animate-pulse" />
          ))}
        {!loading &&
          groups.map((g) => (
            <div key={g.id} className="rounded-2xl border border-border bg-card p-5 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${g.color}1a` }}
                  >
                    <ShieldCheck className="w-5 h-5" style={{ color: g.color }} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-foreground truncate">{g.name}</div>
                    <div className="text-xs text-muted-foreground">{counts[g.id] || 0} membros</div>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {(g.permissions || []).length === 0 && (
                  <span className="text-xs text-muted-foreground italic">Sem permissões</span>
                )}
                {(g.permissions || []).map((p) => (
                  <span
                    key={p}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-muted text-muted-foreground"
                  >
                    {MODULE_LABELS[p] || p}
                  </span>
                ))}
              </div>
              <div className="flex gap-2 pt-3 border-t border-border">
                <button
                  onClick={() => {
                    setEditing(g);
                    setModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-primary hover:bg-primary/5"
                >
                  <Pencil className="w-3.5 h-3.5" /> Editar
                </button>
                <button
                  onClick={() => setConfirmDelete(g)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Excluir
                </button>
              </div>
            </div>
          ))}
        {!loading && groups.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3 text-center py-12 text-sm text-muted-foreground rounded-2xl border border-dashed border-border">
            Nenhum grupo cadastrado. Clique em "Novo grupo" para começar.
          </div>
        )}
      </div>

      <GroupModal open={modalOpen} onClose={() => setModalOpen(false)} onReload={load} group={editing} />

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={() => setConfirmDelete(null)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl p-6">
            <h3 className="font-bold text-foreground mb-2">Excluir grupo?</h3>
            <p className="text-sm text-muted-foreground mb-6">
              O grupo <span className="font-semibold text-foreground">{confirmDelete.name}</span> será removido. Membros
              ficarão sem grupo atribuído.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                onClick={doDelete}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-rose-500 hover:bg-rose-600"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}