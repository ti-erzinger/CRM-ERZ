/**
 * Substituto de @/lib/authReturnTo para o build autocontido.
 *
 * O Login faz `window.location.href = safeReturnTo()`, e o original devolve o
 * caminho absoluto "/". Num arquivo aberto por file:// isso navega para a raiz
 * do disco e o app se perde. Aqui devolvemos um destino relativo ao hash, que
 * mantém o mesmo arquivo.
 *
 * A validação anti-open-redirect do original não faz falta aqui: não há
 * query string de origem externa num arquivo local.
 */
export function safeReturnTo() {
  return '#/crm';
}
