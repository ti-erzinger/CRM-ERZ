/**
 * Backend local de desenvolvimento — plugin do Vite.
 *
 * Implementa as rotas HTTP que o @base44/sdk chama, servindo os dados de um
 * arquivo JSON local. Permite abrir e alterar o app sem credenciais nem acesso
 * ao backend hospedado do Base44.
 *
 * Rotas cobertas (conferidas contra node_modules/@base44/sdk/dist):
 *   GET    /api/apps/public/prod/public-settings/by-id/:appId
 *   POST   /api/apps/:appId/auth/login
 *   GET    /api/apps/:appId/entities/User/me
 *   GET    /api/apps/:appId/entities/:name          (list e filter, via ?q)
 *   POST   /api/apps/:appId/entities/:name
 *   POST   /api/apps/:appId/entities/:name/bulk
 *   GET    /api/apps/:appId/entities/:name/:id
 *   PUT    /api/apps/:appId/entities/:name/:id
 *   DELETE /api/apps/:appId/entities/:name/:id
 *   DELETE /api/apps/:appId/entities/:name          (deleteMany)
 *   POST   /api/apps/:appId/users/invite-user
 *   POST   /api/apps/:appId/integration-endpoints/Core/:endpoint
 *
 * ATENÇÃO: é para desenvolvimento apenas. Não valida token, não aplica regras
 * de acesso e aceita qualquer login. O plugin só é montado quando
 * LOCAL_BACKEND=1, então nunca entra no build de produção.
 */
import { Store } from './store.mjs';
import { buildSeed, DEV_USER } from './seed.mjs';

const DATA_FILE = 'dev-backend/data/db.json';

const json = (res, status, body) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('error', reject);
    req.on('end', () => resolve(Buffer.concat(chunks)));
  });

export default function localBackend() {
  if (process.env.LOCAL_BACKEND !== '1') {
    return { name: 'erzinger-local-backend (inativo)' };
  }

  const store = new Store(DATA_FILE);
  if (!Object.keys(store.data).length) {
    store.replaceAll(buildSeed());
  }

  return {
    name: 'erzinger-local-backend',
    configureServer(server) {
      // eslint-disable-next-line no-console
      console.log(`[local-backend] ativo — dados em ${DATA_FILE}`);

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost');
        const path = url.pathname;
        if (!path.startsWith('/api/')) return next();

        try {
          // --- public settings (chamado pelo AuthContext antes de tudo) ---
          const pub = path.match(/^\/api\/apps\/public\/prod\/public-settings\/by-id\/([^/]+)$/);
          if (pub && req.method === 'GET') {
            return json(res, 200, { id: pub[1], public_settings: { auth_required: false } });
          }

          // --- login: aceita qualquer credencial ---
          const login = path.match(/^\/api\/apps\/([^/]+)\/auth\/login$/);
          if (login && req.method === 'POST') {
            const raw = (await readBody(req)).toString('utf8') || '{}';
            let email = DEV_USER.email;
            try { email = JSON.parse(raw).email || email; } catch { /* corpo inválido: usa o padrão */ }
            return json(res, 200, {
              access_token: 'local-dev-token',
              user: { ...DEV_USER, email },
            });
          }

          // --- usuário atual ---
          const me = path.match(/^\/api\/apps\/([^/]+)\/entities\/User\/me$/);
          if (me && req.method === 'GET') {
            return json(res, 200, DEV_USER);
          }

          // --- telemetria do plugin do Vite (analyticsTracker) ---
          // Não é do app, é do @base44/vite-plugin. Aceita e descarta, senão
          // cada navegação polui o console com 404.
          if (/\/(analytics|telemetry)\//.test(path)) {
            await readBody(req);
            return json(res, 200, { ok: true });
          }

          // --- convite de usuário ---
          if (/^\/api\/apps\/[^/]+\/users\/invite-user$/.test(path) && req.method === 'POST') {
            await readBody(req);
            return json(res, 200, { ok: true });
          }

          // --- uploads: devolve uma data URL, sem gravar nada ---
          const integ = path.match(/^\/api\/apps\/[^/]+\/integration-endpoints\/Core\/([^/]+)$/);
          if (integ && req.method === 'POST') {
            await readBody(req);
            if (integ[1] === 'UploadFile') {
              // SVG cinza 1x1 como placeholder, suficiente para a UI renderizar
              const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><rect width="240" height="160" fill="#e2e8f0"/><text x="120" y="85" font-family="sans-serif" font-size="13" fill="#64748b" text-anchor="middle">upload local</text></svg>';
              const b64 = Buffer.from(svg, 'utf8').toString('base64');
              return json(res, 200, { file_url: `data:image/svg+xml;base64,${b64}` });
            }
            return json(res, 200, {});
          }

          // --- entidades ---
          const ent = path.match(/^\/api\/apps\/([^/]+)\/entities\/([^/]+)(?:\/(.+))?$/);
          if (ent) {
            const name = ent[2];
            const rest = ent[3];

            if (req.method === 'GET' && !rest) {
              const p = url.searchParams;
              return json(res, 200, store.list(name, {
                q: p.get('q'),
                sort: p.get('sort'),
                limit: p.get('limit'),
                skip: p.get('skip'),
                fields: p.get('fields'),
              }));
            }

            if (req.method === 'PUT' && rest === 'bulk') {
              const rows = JSON.parse((await readBody(req)).toString('utf8') || '[]');
              if (!Array.isArray(rows)) return json(res, 400, { error: 'bulkUpdate espera um array' });
              return json(res, 200, store.bulkUpdate(name, rows));
            }

            if (req.method === 'POST' && rest === 'bulk') {
              const rows = JSON.parse((await readBody(req)).toString('utf8') || '[]');
              if (!Array.isArray(rows)) return json(res, 400, { error: 'bulk espera um array' });
              return json(res, 200, rows.map((r) => store.create(name, r)));
            }

            if (req.method === 'POST' && !rest) {
              const data = JSON.parse((await readBody(req)).toString('utf8') || '{}');
              return json(res, 200, store.create(name, data));
            }

            if (req.method === 'GET' && rest) {
              const row = store.get(name, rest);
              return row ? json(res, 200, row) : json(res, 404, { error: 'não encontrado' });
            }

            if (req.method === 'PUT' && rest) {
              const patch = JSON.parse((await readBody(req)).toString('utf8') || '{}');
              const row = store.update(name, rest, patch);
              return row ? json(res, 200, row) : json(res, 404, { error: 'não encontrado' });
            }

            if (req.method === 'DELETE' && rest) {
              return store.remove(name, rest)
                ? json(res, 200, { deleted: 1 })
                : json(res, 404, { error: 'não encontrado' });
            }

            if (req.method === 'DELETE' && !rest) {
              const query = JSON.parse((await readBody(req)).toString('utf8') || '{}');
              return json(res, 200, { deleted: store.removeMany(name, query) });
            }
          }

          // Qualquer outra rota /api some silenciosamente em vez de virar HTML,
          // que é o que confundiria o axios do SDK.
          return json(res, 404, { error: `rota não implementada no backend local: ${req.method} ${path}` });
        } catch (err) {
          const status = err?.status || 500;
          return json(res, status, { error: err?.message || String(err) });
        }
      });
    },
  };
}
