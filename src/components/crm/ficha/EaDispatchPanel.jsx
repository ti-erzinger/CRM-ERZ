import React, { useState } from "react";
import { Send, AlertTriangle } from "lucide-react";
import { EA_ACTIVITIES, createDispatchRequest, disciplineForActivities, ownerForDiscipline } from "@/lib/eaRequests";
import useProjectReadiness from "@/hooks/useProjectReadiness";

/** Comercial solicita atividades à Engenharia de Aplicação. */
export default function EaDispatchPanel({ deal, users, author, onDone }) {
  const [activities, setActivities] = useState([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const { evMissing } = useProjectReadiness(deal.id);
  const blocked = evMissing.length > 0;

  const toggle = (key) =>
    setActivities((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const ordered = EA_ACTIVITIES.filter((a) => activities.includes(a.key)).map((a) => a.key);
  const assignee = ordered.length ? ownerForDiscipline(users, disciplineForActivities(ordered)) : "";

  const send = async () => {
    setSending(true);
    try {
      await createDispatchRequest({ deal, activities: ordered, message, requester: author, users });
      setActivities([]);
      setMessage("");
      await onDone();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
        Solicitar atividades à EA
      </div>
      <p className="text-xs text-muted-foreground mb-3">Selecione as atividades necessárias — pode ser uma, duas ou o pacote completo.</p>

      <div className="grid sm:grid-cols-3 gap-2">
        {EA_ACTIVITIES.map((a) => (
          <label
            key={a.key}
            className={`flex items-center gap-2 rounded-xl border p-3 cursor-pointer text-sm font-semibold transition-colors ${
              activities.includes(a.key) ? "border-primary bg-primary/5 text-foreground" : "border-border text-muted-foreground hover:border-primary/40"
            }`}
          >
            <input type="checkbox" checked={activities.includes(a.key)} onChange={() => toggle(a.key)} />
            {a.label}
          </label>
        ))}
      </div>

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
        placeholder="Contexto da demanda para a Engenharia..."
        className="mt-3 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />

      {blocked && (
        <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
            <AlertTriangle className="w-4 h-4" /> Dados de Projeto (E.V) obrigatórios pendentes — {evMissing.length} item(ns)
          </div>
          <ul className="mt-1 max-h-28 overflow-auto text-xs text-amber-900/80 list-disc pl-5">
            {evMissing.map((m, i) => <li key={i}>{m}</li>)}
          </ul>
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          onClick={send}
          disabled={sending || ordered.length === 0 || blocked}
          className="inline-flex items-center gap-2 px-4 h-10 rounded-full bg-primary text-white text-sm font-semibold hover:bg-accent disabled:opacity-50"
        >
          <Send className="w-4 h-4" /> {sending ? "Enviando..." : "Encaminhar para a EA"}
        </button>
        {ordered.length > 0 && (
          <span className="text-xs text-muted-foreground">
            Direcionamento pendente de <span className="font-semibold text-foreground">{assignee || "responsável técnico não cadastrado"}</span>
          </span>
        )}
      </div>
    </div>
  );
}