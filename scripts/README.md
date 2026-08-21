# Migração de dados (Caminho B)

O export do Base44 (`base44/entities/*.jsonc`) traz **apenas o schema** das 29
entidades — nenhum registro. A CLI do Base44 também não ajuda aqui: ela tem
`entities push` (envia estrutura), mas **não existe `entities pull`** nem
qualquer comando de import/export de dados.

Estes scripts cobrem essa lacuna, falando direto com a API via `@base44/sdk`.

## Credenciais

| Variável | Usada por | Descrição |
|---|---|---|
| `BASE44_APP_ID` | export | app de **origem** |
| `BASE44_TOKEN` | export | token da origem |
| `BASE44_APP_ID_TARGET` | import | app de **destino** |
| `BASE44_TOKEN_TARGET` | import | token do destino |
| `BASE44_SERVER_URL` / `..._TARGET` | ambos | opcional, padrão `https://app.base44.com` |

Nunca comite esses valores. O `.gitignore` já cobre `.env*`.

## 1. Exportar

```bash
export BASE44_APP_ID=seu_app_id
export BASE44_TOKEN=seu_token
node scripts/base44-data-export.mjs --out ./data-dump
```

Gera um `<Entidade>.json` por entidade mais `_manifest.json` com as contagens.
Pagina de 100 em 100 até esgotar. `--only Deal,Company` limita o escopo.

## 2. Conferir sem escrever

```bash
node scripts/base44-data-import.mjs --in ./data-dump --dry-run
```

O dry-run **não precisa de credenciais** e não escreve nada. Ele valida a ordem,
simula o remapeamento de ids e reporta referências órfãs. Rode sempre antes do
import real.

## 3. Importar

```bash
export BASE44_APP_ID_TARGET=app_destino
export BASE44_TOKEN_TARGET=token_destino
node scripts/base44-data-import.mjs --in ./data-dump
```

Saídas em `./data-dump/`:

- `_id-map.json` — mapa `id_antigo -> id_novo` por entidade. **Guarde**: é o que
  permite retomar ou auditar depois.
- `_orphans.json` — referências que não resolveram (gravadas como `null`).
- `_errors.json` — registros rejeitados pela API.

Por padrão o import **aborta no primeiro erro** e salva o mapa parcial. Use
`--continue` para acumular erros e seguir.

## Por que a ordem importa

As entidades se referenciam por id. `Deal.company_id` só faz sentido se a
`Company` já existir no destino. `entity-graph.mjs` deriva essa ordem dos
próprios schemas — 9 níveis, de `AccountInfo`/`UserGroup` até `ProjectTask`.

**Há um ciclo real no modelo:** `Deal.project_id -> EngProject` e
`EngProject.deal_id -> Deal` apontam um para o outro. Não existe ordem
topológica que resolva isso. O import quebra o ciclo em duas fases:

1. Cria `Deal` **sem** `project_id`.
2. Cria `EngProject` (o `deal_id` já resolve).
3. Volta e faz `update` no `Deal` preenchendo `project_id`.

## Limites conhecidos

- **`AppUser.user_id` não é importável.** Aponta para a conta de autenticação do
  Base44, que vive fora das entidades. O vínculo se refaz quando a pessoa aceita
  o convite (`base44.users.inviteUser`, usado em `InviteUserModal.jsx`).
- **`User` é read-only.** É exportada para conferência, nunca reimportada.
- **Arquivos e imagens não são copiados.** Campos como `logo_url`,
  `proposal_main_image` e os uploads de layout guardam URLs do
  `media.base44.com`. Elas continuam apontando para o app de origem; se ele for
  desativado, os arquivos somem. Migrar mídia exige rebaixar cada URL e
  reenviar via `base44.integrations.Core.UploadFile`.
- **Não é idempotente.** Rodar duas vezes cria tudo de novo. Para retomar uma
  execução parcial, use `_id-map.json` para saber o que já entrou.

## Testes

```bash
node scripts/base44-data-import.test.mjs
```

Cobre as funções puras: remoção de campos gerados, remapeamento de referências,
omissão do campo diferido na fase 1 e detecção de órfãs.
