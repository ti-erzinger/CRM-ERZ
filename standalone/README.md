# Build autocontido — um arquivo HTML

Gera **um único arquivo** que roda o Erzinger Flow inteiro no navegador: sem
servidor, sem Node, sem credenciais, sem instalar nada. Basta abrir.

```bash
npm run build:standalone
# -> dist-standalone/index.html
```

Abra o arquivo com duplo clique. Ele entra direto no sistema — a autenticação
não existe neste build (ver abaixo).

## Como funciona

O app real conversa por HTTP com o backend do Base44. Aqui não há rede: quatro
aliases de build trocam as peças que dependem de servidor.

| Alias | Trocado por | Por quê |
|---|---|---|
| `@base44/sdk` | `sdk-mock.js` | resolve entidades, auth e upload em memória, persistindo em `localStorage` |
| `@base44/sdk/dist/utils/axios-client` | `axios-client-mock.js` | o `AuthContext` busca as *public settings* no boot |
| `react-router-dom` | `router-shim.js` | troca `BrowserRouter` por `HashRouter` |
| `@/lib/app-params` | `app-params-mock.js` | entrega a sessão já pronta |

O `src/` **não é modificado**. Os aliases valem só para este build.

A lógica de filtro, ordenação e paginação vem de `dev-backend/query.mjs` — a
mesma do backend local de desenvolvimento, para os dois se comportarem igual.

## Por que HashRouter e sessão pronta

Duas limitações reais do `file://`, medidas no Chromium, não presumidas:

1. **`history.pushState` é bloqueado.** Sem servidor não há como reescrever
   rotas, então `BrowserRouter` não navega. Com `HashRouter` a rota vira
   `#/crm` e funciona abrindo o arquivo do disco.

2. **`window.location.reload()` deixa a página em branco.** O `AuthContext` só
   valida o usuário quando `appParams.token` existe, e `appParams` é lido uma
   única vez no carregamento do módulo — trocar só o hash não recarrega. A
   saída seria um reload, que em `file://` mata a página. Por isso a sessão já
   vem montada em `app-params-mock.js`.

Consequência: **não há controle de acesso neste arquivo.** É uma demonstração
local para ver e mexer na interface, não um ambiente com autenticação.

## Dados

Vêm de `dev-backend/seed.mjs` — os mesmos dados de demonstração do backend
local, não dados reais da Erzinger. Ficam em `localStorage`, então o que você
criar ou editar sobrevive a fechar e reabrir o arquivo.

No console do navegador:

```js
erzingerDemo.getDb()      // inspeciona tudo
erzingerDemo.exportDb()   // cópia em JSON
erzingerDemo.resetData()  // volta ao seed (recarregue depois)
```

## Limites

- **Sem controle de acesso**, como explicado acima.
- **Uploads não gravam.** `UploadFile` devolve um placeholder.
- **Sem realtime, backend functions ou integrações de IA.**
- **Imagens externas.** A home de marketing usa uma foto do Unsplash e as
  propostas referenciam logos em `media.base44.com`; sem internet essas
  imagens não carregam. O resto funciona offline.
- **`ResetPassword`** faz `window.location.href = "/login"`, caminho absoluto
  que não resolve em `file://`. Fluxo irrelevante aqui, já que não há login.
- **Um arquivo de ~1,6 MB.** Todo o JS e CSS estão embutidos, e o favicon é
  data URI.
