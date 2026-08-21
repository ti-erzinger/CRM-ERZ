// Permissões de módulos e cores de grupo compartilhadas

export const MODULES = [
  { key: "marketing", label: "Marketing & Site" },
  { key: "crm", label: "CRM Comercial" },
  { key: "engenharia", label: "Engenharia de Aplicação" },
  { key: "config", label: "Configurações" },
];

export const TOTAL_LICENSES = 25;

export const GROUP_COLORS = [
  "#006341",
  "#0ea5e9",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f43f5e",
  "#6366f1",
];

export function hasModule(profile, moduleKey) {
  if (!profile) return false;
  if (profile.is_admin) return true;
  const perms = profile.group_permissions || [];
  return perms.includes(moduleKey);
}

export function avatarColorFromName(name = "") {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return GROUP_COLORS[Math.abs(h) % GROUP_COLORS.length];
}

export function initials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}