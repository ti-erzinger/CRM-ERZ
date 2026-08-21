#!/usr/bin/env node
/**
 * Importa os registros exportados por base44-data-export.mjs para um app Base44,
 * respeitando a ordem de dependência e reescrevendo os ids.
 *
 * O destino gera ids novos, então todo campo `*_id` do dump aponta para um id
 * que não existe mais. O script mantém um mapa id_antigo -> id_novo e reescreve
 * as referências antes de criar cada registro.
 *
 * O ciclo Deal <-> EngProject é quebrado em duas fases: Deal é criado sem
 * `project_id` e recebe um update depois que EngProject existe.
 *
 * Uso:
 *   export BASE44_APP_ID_TARGET=app_destino
 *   export BASE44_TOKEN_TARGET=token_destino
 *   node scripts/base44-data-import.mjs --in ./data-dump --dry-run
 *   node scripts/base44-data-import.mjs --in ./data-dump
 *
 * Flags:
 *   --in <dir>      diretório do dump (padrão: ./data-dump)
 *   --dry-run       não escreve nada; valida ordem, referências e conta registros
 *   --only <A,B>    importa apenas estas entidades (respeitando a ordem global)
 *   --map <file>    onde salvar o mapa de ids (padrão: <in>/_id-map.json)
 *   --continue      não aborta no primeiro erro de registro; acumula e segue
 */
import { readFile, writeFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { makeClient, withRetry } from './base44-client.mjs';
import { IMPORT_ORDER, REFERENCES, DEFERRED_FIELDS, STRIPPED_FIELDS } from './entity-graph.mjs';

function parseArgs(argv) {
  const args = { in: './data-dump', dryRun: false, only: null, map: null, cont: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--in') args.in = argv[++i];
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--continue') args.cont = true;
    else if (a === '--only') args.only = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--map') args.map = argv[++i];
    else if (a === '--help' || a === '-h') args.help = true;
    else throw new Error(`Flag desconhecida: ${a}`);
  }
  return args;
}

const exists = (p) => access(p).then(() => true, () => false);

/** Remove campos gerados pela plataforma. Exportado para teste. */
export function stripGenerated(row) {
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (!STRIPPED_FIELDS.includes(k)) out[k] = v;
  }
  return out;
}

/**
 * Reescreve campos de referência usando o mapa de ids.
 * Retorna { data, unresolved } — unresolved lista referências que não puderam
 * ser resolvidas (id ausente do dump ou entidade não importada).
 */
