/**
 * Store de entidades em arquivo JSON, para o backend de desenvolvimento local.
 *
 * Não é banco de dados: é um mapa em memória persistido em disco a cada escrita,
 * suficiente para rodar o app inteiro sem o backend hospedado do Base44.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

export class Store {
  /** @param {string} file caminho do JSON de persistência */
  constructor(file) {
    this.file = resolve(file);
    /** @type {Record<string, any[]>} */
    this.data = {};
    this.load();
  }

  load() {
    if (existsSync(this.file)) {
      try {
        this.data = JSON.parse(readFileSync(this.file, 'utf8'));
        return;
      } catch {
        // arquivo corrompido — recomeça em branco em vez de derrubar o dev server
      }
    }
    this.data = {};
  }

  save() {
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(this.file, JSON.stringify(this.data, null, 2), 'utf8');
  }

  /** Substitui todo o conteúdo (usado pelo seed). */
  replaceAll(data) {
    this.data = data;
    this.save();
  }

  table(name) {
    if (!this.data[name]) this.data[name] = [];
    return this.data[name];
  }

  /** Gera um id no mesmo formato do Base44 (hex de 24 chars). */
  static newId() {
    let s = '';
    const hex = '0123456789abcdef';
    for (let i = 0; i < 24; i++) s += hex[Math.floor(Math.random() * 16)];
    return s;
  }

  /**
   * Aplica filtro no formato aceito pelo SDK (`filter(query)`).
   * Suporta igualdade simples e os operadores $in, $ne, $gt, $gte, $lt, $lte,
   * $exists e $regex, que são os usados pelo app.
   */
  static matches(row, query) {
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
  static sortRows(rows, sort) {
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

  static projectFields(rows, fields) {
    if (!fields) return rows;
    const keys = String(fields).split(',').map((s) => s.trim()).filter(Boolean);
    return rows.map((r) => {
      const o = {};
      for (const k of keys) if (k in r) o[k] = r[k];
      if (!('id' in o)) o.id = r.id; // o app sempre precisa do id
      return o;
    });
  }

  list(name, { q, sort, limit, skip, fields } = {}) {
    let rows = this.table(name);
    if (q) {
      let query;
      try {
        query = JSON.parse(q);
      } catch {
        throw Object.assign(new Error('parâmetro q não é JSON válido'), { status: 400 });
      }
      rows = rows.filter((r) => Store.matches(r, query));
    }
    rows = Store.sortRows(rows, sort);
    const start = Number(skip) || 0;
    const end = limit ? start + Number(limit) : undefined;
    rows = rows.slice(start, end);
    return Store.projectFields(rows, fields);
  }

  get(name, id) {
    return this.table(name).find((r) => r.id === id);
  }

  create(name, data) {
    const now = new Date().toISOString();
    const row = {
      ...data,
      id: data?.id || Store.newId(),
      created_date: now,
      updated_date: now,
      created_by: 'dev@local',
    };
    this.table(name).push(row);
    this.save();
    return row;
  }

  update(name, id, patch) {
    const rows = this.table(name);
    const i = rows.findIndex((r) => r.id === id);
    if (i === -1) return undefined;
    rows[i] = { ...rows[i], ...patch, id, updated_date: new Date().toISOString() };
    this.save();
    return rows[i];
  }

  remove(name, id) {
    const rows = this.table(name);
    const i = rows.findIndex((r) => r.id === id);
    if (i === -1) return false;
    rows.splice(i, 1);
    this.save();
    return true;
  }

  removeMany(name, query) {
    const rows = this.table(name);
    const keep = rows.filter((r) => !Store.matches(r, query));
    const deleted = rows.length - keep.length;
    this.data[name] = keep;
    this.save();
    return deleted;
  }
}
