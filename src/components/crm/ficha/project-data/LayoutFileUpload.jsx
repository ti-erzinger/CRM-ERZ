import React, { useRef, useState } from "react";
import { Upload, FileText, Loader2, ExternalLink } from "lucide-react";
import { base44 } from "@/api/base44Client";

/** Anexa o último layout (PDF) aos Dados de Projeto — exibe prévia e permite substituir/remover. */
export default function LayoutFileUpload({ value, onChange, disabled }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onChange(file_url);
    } catch (err) {
      console.error("Erro no upload do layout:", err);
      window.alert("Não foi possível enviar o arquivo. Tente novamente.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">Último layout (PDF)</span>
        </div>
        <div className="flex items-center gap-3">
          {value && !disabled && (
            <>
              <button onClick={() => inputRef.current?.click()} className="text-xs text-primary font-semibold hover:underline">Substituir</button>
              <button onClick={() => onChange("")} className="text-xs text-destructive font-semibold hover:underline">Remover</button>
            </>
          )}
        </div>
      </div>

      <input ref={inputRef} type="file" accept="application/pdf" onChange={handleFile} className="hidden" />

      <div className="p-3">
        {uploading ? (
          <div className="h-44 flex flex-col items-center justify-center text-muted-foreground gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Enviando layout...</span>
          </div>
        ) : value ? (
          <a href={value} target="_blank" rel="noreferrer" className="block group">
            <iframe
              src={value}
              title="Prévia do layout"
              loading="lazy"
              className="w-full h-44 rounded-lg border border-border pointer-events-none bg-muted/20"
            />
            <span className="mt-1.5 flex items-center justify-center gap-1.5 text-xs text-primary font-semibold group-hover:underline">
              <ExternalLink className="w-3.5 h-3.5" /> Abrir layout em nova aba
            </span>
          </a>
        ) : (
          <button
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            className="w-full h-44 flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload className="w-6 h-6" />
            <span className="text-sm font-medium">Anexar PDF do layout</span>
            <span className="text-[11px] opacity-70">Clique para selecionar o arquivo</span>
          </button>
        )}
      </div>
    </div>
  );
}