import React, { useState } from "react";
import {
  StickyNote, Mail, Phone, MessageCircle, FileText, Users, MapPin,
  Send, Paperclip, X, Calendar, Clock,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { formatDate } from "@/lib/constants";

const ACTION_TABS = [
  { key: "nota", label: "Nota", icon: StickyNote },
  { key: "email", label: "E-mail", icon: Mail },
  { key: "ligacao", label: "Ligação", icon: Phone },
  { key: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { key: "proposta", label: "Proposta", icon: FileText },
  { key: "reuniao", label: "Reunião", icon: Users },
  { key: "visita", label: "Visita", icon: MapPin },
];

const ACTION_LABELS = {
  nota: "Nota registrada",
  email: "E-mail enviado",
  ligacao: "Ligação registrada",
  whatsapp: "WhatsApp enviado",
  proposta: "Proposta gerada",
  reuniao: "Reunião agendada",
  visita: "Visita registrada",
};

const todayStr = () => {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const nowTimeStr = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export default function ActivitiesPanel({ deal, author }) {
  const [active, setActive] = useState("nota");
  const [content, setContent] = useState("");
  const [activities, setActivities] = useState(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("historico");
  const [responsibles, setResponsibles] = useState([]);
  const [respInput, setRespInput] = useState("");
  const [dueDate, setDueDate] = useState(todayStr());
  const [dueTime, setDueTime] = useState(nowTimeStr());
  const { toast } = useToast();

  React.useEffect(() => {
    if (author && responsibles.length === 0) setResponsibles([author]);
  }, [author]);

  const load = () => {
    base44.entities.DealActivity.filter({ deal_id: deal.id }, "-created_date", 50)
      .then(setActivities)
      .catch(() => setActivities([]));
  };
  React.useEffect(() => {
    if (deal?.id) load();
  }, [deal?.id]);

  const addResponsible = () => {
    const v = respInput.trim().replaceAll(",", "");
    if (v && !responsibles.includes(v)) setResponsibles([...responsibles, v]);
    setRespInput("");
  };
  const removeResponsible = (r) => setResponsibles(responsibles.filter((x) => x !== r));

  const reset = () => {
    setContent("");
    setResponsibles(author ? [author] : []);
    setRespInput("");
    setDueDate(todayStr());
    setDueTime(nowTimeStr());
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    try {
      await base44.entities.DealActivity.create({
        deal_id: deal.id,
        type: active,
        content: content.trim(),
        author: author || deal.owner || "—",
        status: "finalizada",
        subject: ACTION_LABELS[active],
        responsible: responsibles.join(", "),
        due_date: dueDate,
        due_time: dueTime,
      });
      reset();
      load();
      toast({ title: "Atividade registrada" });
    } catch {
      toast({ title: "Erro ao registrar", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Action tabs */}
      <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
        {ACTION_TABS.map((t) => {
          const Icon = t.icon;
          const isActive = active === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setActive(t.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive ? "bg-primary text-white" : "bg-muted/60 text-muted-foreground hover:bg-muted"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Input box */}
      <form onSubmit={submit} className="mb-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          placeholder="O que foi feito e qual o próximo passo?"
          className="w-full px-3 py-2.5 rounded-xl border border-border bg-white text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
        />

        {/* Responsáveis / Prazo / Horário */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Responsáveis</label>
            <div className="flex flex-wrap items-center gap-1 px-2 py-1.5 rounded-lg border border-border bg-white min-h-[40px]">
              {responsibles.map((r) => (
                <span
                  key={r}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium"
                >
                  {r}
                  <button
                    type="button"
                    onClick={() => removeResponsible(r)}
                    className="hover:text-accent transition-colors"
                    aria-label={`Remover ${r}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                value={respInput}
                onChange={(e) => setRespInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addResponsible();
                  }
                }}
                placeholder={responsibles.length ? "" : "Adicionar"}
                className="flex-1 min-w-[70px] bg-transparent text-xs outline-none py-0.5"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Prazo</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full h-10 px-2.5 rounded-lg border border-border bg-white text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">Horário</label>
            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="w-full h-10 px-2.5 rounded-lg border border-border bg-white text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        {/* Footer: anexo + cancelar/salvar */}
        <div className="flex items-center justify-between mt-2.5">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <Paperclip className="w-3.5 h-3.5" /> Adicionar anexo
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={reset}
              className="px-3 py-1.5 h-8 rounded-lg text-xs font-semibold text-muted-foreground hover:bg-muted transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !content.trim()}
              className="px-4 py-1.5 h-8 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </div>
      </form>

      {/* Tabs do histórico */}
      <div className="flex items-center gap-4 border-b border-border mb-3">
        <button
          onClick={() => setTab("historico")}
          className={`pb-2 text-sm font-semibold border-b-2 transition-colors -mb-px ${
            tab === "historico"
              ? "text-foreground border-primary"
              : "text-muted-foreground border-transparent hover:text-foreground"
          }`}
        >
          Histórico de atividades
        </button>
        <button
          onClick={() => setTab("whatsapp")}
          className={`pb-2 text-sm font-semibold border-b-2 transition-colors -mb-px ${
            tab === "whatsapp"
              ? "text-foreground border-primary"
              : "text-muted-foreground border-transparent hover:text-foreground"
          }`}
        >
          WhatsApp
          <span className="ml-1.5 inline-flex items-center px-1.5 h-4 rounded bg-emerald-100 text-emerald-700 text-[10px] font-bold">
            NEW
          </span>
        </button>
      </div>

      {/* Activity feed */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {activities === null && (
          <p className="text-sm text-muted-foreground text-center py-6">Carregando...</p>
        )}
        {activities?.length === 0 && (
          <p className="text-sm text-muted-foreground/60 text-center py-8">
            Nenhuma atividade registrada ainda.
          </p>
        )}
        {activities?.map((a) => (
          <ActivityCard key={a.id} a={a} deal={{ title: deal.title, company_name: deal.company_name }} />
        ))}
      </div>
    </div>
  );
}

function ActivityCard({ a, deal }) {
  const Icon = ACTION_TABS.find((t) => t.key === a.type)?.icon || StickyNote;
  return (
    <div className="rounded-xl border border-[#e0e0e8] bg-white shadow-sm overflow-hidden">
      <div className="px-3 py-2 flex items-center gap-2 border-b border-[#e0e0e8] bg-muted/30">
        <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
        <span className="text-xs font-semibold text-foreground truncate">
          {deal.company_name} | #{deal.title}
        </span>
      </div>
      <div className="p-3">
        <div className="text-xs font-semibold text-foreground mb-1">{a.subject || ACTION_LABELS[a.type]}</div>
        <div className="text-xs text-muted-foreground mb-2">
          {new Date(a.created_date).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
        </div>
        <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap">{a.content}</p>
        {(a.due_date || a.due_time) && (
          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
            {a.due_date && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {formatDate(a.due_date)}
              </span>
            )}
            {a.due_time && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {a.due_time}
              </span>
            )}
          </div>
        )}
        <div className="mt-3 pt-2 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Criada por {a.author || "—"}
            {a.responsible ? ` · Resp.: ${a.responsible}` : ""}
          </span>
          <span>{a.status === "finalizada" ? "Finalizada" : "Em aberto"}</span>
        </div>
      </div>
    </div>
  );
}