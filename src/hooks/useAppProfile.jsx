import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

// Resolve o perfil AppUser do usuário logado + o grupo de acesso associado.
// Cria um perfil padrão automaticamente no primeiro acesso.
export function useAppProfile() {
  const { user, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setLoading(false);
      return;
    }
    let mounted = true;
    (async () => {
      try {
        const list = await base44.entities.AppUser.filter({ user_id: user.id }).catch(() => []);
        let p = list && list[0];
        if (!p) {
          p = await base44.entities.AppUser.create({
            user_id: user.id,
            email: user.email,
            display_name: user.full_name || (user.email ? user.email.split("@")[0] : ""),
            is_admin: user.role === "admin",
            is_active: true,
            role: user.role || "user",
          }).catch(() => null);
        }
        if (!p) {
          if (mounted) {
            setProfile({
              is_admin: user.role === "admin",
              group_permissions: user.role === "admin" ? ["marketing", "crm", "engenharia", "config"] : [],
            });
            setLoading(false);
          }
          return;
        }
        let group = null;
        if (p.group_id) {
          group = await base44.entities.UserGroup.get(p.group_id).catch(() => null);
        }
        if (!mounted) return;
        setProfile({
          ...p,
          group,
          group_permissions: group ? group.permissions || [] : [],
          is_admin: p.is_admin === true || user.role === "admin",
        });
      } catch (e) {
        console.error("useAppProfile error", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [isAuthenticated, user?.id]);

  return { profile, loading };
}

export default useAppProfile;