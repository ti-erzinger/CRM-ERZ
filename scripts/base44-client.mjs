import { createClient } from '@base44/sdk';

/**
 * Cria um cliente Base44 para uso em scripts Node (fora do browser).
 *
 * O cliente do app (src/api/base44Client.js) usa `serverUrl: ''` porque no
 * browser o plugin do Vite faz proxy de `/api`. Fora do browser não há proxy,
 * então `serverUrl` precisa apontar para o host real.
 *
 * @param {'source'|'target'} which  qual conjunto de variáveis usar
 */
export function makeClient(which) {
  const suffix = which === 'target' ? '_TARGET' : '';
  const appId = process.env[`BASE44_APP_ID${suffix}`];
  const token = process.env[`BASE44_TOKEN${suffix}`];
  const serverUrl = process.env[`BASE44_SERVER_URL${suffix}`] || 'https://app.base44.com';

  const missing = [];
  if (!appId) missing.push(`BASE44_APP_ID${suffix}`);
  if (!token) missing.push(`BASE44_TOKEN${suffix}`);
  if (missing.length) {
    throw new Error(
      `Variáveis de ambiente ausentes: ${missing.join(', ')}\n` +
        `Defina-as antes de rodar. Ex.:\n` +
        `  export BASE44_APP_ID${suffix}=seu_app_id\n` +
        `  export BASE44_TOKEN${suffix}=seu_token`
    );
  }

  return createClient({ appId, token, serverUrl, requiresAuth: true });
}

/** Lista TODOS os registros de uma entidade, paginando até esgotar. */
export async function listAll(handler, { pageSize = 100, onPage } = {}) {
  const out = [];
  let skip = 0;
  for (;;) {
    // Assinatura do SDK: list(sort, limit, skip, fields)
    const page = await handler.list('created_date', pageSize, skip);
    if (!Array.isArray(page)) {
      throw new Error(`Resposta inesperada de list(): ${JSON.stringify(page).slice(0, 200)}`);
    }
    out.push(...page);
    onPage?.(out.length, page.length);
    if (page.length < pageSize) break;
    skip += pageSize;
    if (skip > 500_000) throw new Error('Paginação passou de 500k registros — abortando por segurança.');
  }
  return out;
}

/** Executa `fn` com retry e backoff exponencial em erros transitórios. */
export async function withRetry(fn, { tries = 4, label = 'operação' } = {}) {
  let lastErr;
  for (let i = 1; i <= tries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = err?.status ?? err?.response?.status;
      // 4xx (exceto 429) são erros de dados — retry não ajuda
      if (status && status >= 400 && status < 500 && status !== 429) throw err;
      if (i === tries) break;
      const wait = 2 ** i * 500;
      process.stderr.write(`  ! ${label} falhou (tentativa ${i}/${tries}), retry em ${wait}ms\n`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw lastErr;
}
