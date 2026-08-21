/**
 * Build autocontido: gera UM arquivo HTML que roda o app inteiro no navegador,
 * sem servidor, sem backend e sem credenciais.
 *
 * Rode com: npm run build:standalone
 *
 * Difere do build normal em três pontos:
 *  1. O @base44/sdk é trocado por standalone/sdk-mock.js (dados em localStorage).
 *  2. BrowserRouter vira HashRouter, para funcionar abrindo o arquivo do disco.
 *  3. O plugin do Base44 (HMR, analytics, visual edit) fica de fora — ele
 *     pressupõe o ambiente do Base44 e faria chamadas de rede inúteis aqui.
 */
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { readFileSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const OUT = resolve(root, 'dist-standalone');

/** Inlina JS e CSS no HTML e apaga os assets, deixando um arquivo só. */
function inlineEverything() {
  return {
    name: 'inline-everything',
    closeBundle() {
      const htmlPath = resolve(OUT, 'index.html');
      if (!existsSync(htmlPath)) return;
      let html = readFileSync(htmlPath, 'utf8');
      const assetsDir = resolve(OUT, 'assets');
      const files = existsSync(assetsDir) ? readdirSync(assetsDir) : [];

      for (const f of files) {
        const body = readFileSync(resolve(assetsDir, f), 'utf8');
        if (f.endsWith('.js')) {
          html = html.replace(
            new RegExp(`<script[^>]*src="[^"]*${f}"[^>]*></script>`),
            () => `<script type="module">\n${body}\n</script>`
          );
        } else if (f.endsWith('.css')) {
          html = html.replace(
            new RegExp(`<link[^>]*href="[^"]*${f}"[^>]*>`),
            () => `<style>\n${body}\n</style>`
          );
        }
      }

      // O favicon vira data URI para o arquivo não depender de nada externo.
      const icon = resolve(root, 'public/erzinger-icon.svg');
      if (existsSync(icon)) {
        const b64 = Buffer.from(readFileSync(icon)).toString('base64');
        html = html.replace(/href="[^"]*erzinger-icon\.svg"/, `href="data:image/svg+xml;base64,${b64}"`);
      }

      writeFileSync(htmlPath, html, 'utf8');
      if (existsSync(assetsDir)) rmSync(assetsDir, { recursive: true, force: true });

      const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(0);
      // eslint-disable-next-line no-console
      console.log(`\n[standalone] arquivo único: dist-standalone/index.html (${kb} KB)`);
    },
  };
}

export default defineConfig({
  root: here,
  base: './',
  plugins: [react(), inlineEverything()],
  resolve: {
    alias: [
      // A ordem importa: o caminho interno precisa vir antes do pacote raiz.
      { find: '@base44/sdk/dist/utils/axios-client', replacement: resolve(here, 'axios-client-mock.js') },
      { find: /^@base44\/sdk$/, replacement: resolve(here, 'sdk-mock.js') },
      { find: /^react-router-dom$/, replacement: resolve(here, 'router-shim.js') },
      // Precisa vir antes do alias '@' genérico.
      { find: '@/lib/authReturnTo', replacement: resolve(here, 'auth-return-to-mock.js') },
      { find: '@/lib/app-params', replacement: resolve(here, 'app-params-mock.js') },
      { find: '@', replacement: resolve(root, 'src') },
    ],
  },
  build: {
    outDir: OUT,
    emptyOutDir: true,
    // Um chunk só, senão não há como inlinar num arquivo único.
    rollupOptions: { output: { inlineDynamicImports: true } },
    assetsInlineLimit: 100 * 1024 * 1024,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 5000,
  },
});
