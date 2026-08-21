import React, { useState } from "react";
import { Send, ChevronDown } from "lucide-react";
import { actionsForLane, REQUEST_KINDS, createRequest } from "@/lib/eaRequests";
import { DEAL_STAGES } from "@/lib/constants";

/** Ações de devolução / solicitação da EA para o Comercial. */
export default function EaReturnPanel({ deal, author, onDone }) {
  const kinds = actionsForLane(deal.stage);
  const [kind, setKind] = useState(kinds[0]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [open, setOpen] = useState(false);

  const send = async () => {
    setSending(true);
    try {
      await createRequest({ deal, kind, message, requester: author });
      setMessage("");
      await onDone();
    } finally {
      setSending(false);
    }
  };

  const commercialStage = DEAL_STAGES.find((s) => s.key === (deal.commercial_stage || "leads"));

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 text-left"
      >
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Devolução / solicitação ao Comercial
        </span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {!open ? null : <>
      <p className="text-xs text-muted-foreground mt-1 mb-3">
        Classificação comercial: <span className="font-semibold text-foreground">{commercialStage?.label || "—"}</span>
      </p>

      <div className="space-y-2">
        {kinds.map((k) => (
          <label
            key={k}
            className={`flex gap-3 items-start rounded-xl border p-3 cursor-pointer transition-colors ${
              kind === k ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
            }`}
          >
            <input type="radio" checked={kind === k} onChange={() => setKind(k)} className="mt-1" />
            <div>
              <div className="text-sm font-semibold text-foreground">{REQUEST_KINDS[k].label}</div>
              <div className="text-xs text-muted-foreground">{REQUEST_KINDS[k].desc}</div>
            </div>
          </label>
        ))}
      </div>

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
        placeholder="Descreva a solicitação ao Comercial..."
        className="mt-3 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <button
        onClick={send}
        disabled={sending}
        className="mt-2 inline-flex items-center gap-2 px-4 h-10 rounded-full bg-primary text-white text-sm font-semibold hover:bg-accent disabled:opacity-50"
      >
        <Send className="w-4 h-4" /> {sending ? "Enviando..." : "Enviar ao Comercial"}
      </button>
      </>}
    </div>
  );
}