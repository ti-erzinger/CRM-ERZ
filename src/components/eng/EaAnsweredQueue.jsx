import React, { useState } from "react";
import { Link } from "react-router-dom";
import { DIRECT_LANES, EA_ACTIVITIES, REQUEST_KINDS, routeToLane } from "@/lib/eaRequests";

/** Fila da EA: direcionar oportunidades (solicitações do Comercial e respostas recebidas). */
export default function EaAnsweredQueue({ requests, author, onDone }) {
  return (
    <div className="divide-y divide-border">
      {requests.map((r) => (
        <Row key={r.id} request={r} author={author} onDone={onDone} />
      ))}
    </div>
  );
}

function Row({ request, author, onDone }) {
  const activities = (request.requested_activities || "").split(",").filter(Boolean);
  const [lane, setLane] = useState(activities[0] || request.from_lane || "layout");
  const [layoutDate, setLayoutDate] = useState("");
  const [costDate, setCostDate] = useState("");
  const [busy, setBusy] = useState(false);

  const route = async () => {
    setBusy(true);
    try {
      await routeToLane(request, { lane, layout_date: layoutDate, cost_date: costDate }, author);
      await onDone();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="py-3">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {request.deal_code && <span className="font-mono">{request.deal_code}</span>}
        <span className="font-bold text-foreground truncate">{request.company_name || request.deal_title}</span>
        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold border bg-teal-50 text-teal-700 border-teal-200 uppercase">
          {REQUEST_KINDS[request.kind]?.label}
        </span>
        {activities.map((a) => (
          <span key={a} className="px-1.5 py-0.5 rounded text-[10px] font-semibold border bg-slate-50 text-slate-600 border-slate-200 uppercase">
            {EA_ACTIVITIES.find((x) => x.key === a)?.label || a}
          </span>
        ))}
      </div>

      {request.message && <p className="text-sm text-foreground mt-1">{request.message}</p>}
      {request.response && (
        <p className="text-sm text-foreground mt-1">
          <span className="text-muted-foreground">{request.responded_by || "Comercial"}: </span>
          {request.response}
        </p>
      )}

      <div className="mt-2 flex flex-wrap items-end gap-2">
        <Field label="Direcionar para">
          <select value={lane} onChange={(e) => setLane(e.target.value)} className="h-9 rounded-lg border border-border bg-card px-2 text-sm">
            {DIRECT_LANES.map((l) => (
              <option key={l.key} value={l.key}>{l.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Entrega layout">
          <input type="date" value={layoutDate} onChange={(e) => setLayoutDate(e.target.value)} className="h-9 rounded-lg border border-border bg-card px-2 text-sm" />
        </Field>
        <Field label="Entrega custos">
          <input type="date" value={costDate} onChange={(e) => setCostDate(e.target.value)} className="h-9 rounded-lg border border-border bg-card px-2 text-sm" />
        </Field>
        <button
          onClick={route}
          disabled={busy}
          className="h-9 px-4 rounded-full bg-primary text-white text-xs font-semibold hover:bg-accent disabled:opacity-50"
        >
          Direcionar
        </button>
        <Link to={`/crm/negocio/${request.deal_id}`} className="text-xs font-semibold text-primary hover:underline pb-2">
          Abrir ficha →
        </Link>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">{label}</div>
      {children}
    </div>
  );
}