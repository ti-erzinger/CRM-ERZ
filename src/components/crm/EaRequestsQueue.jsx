import React, { useState } from "react";
import { Link } from "react-router-dom";
import { REQUEST_KINDS, answerRequest } from "@/lib/eaRequests";

/** Fila do Comercial: solicitações recebidas da Engenharia de Aplicação. */
export default function EaRequestsQueue({ requests, author, onDone }) {
  if (requests.length === 0) return null;
  return (
    <div className="divide-y divide-border">
      {requests.map((r) => (
        <Row key={r.id} request={r} author={author} onDone={onDone} />
      ))}
    </div>
  );
}

function Row({ request, author, onDone }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const kind = REQUEST_KINDS[request.kind];

  const submit = async () => {
    setBusy(true);
    try {
      await answerRequest(request, text, author);
      await onDone();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="py-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {request.deal_code && <span className="font-mono">{request.deal_code}</span>}
        <span className="font-bold text-foreground truncate">{request.company_name || request.deal_title}</span>
        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold border bg-violet-50 text-violet-700 border-violet-200 uppercase">
          {kind?.label}
        </span>
      </div>
      {request.message && <p className="text-sm text-foreground mt-1">{request.message}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={kind?.finalizes ? "Observação ao finalizar..." : "Sua resposta à EA..."}
          className="flex-1 min-w-[200px] h-9 rounded-lg border border-border bg-background px-3 text-sm"
        />
        <button
          onClick={submit}
          disabled={busy}
          className="h-9 px-4 rounded-full bg-primary text-white text-xs font-semibold hover:bg-accent disabled:opacity-50"
        >
          {kind?.finalizes ? "Concluir" : "Responder à EA"}
        </button>
        <Link to={`/crm/negocio/${request.deal_id}`} className="text-xs font-semibold text-primary hover:underline">
          Abrir ficha →
        </Link>
      </div>
    </div>
  );
}