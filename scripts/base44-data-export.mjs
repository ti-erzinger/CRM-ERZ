#!/usr/bin/env node
/**
 * Exporta TODOS os registros das entidades do Erzinger Flow para JSON.
 *
 * O export do Base44 (base44/entities/*.jsonc) traz apenas o schema, nunca os
 * dados. Este script baixa os registros do app hospedado.
 *
 * Uso:
 *   export BASE44_APP_ID=seu_app_id
 *   export BASE44_TOKEN=seu_token
 *   node scripts/base44-data-export.mjs --out ./data-dump
 *
 * Flags:
 *   --out <dir>       destino (padrão: ./data-dump)
 *   --only <A,B>      exporta apenas estas entidades
 *   --page-size <n>   registros por página (padrão: 100)
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { makeClient, listAll, withRetry } from './base44-client.mjs';
import { ALL_ENTITIES } from './entity-graph.mjs';

function parseArgs(argv) {
  const args = { out: './data-dump', only: null, pageSize: 100 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') args.out = argv[++i];
    else if (a === '--only') args.only = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--page-size') args.pageSize = Number(argv[++i]);
    else if (a === '--help' || a === '-h') args.help = true;
    else throw new Error(`Flag desconhecida: ${a}`);
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      'Uso: node scripts/base44-data-export.mjs [--out <dir>] [--only <A,B>] [--page-size <n>]\n' +
        'Requer BASE44_APP_ID e BASE44_TOKEN no ambiente.'
    );
    return;
  }

  const entities = args.only ?? ALL_ENTITIES;
  const unknown = entities.filter((e) => !ALL_ENTITIES.includes(e));
  if (unknown.length) throw new Error(`Entidades desconhecidas: ${unknown.join(', ')}`);

  const base44 = makeClient('source');
  const outDir = resolve(args.out);
  await mkdir(outDir, { recursive: true });

  console.log(`Exportando ${entities.length} entidades para ${outDir}\n`);

  const summary = {};
  const failed = {};

  for (const name of entities) {
    const handler = base44.entities[name];
    if (!handler) {
      failed[name] = 'entidade não existe no cliente SDK';
      console.log(`  ${name.padEnd(24)} SKIP (não existe no SDK)`);
      continue;
    }
    try {
      const rows = await withRetry(() => listAll(handler, { pageSize: args.pageSize }), {
        label: `list ${name}`,
      });
      await writeFile(resolve(outDir, `${name}.json`), JSON.stringify(rows, null, 2), 'utf8');
      summary[name] = rows.length;
      console.log(`  ${name.padEnd(24)} ${String(rows.length).padStart(6)} registros`);
    } catch (err) {
      failed[name] = err?.message || String(err);
      console.log(`  ${name.padEnd(24)} ERRO: ${failed[name]}`);
    }
  }

  const manifest = {
    exported_at: new Date().toISOString(),
    app_id: process.env.BASE44_APP_ID,
    counts: summary,
    failed,
    total_records: Object.values(summary).reduce((a, b) => a + b, 0),
  };
  await writeFile(resolve(outDir, '_manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

  console.log(`\nTotal: ${manifest.total_records} registros em ${Object.keys(summary).length} entidades`);
  if (Object.keys(failed).length) {
    console.log(`Falhas: ${Object.keys(failed).join(', ')}`);
    process.exitCode = 1;
  }
  console.log(`Manifest: ${resolve(outDir, '_manifest.json')}`);
}

main().catch((err) => {
  console.error(`\nFALHOU: ${err?.message || err}`);
  process.exit(1);
});
