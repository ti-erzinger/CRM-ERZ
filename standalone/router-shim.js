/**
 * Troca BrowserRouter por HashRouter apenas no build autocontido.
 *
 * Um arquivo aberto por file:// não tem servidor para reescrever rotas, e
 * history.pushState em file:// é bloqueado pelo navegador. Com HashRouter a
 * navegação vira #/crm e funciona abrindo o arquivo direto do disco.
 *
 * Importa do caminho interno do pacote para não recair no próprio alias.
 */
export * from 'react-router-dom/dist/index.js';
export { HashRouter as BrowserRouter } from 'react-router-dom/dist/index.js';
