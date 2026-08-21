/**
 * Substituto do @base44/sdk para o build autocontido (arquivo HTML único).
 *
 * O app real fala HTTP com o backend do Base44. Aqui não há servidor nenhum:
 * este módulo entra no lugar do SDK via alias do Vite e resolve tudo em
 * memória, persistindo em localStorage. Nenhuma requisição de rede é feita.
 *
 * A superfície implementada é exatamente a que o app usa (levantada por grep
 * sobre src/): entities.list/filter/get/create/update/delete/bulkCreate/
 * bulkUpdate/deleteMany, os 13 métodos de auth, integrations.Core.UploadFile e
 * users.inviteUser.
 *
 * A lógica de filtro/ordenação/paginação vem de dev-backend/query.mjs, a mesma
 * usada pelo backend local de desenvolvimento.
 */
import { newId, queryRows } from '../dev-backend/query.mjs';
import { buildSeed, DEV_USER, SEED_VERSION } from '../dev-backend/seed.mjs';

const KEY = 'erzinger_standalone_db';
const VER_KEY = 'erzinger_standalone_seed_version';
// Precisa ser exatamente a chave que src/lib/app-params.js lê: o AuthContext
// só chama auth.me() quando appParams.token existe, e appParams é montado no
// carregamento do módulo a partir dessa chave.
const TOKEN_KEY = 'base44_access_token';

function loadDb() {
  try {
    const raw = localStorage.getItem(KEY);
    const ver = Number(localStorage.getItem(VER_KEY));
    // Seed novo substitui os dados antigos — senão quem já abriu o arquivo
    // continuaria vendo o conjunto anterior para sempre.
    if (raw && ver === SEED_VERSION) return JSON.parse(raw);
  } catch {
    // localStorage indisponível ou conteúdo inválido: recomeça do seed
  }
  const seed = buildSeed();
  saveDb(seed);
  return seed;
}

function saveDb(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    localStorage.setItem(VER_KEY, String(SEED_VERSION));
  } catch {
    // cota cheia ou modo privado: segue só em memória
  }
}

let db = null;
const getDb = () => (db ??= loadDb());
const table = (name) => {
  const d = getDb();
  if (!d[name]) d[name] = [];
  return d[name];
};
const commit = () => saveDb(getDb());

/** Zera os dados e volta ao seed. Exposto em window para uso manual. */
export function resetData() {
  db = buildSeed();
  saveDb(db);
  return db;
}

const clone = (v) => JSON.parse(JSON.stringify(v));

function entityHandler(name) {
  return {
    async list(sort, limit, skip, fields) {
      return clone(queryRows(table(name), { sort, limit, skip, fields }));
    },
    async filter(query, sort, limit, skip, fields) {
      return clone(queryRows(table(name), { query, sort, limit, skip, fields }));
    },
    async get(id) {
      const row = table(name).find((r) => r.id === id);
      if (!row) throw Object.assign(new Error('não encontrado'), { status: 404 });
      return clone(row);
    },
    async create(data) {
      const now = new Date().toISOString();
      const row = { ...data, id: data?.id || newId(), created_date: now, updated_date: now, created_by: DEV_USER.email };
      table(name).push(row);
      commit();
      return clone(row);
    },
    async update(id, patch) {
      const rows = table(name);
      const i = rows.findIndex((r) => r.id === id);
      if (i === -1) throw Object.assign(new Error('não encontrado'), { status: 404 });
      rows[i] = { ...rows[i], ...patch, id, updated_date: new Date().toISOString() };
      commit();
      return clone(rows[i]);
    },
    async delete(id) {
      const rows = table(name);
      const i = rows.findIndex((r) => r.id === id);
      if (i === -1) throw Object.assign(new Error('não encontrado'), { status: 404 });
      rows.splice(i, 1);
      commit();
      return { deleted: 1 };
    },
    async bulkCreate(list) {
      const out = [];
      for (const d of list || []) out.push(await this.create(d));
      return out;
    },
    async bulkUpdate(list) {
      const out = [];
      for (const d of list || []) {
        if (!d?.id) continue;
        try { out.push(await this.update(d.id, d)); } catch { /* id inexistente: ignora */ }
      }
      return out;
    },
    async deleteMany(query) {
      const rows = table(name);
      const keep = rows.filter((r) => !queryRows([r], { query }).length);
      const deleted = rows.length - keep.length;
      getDb()[name] = keep;
      commit();
      return { deleted };
    },
  };
}

const entities = new Proxy({}, {
  get: (cache, name) => {
    if (typeof name !== 'string') return undefined;
    if (!cache[name]) cache[name] = entityHandler(name);
    return cache[name];
  },
});

const auth = {
  // Sempre autenticado: ver standalone/app-params-mock.js para o porquê.
  async me() {
    const email = localStorage.getItem(TOKEN_KEY) || DEV_USER.email;
    const stored = table('AppUser').find((u) => u.email === email);
    return clone({ ...DEV_USER, ...(stored || {}) });
  },
  isAuthenticated() { return true; },
  setToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  },
  async loginViaEmailPassword(email) {
    // Sem reload: em file:// isso apagaria a página. Só troca a rota.
    const e = email || DEV_USER.email;
    localStorage.setItem(TOKEN_KEY, e);
    window.location.hash = '#/crm';
    return { access_token: e, user: { ...DEV_USER, email: e } };
  },
  async register(email) { return this.loginViaEmailPassword(email); },
  loginWithProvider() { window.location.hash = '#/crm'; },
  logout() { window.location.hash = '#/'; },
  redirectToLogin() { window.location.hash = '#/login'; },
  async updateMe(patch) {
    const rows = table('AppUser');
    const email = localStorage.getItem(TOKEN_KEY) || DEV_USER.email;
    const i = rows.findIndex((u) => u.email === email);
    if (i !== -1) { rows[i] = { ...rows[i], ...patch }; commit(); return clone(rows[i]); }
    return clone({ ...DEV_USER, ...patch });
  },
  async resetPasswordRequest() { return { ok: true }; },
  async resetPassword() { return { ok: true }; },
  async resendOtp() { return { ok: true }; },
  async verifyOtp() { return { ok: true }; },
};

const PLACEHOLDER_IMG = (() => {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160">' +
    '<rect width="240" height="160" fill="#e2e8f0"/>' +
    '<text x="120" y="85" font-family="sans-serif" font-size="13" fill="#64748b" text-anchor="middle">arquivo local</text></svg>';
  return 'data:image/svg+xml;base64,' + btoa(svg);
})();

const integrations = {
  Core: {
    async UploadFile() {
      // Nada é gravado: devolve um placeholder para a UI ter o que renderizar.
      return { file_url: PLACEHOLDER_IMG };
    },
  },
};

const users = {
  async inviteUser() { return { ok: true }; },
};

export function createClient() {
  return { entities, auth, integrations, users, asServiceRole: { entities } };
}

// Facilita inspecionar ou zerar os dados pelo console do navegador.
if (typeof window !== 'undefined') {
  window.erzingerDemo = { resetData, getDb, exportDb: () => clone(getDb()) };
}

export default { createClient };
