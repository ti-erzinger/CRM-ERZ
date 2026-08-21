/**
 * Substituto de @base44/sdk/dist/utils/axios-client para o build autocontido.
 *
 * O AuthContext cria um cliente para /api/apps/public e busca as public
 * settings do app. Aqui devolvemos a resposta direto, sem rede.
 */
export function createAxiosClient() {
  const respond = async (path) => {
    const m = String(path).match(/by-id\/(.+)$/);
    return { id: m ? m[1] : 'standalone', public_settings: { auth_required: false } };
  };
  return {
    get: respond,
    post: async () => ({}),
    put: async () => ({}),
    delete: async () => ({}),
  };
}
export default { createAxiosClient };
