import React, { useEffect, useRef, useState } from "react";
import { MessageSquare, Paperclip, Mic } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { initials, formatDate } from "@/lib/constants";

export default function CommentsColumn({ deal, users, author, onReload, logEvent }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [mentions, setMentions] = useState([]);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);
  const audioRef = useRef(null);

  const load = () =>
    base44.entities.OpportunityComment
      .filter({ deal_id: deal.id })
      .then(setComments)
      .catch(() => setComments([]))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, [deal.id]);

  const toggleMention = (name) =>
    setMentions((m) => (m.includes(name) ? m.filter((x) => x !== name) : [...m, name]));

  const handleFile = async (e, kind) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setText((t) => `${t}${t ? "\n" : ""}${kind === "audio" ? "🎙️" : "📎"} ${file.name}: ${file_url}`);
    } catch {
      /* ignore */
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSaving(true);
    try {
      await base44.entities.OpportunityComment.create({
        deal_id: deal.id,
        author: author || "—",
        content: text.trim(),
        mentions: mentions.join(", "),
        section: "discussao_tecnica",
      });
      if (logEvent) await logEvent("comentario", `Comentário adicionado${mentions.length ? " · direcionado a " + mentions.join(", ") : ""}`);
      setText("");
      setMentions([]);
      load();
      onReload && onReload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden h-full min-h-[420px]">
      <div className="px-5 py-4 border-b border-border">
        <h3 className="font-bold text-foreground">
          {String(comments.length).padStart(2, "0")} Comentários da oportunidade
        </h3>
        <div className="text-xs text-muted-foreground mt-0.5">Discussões Técnicas ({comments.length})</div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {loading ? (
          <div className="text-sm text-muted-foreground">Carregando...</div>
        ) : comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-10 text-muted-foreground">
            <MessageSquare className="w-10 h-10 text-muted-foreground/40 mb-2" />
            <p className="font-medium text-foreground">Nenhum comentário nesta aba</p>
            <p className="text-sm">Use este espaço para manter o histórico dentro da oportunidade.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((c) => (
              <div key={c.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                  {initials(c.author)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground">{c.author} · {formatDate(c.created_date)}</div>
                  <div className="text-sm text-foreground whitespace-pre-wrap mt-0.5 break-words">{c.content}</div>
                  {c.mentions && <div className="text-xs text-primary mt-1">→ {c.mentions}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-border p-4 space-y-3 bg-muted/20">
        <div>
          <div className="text-xs text-muted-foreground mb-1.5">Direcionar para:</div>
          <div className="flex flex-wrap gap-1.5">
            {users.map((u) => {
              const name = u.display_name || u.email;
              const on = mentions.includes(name);
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => toggleMention(name)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${on ? "bg-primary text-white border-primary" : "bg-card text-muted-foreground border-border hover:border-primary/40"}`}
                >
                  {initials(name)} {name.split(" ")[0]}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={submit}>
          <div className="rounded-xl border border-border bg-card focus-within:border-primary/40">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={2}
              placeholder={`${author ? initials(author) : "GA"} - Adicionar discussão e use @nome para direcionar...`}
              className="w-full bg-transparent px-3 py-2 text-sm outline-none resize-none"
            />
            <div className="flex items-center justify-between px-2 pb-2">
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-xs text-muted-foreground hover:bg-muted">
                  <Paperclip className="w-3.5 h-3.5" /> Anexar arquivo
                </button>
                <button type="button" onClick={() => audioRef.current?.click()} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary text-white text-xs font-medium">
                  <Mic className="w-3.5 h-3.5" /> Enviar áudio
                </button>
                <input ref={fileRef} type="file" className="hidden" onChange={(e) => handleFile(e, "file")} />
                <input ref={audioRef} type="file" accept="audio/*" className="hidden" onChange={(e) => handleFile(e, "audio")} />
              </div>
              <button type="submit" disabled={saving || !text.trim()} className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold disabled:opacity-50">
                Comentar
              </button>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5">Áudios serão transcritos automaticamente.</p>
        </form>
      </div>
    </div>
  );
}