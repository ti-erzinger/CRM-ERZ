import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { Crown, ShieldCheck, ShieldOff } from "lucide-react";
import { avatarColorFromName, initials } from "@/lib/permissions";

export default function AdminsTab() {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const u = await base44.entities.AppUser.list(undefined, 200);
      setUsers(u || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (u) => {
    setBusy(u.id);
    try {
      const next = !u.is_admin;
      await base44.entities.AppUser.update(u.id, { is_admin: next });
      toast({
        title: next ? "Administrador promovido" : "Administrador revogado",
        description: u.display_name || u.email,
      });
      load();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro", description: err?.message || "Tente novamente." });
    } finally {
      setBusy(null);
    }
  };

  const admins = users.filter((u) => u.is_admin);
  const nonAdmins = users.filter((u) => !u.is_admin && u.is_active !== false);

  return (
    <div>
      <div className="mb-5">
        <h2 className="font-heading text-xl font-bold text-foreground">Administradores da conta</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Promova ou revogue privilégios de administrador para membros.</p>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden mb-5">
        <div className="px-5 py-3 bg-primary/5 border-b border-border flex items-center gap-2">
          <Crown className="w-4 h-4 text-primary" />
          <span className="font-semibold text-foreground text-sm">Administradores atuais ({admins.length})</span>
        </div>
        <div className="divide-y divide-border">
          {loading && <div className="px-5 py-8 text-center text-sm text-muted-foreground">Carregando...</div>}
          {!loading && admins.length === 0 && (
            <div className="px-5 py-8 text-center text-sm text-muted-foreground">Nenhum administrador cadastrado.</div>
          )}
          {!loading &&
            admins.map((u) => (
              <div key={u.id} className="flex items-center gap-3 px-5 py-3">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: avatarColorFromName(u.display_name || u.email) }}
                >
                  {initials(u.display_name || u.email)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-foreground truncate">{u.display_name || u.email.split("@")[0]}</div>
                  <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                </div>
                <button
                  onClick={() => toggle(u)}
                  disabled={busy === u.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 transition"
                >
                  <ShieldOff className="w-3.5 h-3.5" />
                  Revogar
                </button>
              </div>
            ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="px-5 py-3 bg-muted/40 border-b border-border">
          <span className="font-semibold text-foreground text-sm">Membros ({nonAdmins.length})</span>
        </div>
        <div className="divide-y divide-border">
          {nonAdmins.map((u) => (
            <div key={u.id} className="flex items-center gap-3 px-5 py-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ backgroundColor: avatarColorFromName(u.display_name || u.email) }}
              >
                {initials(u.display_name || u.email)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-foreground truncate">{u.display_name || u.email.split("@")[0]}</div>
                <div className="text-xs text-muted-foreground truncate">{u.email}</div>
              </div>
              <button
                onClick={() => toggle(u)}
                disabled={busy === u.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-primary hover:bg-primary/5 transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Promover
              </button>
            </div>
          ))}
          {!loading && nonAdmins.length === 0 && (
            <div className="px-5 py-8 text-center text-sm text-muted-foreground">Todos os membros já são administradores.</div>
          )}
        </div>
      </div>
    </div>
  );
}