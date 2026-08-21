/**
 * Store de entidades em arquivo JSON, para o backend de desenvolvimento local.
 *
 * Não é banco de dados: é um mapa em memória persistido em disco a cada escrita,
 * suficiente para rodar o app inteiro sem o backend hospedado do Base44.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { newId, matches, sortRows, projectFields, queryRows } from './query.mjs';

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

  static newId() { return newId(); }
  static matches(row, query) { return matches(row, query); }
  static sortRows(rows, sort) { return sortRows(rows, sort); }
  static projectFields(rows, fields) { return projectFields(rows, fields); }

  list(name, { q, sort, limit, skip, fields } = {}) {
    let query;
    if (q) {
      try {
        query = JSON.parse(q);
      } catch {
        throw Object.assign(new Error('parâmetro q não é JSON válido'), { status: 400 });
      }
    }
    return queryRows(this.table(name), { query, sort, limit, skip, fields });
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

  /** bulkUpdate: array de objetos, cada um com `id` mais os campos a alterar. */
  bulkUpdate(name, rows) {
    const out = [];
    for (const r of rows || []) {
      if (!r?.id) continue;
      const u = this.update(name, r.id, r);
      if (u) out.push(u);
    }
    return out;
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