export function remapRefs(entity, row, idMap) {
  const refs = REFERENCES[entity] || {};
  const deferred = DEFERRED_FIELDS[entity] || [];
  const data = { ...row };
  const unresolved = [];

  for (const [field, targetEntity] of Object.entries(refs)) {
    if (deferred.includes(field)) {
      delete data[field];
      continue;
    }
    const oldId = row[field];
    if (oldId == null || oldId === '') continue;
    const newId = idMap[targetEntity]?.[oldId];
    if (newId) {
      data[field] = newId;
    } else {
      unresolved.push({ field, targetEntity, oldId });
      // Referência órfã: melhor gravar nulo do que um id inválido
      data[field] = null;
    }
  }
  return { data, unresolved };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      'Uso: node scripts/base44-data-import.mjs [--in <dir>] [--dry-run] [--only <A,B>] [--continue]\n' +
        'Requer BASE44_APP_ID_TARGET e BASE44_TOKEN_TARGET no ambiente (exceto em --dry-run).'
    );
    return;
  }

  const inDir = resolve(args.in);
  const order = args.only ? IMPORT_ORDER.filter((e) => args.only.includes(e)) : IMPORT_ORDER;
  if (args.only) {
    const unknown = args.only.filter((e) => !IMPORT_ORDER.includes(e));
    if (unknown.length) throw new Error(`Entidades desconhecidas ou read-only: ${unknown.join(', ')}`);
  }

  // Em dry-run não precisamos de credenciais
  const base44 = args.dryRun ? null : makeClient('target');

  console.log(args.dryRun ? 'DRY-RUN — nada será escrito\n' : 'IMPORTANDO (escrita real)\n');

  /** @type {Record<string, Record<string, string>>} */
  const idMap = {};
  const created = {};
  const skipped = {};
  const orphans = [];
  const errors = [];

  for (const entity of order) {
    const file = resolve(inDir, `${entity}.json`);
    if (!(await exists(file))) {
      skipped[entity] = 'arquivo ausente no dump';
      console.log(`  ${entity.padEnd(24)} SKIP (sem arquivo)`);
      continue;
    }
    const rows = JSON.parse(await readFile(file, 'utf8'));
    if (!Array.isArray(rows)) throw new Error(`${entity}.json não é um array`);
    if (rows.length === 0) {
      created[entity] = 0;
      console.log(`  ${entity.padEnd(24)}      0 (vazio)`);
      continue;
    }

    idMap[entity] = {};
    let ok = 0;

    for (const row of rows) {
      const { data, unresolved } = remapRefs(entity, stripGenerated(row), idMap);
      for (const u of unresolved) orphans.push({ entity, oldRecordId: row.id, ...u });

      if (args.dryRun) {
        // Simula um id novo para que os níveis seguintes possam resolver
        idMap[entity][row.id] = `dry_${entity}_${ok}`;
        ok++;
        continue;
      }

      try {
        const rec = await withRetry(() => base44.entities[entity].create(data), {
          label: `create ${entity}`,
        });
        if (!rec?.id) throw new Error(`create() não retornou id: ${JSON.stringify(rec).slice(0, 120)}`);
        idMap[entity][row.id] = rec.id;
        ok++;
      } catch (err) {
        const msg = err?.message || String(err);
        errors.push({ entity, oldRecordId: row.id, error: msg });
        if (!args.cont) {
          console.log(`  ${entity.padEnd(24)} ERRO no registro ${row.id}: ${msg}`);
          await dumpMap(args, inDir, idMap);
          throw new Error(
            `Abortado em ${entity}. Use --continue para seguir apesar de erros. ` +
              `Mapa parcial de ids salvo.`
          );
        }
      }
    }
    created[entity] = ok;
    console.log(`  ${entity.padEnd(24)} ${String(ok).padStart(6)} de ${rows.length}`);
  }

  // --- Fase 2: campos diferidos (quebra do ciclo Deal <-> EngProject) ---
  console.log('\nFase 2 — campos diferidos (ciclo):');
  let patched = 0;
  for (const [entity, fields] of Object.entries(DEFERRED_FIELDS)) {
    if (!order.includes(entity)) continue;
    const file = resolve(inDir, `${entity}.json`);
    if (!(await exists(file))) continue;
    const rows = JSON.parse(await readFile(file, 'utf8'));

    for (const row of rows) {
      const patch = {};
      for (const field of fields) {
        const targetEntity = REFERENCES[entity]?.[field];
        const oldId = row[field];
        if (!targetEntity || oldId == null || oldId === '') continue;
        const newId = idMap[targetEntity]?.[oldId];
        if (newId) patch[field] = newId;
        else orphans.push({ entity, oldRecordId: row.id, field, targetEntity, oldId, phase: 2 });
      }
      if (!Object.keys(patch).length) continue;

      const newRecordId = idMap[entity]?.[row.id];
      if (!newRecordId) continue;

      if (args.dryRun) {
        patched++;
        continue;
      }
      try {
        await withRetry(() => base44.entities[entity].update(newRecordId, patch), {
          label: `update ${entity}`,
        });
        patched++;
      } catch (err) {
        errors.push({ entity, oldRecordId: row.id, phase: 2, error: err?.message || String(err) });
        if (!args.cont) {
          await dumpMap(args, inDir, idMap);
          throw new Error(`Abortado na fase 2 em ${entity}/${row.id}.`);
        }
      }
    }
    console.log(`  ${entity}.${fields.join(',')} -> ${patched} atualizados`);
  }

  await dumpMap(args, inDir, idMap);

  const total = Object.values(created).reduce((a, b) => a + b, 0);
  console.log(`\nTotal criado: ${total} registros`);
  console.log(`Referências órfãs: ${orphans.length}`);
  console.log(`Erros: ${errors.length}`);
  if (Object.keys(skipped).length) console.log(`Entidades sem arquivo: ${Object.keys(skipped).join(', ')}`);

  if (orphans.length) {
    const p = resolve(inDir, '_orphans.json');
    await writeFile(p, JSON.stringify(orphans, null, 2), 'utf8');
    console.log(`Órfãs detalhadas: ${p}`);
  }
  if (errors.length) {
    const p = resolve(inDir, '_errors.json');
    await writeFile(p, JSON.stringify(errors, null, 2), 'utf8');
    console.log(`Erros detalhados: ${p}`);
    process.exitCode = 1;
  }
}

async function dumpMap(args, inDir, idMap) {
  const p = args.map ? resolve(args.map) : resolve(inDir, '_id-map.json');
  await writeFile(p, JSON.stringify(idMap, null, 2), 'utf8');
  console.log(`Mapa de ids: ${p}`);
}

main().catch((err) => {
  console.error(`\nFALHOU: ${err?.message || err}`);
  process.exit(1);
});
