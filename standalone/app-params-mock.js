/**
 * Substituto de @/lib/app-params para o build autocontido.
 *
 * O original monta os parâmetros a partir da URL e do localStorage no momento
 * em que o módulo carrega. O AuthContext só valida o usuário quando
 * `appParams.token` existe — e, num arquivo local, não há como recarregar a
 * página para reler esse valor: window.location.reload() em file:// deixa o
 * documento em branco no Chromium.
 *
 * Então aqui a sessão já vem pronta. Abrir o arquivo entra direto no sistema,
 * sem passar pelo login. A autenticação é inexistente neste build — é uma
 * demonstração local de um arquivo só, não um ambiente com controle de acesso.
 */
export const appParams = {
  appId: 'standalone',
  token: 'local-demo',
  fromUrl: typeof window === 'undefined' ? '' : window.location.href,
  functionsVersion: undefined,
  appBaseUrl: '',
};
