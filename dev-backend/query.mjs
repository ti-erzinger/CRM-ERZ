/**
 * Lógica pura de consulta às entidades — sem I/O, sem dependência de Node.
 *
 * Fonte única compartilhada pelo backend local de desenvolvimento
 * (dev-backend/store.mjs, que roda em Node) e pelo build autocontido
 * (standalone/sdk-mock.js, que roda no navegador), para os dois se comportarem
 * igual em filtro, ordenação e paginação.
 */

/** Gera um id no mesmo formato do Base44 (hex de 24 chars). */
export function newId() {
  let s = '';
  const hex = '0123456789abcdef';
  for (let i = 0; i < 24; i++) s += hex[Math.floor(Math.random() * 16)];
  return s;
}

/**
 * Aplica um filtro no formato aceito por `filter(query)` do SDK.
 * Suporta igualdade simples e os operadores usados pelo app.
 */
export function matches(row, query) {
  for (const [key, cond] of Object.entries(query || {})) {
    const val = row[key];
    if (cond !== null && typeof cond === 'object' && !Array.isArray(cond)) {
      for (const [op, arg] of Object.entries(cond)) {
        switch (op) {
          case '$in': if (!Array.isArray(arg) || !arg.includes(val)) return false; break;
          case '$nin': if (Array.isArray(arg) && arg.includes(val)) return false; break;
          case '$ne': if (val === arg) return false; break;
          case '$gt': if (!(val > arg)) return false; break;
          case '$gte': if (!(val >= arg)) return false; break;
          case '$lt': if (!(val < arg)) return false; break;
          case '$lte': if (!(val <= arg)) return false; break;
          case '$exists': if ((val !== undefined && val !== null) !== !!arg) return false; break;
          case '$regex': if (!new RegExp(arg, cond.$options || '').test(String(val ?? ''))) return false; break;
          case '$options': break; // tratado junto com $regex
          default: return false; // operador não suportado: não casa, em vez de casar errado
        }
      }
    } else if (val !== cond) {
      return false;
    }
  }
  return true;
}

/** Ordena por campo, aceitando o prefixo `-` para descendente. */
export function sortRows(rows, sort) {
  if (!sort) return rows;
  const desc = sort.startsWith('-');
  const key = desc ? sort.slice(1) : sort.replace(/^\+/, '');
  return [...rows].sort((a, b) => {
    const av = a[key], bv = b[key];
    if (av === bv) return 0;
    if (av === undefined || av === null) return 1;
    if (bv === undefined || bv === null) return -1;
    const r = av < bv ? -1 : 1;
    return desc ? -r : r;
  });
}

/** Projeta apenas os campos pedidos, sempre mantendo `id`. */
export function projectFields(rows, fields) {
  if (!fields) return rows;
  const keys = String(fields).split(',').map((s) => s.trim()).filter(Boolean);
  return rows.map((r) => {
    const o = {};
    for (const k of keys) if (k in r) o[k] = r[k];
    if (!('id' in o)) o.id = r.id;
    return o;
  });
}

/** Aplica filtro + ordenação + paginação + projeção sobre um array. */
export function queryRows(rows, { query, sort, limit, skip, fields } = {}) {
  let out = query ? rows.filter((r) => matches(r, query)) : rows;
  out = sortRows(out, sort);
  const start = Number(skip) || 0;
  out = out.slice(start, limit ? start + Number(limit) : undefined);
  return projectFields(out, fields);
}
