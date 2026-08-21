import React, { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { ImagePlus, Trash2, Loader2 } from "lucide-react";
import { Image } from "@/components/ui/image";

/** Uploader de fotos da ficha técnica — usadas diretamente no módulo da proposta. */
export default function SheetImageUploader({ mainImage, gallery, onChange }) {
  const [busy, setBusy] = useState("");
  const mainRef = useRef(null);
  const galRef = useRef(null);

  const upload = async (file) => {
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    return file_url;
  };

  const pickMain = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy("main");
    try { onChange({ mainImage: await upload(file), gallery }); }
    finally { setBusy(""); e.target.value = ""; }
  };

  const pickGallery = async (e) => {
    const files = [...(e.target.files || [])];
    if (!files.length) return;
    setBusy("gallery");
    try {
      const urls = [];
      for (const f of files) urls.push(await upload(f));
      onChange({ mainImage, gallery: [...gallery, ...urls] });
    } finally { setBusy(""); e.target.value = ""; }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Foto principal (aparece ao lado da descrição)</Label>
        <div className="flex items-start gap-3">
          <div className="w-40 h-28 rounded-lg border border-border bg-muted/30 overflow-hidden flex items-center justify-center">
            {mainImage ? (
              <Image src={mainImage} className="w-full h-full object-cover" alt="Foto principal" />
            ) : (
              <span className="text-[11px] text-muted-foreground">Sem foto</span>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => mainRef.current?.click()}
              disabled={busy === "main"}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full border border-primary/30 text-primary text-xs font-semibold hover:bg-primary/5 disabled:opacity-60"
            >
              {busy === "main" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5" />}
              {mainImage ? "Trocar foto" : "Enviar foto"}
            </button>
            {mainImage && (
              <button
                onClick={() => onChange({ mainImage: "", gallery })}
                className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full border border-destructive/30 text-destructive text-xs font-semibold hover:bg-destructive/5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remover
              </button>
            )}
          </div>
        </div>
        <input ref={mainRef} type="file" accept="image/*" hidden onChange={pickMain} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <Label>Fotos ilustrativas</Label>
          <button
            onClick={() => galRef.current?.click()}
            disabled={busy === "gallery"}
            className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-primary text-white text-xs font-semibold hover:bg-accent disabled:opacity-60"
          >
            {busy === "gallery" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5" />}
            Adicionar fotos
          </button>
        </div>
        {gallery.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3">Nenhuma foto ilustrativa ainda.</p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {gallery.map((url, i) => (
              <div key={url + i} className="relative group rounded-lg overflow-hidden border border-border h-24">
                <Image src={url} className="w-full h-full object-cover" alt={`Foto ${i + 1}`} />
                <button
                  onClick={() => onChange({ mainImage, gallery: gallery.filter((_, j) => j !== i) })}
                  className="absolute top-1 right-1 p-1 rounded-md bg-white/90 text-destructive opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <input ref={galRef} type="file" accept="image/*" multiple hidden onChange={pickGallery} />
      </div>
    </div>
  );
}

function Label({ children }) {
  return <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{children}</label>;
}