// Converte imagens embutidas em base64 (data URI) em arquivos hospedados,
// evitando que o conteúdo da proposta exceda o tamanho máximo do campo.

const dataUriToFile = (dataUri, index) => {
  const [meta, base64] = dataUri.split(",");
  const mime = meta.match(/data:([^;]+)/)?.[1] || "image/png";
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const ext = mime.split("/")[1] || "png";
  return new File([bytes], `proposta-imagem-${Date.now()}-${index}.${ext}`, { type: mime });
};

/** Substitui todas as imagens base64 do HTML por URLs hospedadas. */
export async function externalizeImages(html, uploadFile) {
  const matches = [...String(html || "").matchAll(/data:image\/[a-zA-Z+]+;base64,[A-Za-z0-9+/=]+/g)];
  if (!matches.length) return html;

  const unique = [...new Set(matches.map((m) => m[0]))];
  let out = html;
  for (let i = 0; i < unique.length; i++) {
    const dataUri = unique[i];
    const { file_url } = await uploadFile({ file: dataUriToFile(dataUri, i) });
    out = out.split(dataUri).join(file_url);
  }
  return out;
}