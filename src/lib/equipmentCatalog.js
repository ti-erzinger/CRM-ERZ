// Catálogo de Fichas Técnicas (EquipmentSheet/EquipmentEntry) com cache em memória
// compartilhado entre componentes e pela lógica de prontidão (projectReadiness).
import { base44 } from "@/api/base44Client";

let state = { sheets: null, entries: null };
let promise = null;
const listeners = new Set();
const notify = () => listeners.forEach((l) => l(state));

/** Carrega (uma vez) as fichas técnicas para a memória. Force=true ignora o cache. */
export const loadCatalog = async (force = false) => {
  if (!force && state.sheets) return state;
  if (!promise) {
    promise = Promise.all([
      base44.entities.EquipmentSheet.list().catch(() => []),
      base44.entities.EquipmentEntry.list().catch(() => []),
    ]).then(([sheets, entries]) => {
      state = { sheets, entries };
      promise = null;
      notify();
      return state;
    });
  }
  return promise;
};

export const getCatalog = () => state;
export const catalogReady = () => !!state.sheets;

export const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const parseArr = (raw) => {
  try { return JSON.parse(raw || "[]"); } catch { return []; }
};

/** Lista ordenada de nomes de equipamentos (Fichas Técnicas). */
export const catalogTypes = () =>
  (state.sheets || [])
    .slice()
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    .map((s) => s.name);

/** Modelos/configurações cadastrados para o equipamento. */
export const catalogModelsFor = (type) => {
  const s = (state.sheets || []).find((x) => x.name === type);
  return s ? parseArr(s.models) : [];
};

/** Entradas (componentes/perguntas) cadastradas para o equipamento. */
export const catalogComponentsFor = (type) =>
  (state.entries || [])
    .filter((e) => e.equipment_type === type)
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    .map((e) => ({
      component: e.component,
      question: e.question,
      resp: e.resp,
      default_answer: e.default_answer,
      is_default: e.is_default,
    }));

/** Especificações pré-preenchidas (respostas padrão) para um novo equipamento. */
export const catalogDefaultSpecsFor = (type) => {
  const specs = {};
  (state.entries || [])
    .filter((e) => e.equipment_type === type && e.is_default && e.default_answer)
    .forEach((e) => { specs[e.component] = e.default_answer; });
  return specs;
};