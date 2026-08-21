# Backend local de desenvolvimento

Permite abrir e **alterar o app aqui**, sem credenciais do Base44 e sem acesso
ao backend hospedado.

O app é frontend-only: toda persistência vai para a API do Base44. Sem isso ele
sobe, mas vazio — impossível ver o efeito de uma mudança. Este backend
implementa as rotas que o `@base44/sdk` chama, servindo os dados de um JSON local.

## Rodar

```bash
npm run dev:local
```

Abra a URL que o Vite imprimir, faça login com **qualquer e-mail e senha**
(a autenticação é falsa no modo local) e o app entra populado com dados de
demonstração.

Para zerar os dados e voltar ao seed original:

```bash
npm run dev:local:reset
```

O `npm run dev` normal segue intacto: fala com o Base44 hospedado, como antes.

## Como se liga

`vite.config.js` monta o plugin **apenas** quando `LOCAL_BACKEND=1`, que só o
script `dev:local` define. Em qualquer outro caminho — `npm run dev`,
`npm run build`, deploy — o plugin é um no-op e não entra no bundle.

Os dados ficam em `dev-backend/data/db.json`, criado no primeiro boot a partir
de `seed.mjs` e gitignorado. Editar esse arquivo com o servidor no ar funciona;
ele é relido a cada restart.

## Rotas implementadas

Conferidas contra `node_modules/@base44/sdk/dist`, não presumidas:

| Rota | Uso |
|---|---|
| `GET /api/apps/public/prod/public-settings/by-id/:appId` | `AuthContext` no boot |
| `POST /api/apps/:appId/auth/login` | `loginViaEmailPassword` — aceita qualquer credencial |
| `GET /api/apps/:appId/entities/User/me` | `base44.auth.me()` |
| `GET /api/apps/:appId/entities/:name` | `list()` e `filter()` (via `?q`), com `sort`, `limit`, `skip`, `fields` |
| `POST /api/apps/:appId/entities/:name` | `create()` |
| `POST …/:name/bulk` | `bulkCreate()` |
| `GET\|PUT\|DELETE …/:name/:id` | `get()`, `update()`, `delete()` |
| `DELETE …/:name` | `deleteMany()` |
| `POST …/users/invite-user` | `InviteUserModal` |
| `POST …/integration-endpoints/Core/:endpoint` | `UploadFile` — devolve um SVG placeholder em data URL |
| `*/analytics/*`, `*/telemetry/*` | telemetria do `@base44/vite-plugin`; aceita e descarta |

O filtro suporta igualdade simples e `$in`, `$nin`, `$ne`, `$gt`, `$gte`, `$lt`,
`$lte`, `$exists` e `$regex`. Operador não suportado **não casa** o registro, em
vez de casar errado e mascarar o problema.

Qualquer outra rota `/api/*` responde 404 com JSON explicando qual rota falta —
propositalmente visível, para não virar HTML e confundir o axios do SDK.

## Dados de demonstração

Não são dados reais da Erzinger. São 3 empresas, 3 contatos, 6 negócios
espalhados pelas etapas do funil, 2 projetos de engenharia, 4 tarefas, 3 fichas
técnicas, apontamentos de horas, produtos, listas de apoio e um usuário admin.

As chaves de `stage` e `status` usam as constantes reais de
`src/lib/constants.js`, e o funil se chama **"Funil de Vendas"** com `stages`
carregando `key`/`label`/`pct` — senão `useFunnel.jsx` não o encontra e o
`KanbanBoard` não consegue casar coluna com negócio.

## Limites

- **Não valida token e não aplica regras de acesso.** Qualquer requisição passa.
  É para desenvolvimento local, nunca para expor na rede.
- **Uploads não são gravados.** `UploadFile` devolve um placeholder; nada vai
  para disco.
- **Sem realtime.** O SDK tem canais de broadcast por WebSocket que não são
  implementados aqui; telas que dependeriam de push só atualizam ao recarregar.
- **Sem backend functions nem integrações de IA.** Só entidades, auth e upload.
