import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const LOSS_GROUPS = [
  {
    label: "Perdidos",
    options: [
      "Cliente Fabricou Equipamentos por Conta",
      "Cliente Comprou Equipamentos Usados",
      "Condição de Pagamento",
      "Demora no Processo Comercial",
      "Fidelidade ao Concorrente",
      "Incomp Técnica / Solução não Disp / Declínio T.",
      "Prazo de Entrega",
      "Preço",
      "Qualidade do Atendimento",
      "Qualidade do Produto",
    ],
  },
  {
    label: "Cancelados",
    options: [
      "Cliente Desistiu Do Investimento / Inviabilidade C.",
      "Especulação Preço / Target.",
      "Cliente não Responde",
      "Solução Incluída em Outra Proposta Erzinger",
    ],
  },
];

const WD = ["D", "S", "T", "Q", "Q", "S", "S"];
const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function toISO(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function fromISO(s) {
  if (!s) return null;
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export default function LossReasonDropdown({
  open,
  onClose,
  onSave,
  initialLossDate = "",
  initialLossReason = "",
  initialLossNotes = "",
}) {
  const today = new Date();
  const todayISO = toISO(today);
  const [viewDate, setViewDate] = useState(() => fromISO(initialLossDate) || today);
  const [selectedDate, setSelectedDate] = useState(initialLossDate || todayISO);
  const [reason, setReason] = useState(initialLossReason || "");
  const [notes, setNotes] = useState(initialLossNotes || "");
  const [error, setError] = useState("");

  // Reset fields whenever the dropdown is (re)opened
  useEffect(() => {
    if (!open) return;
    const base = fromISO(initialLossDate) || new Date();
    setViewDate(base);
    setSelectedDate(initialLossDate || toISO(new Date()));
    setReason(initialLossReason || "");
    setNotes(initialLossNotes || "");
    setError("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Escape closes without persisting
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const save = () => {
    if (!reason) {
      setError("Selecione um motivo.");
      return;
    }
    onSave({ loss_date: selectedDate, loss_reason: reason, loss_notes: notes });
  };

  return (
    <>
      {/* Overlay transparente para capturar clique fora */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      {/* Painel do dropdown */}
      <div className="absolute z-50 top-full mt-2 left-0 w-[420px] bg-white border border-border rounded-2xl shadow-2xl">
        {/* Seta apontando para o botão */}
        <div className="absolute -top-2 left-5 w-4 h-4 bg-white border-l border-t border-border rotate-45" />

        <div className="relative p-3.5">
          <div className="grid grid-cols-[150px_1fr] gap-3.5">
            {/* Calendário compacto */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <button
                  type="button"
                  onClick={() => setViewDate(new Date(year, month - 1, 1))}
                  className="p-1 rounded hover:bg-muted text-muted-foreground"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-foreground">
                  {MONTHS[month]} {year}
                </span>
                <button
                  type="button"
                  onClick={() => setViewDate(new Date(year, month + 1, 1))}
                  className="p-1 rounded hover:bg-muted text-muted-foreground"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-7 gap-0.5 text-center">
                {WD.map((w, i) => (
                  <div key={i} className="text-[10px] font-semibold text-muted-foreground/70 h-6 flex items-center justify-center">
                    {w}
                  </div>
                ))}
                {cells.map((c, i) =>
                  c ? (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedDate(toISO(c))}
                      className={`text-[11px] h-6 rounded-md transition-colors ${
                        toISO(c) === selectedDate
                          ? "bg-primary text-white font-bold"
                          : "text-foreground hover:bg-muted"
                      }`}
                    >
                      {c.getDate()}
                    </button>
                  ) : (
                    <div key={i} className="h-6" />
                  )
                )}
              </div>
            </div>

            {/* Motivo + descrição + salvar */}
            <div className="flex flex-col gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Motivo da perda
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full h-9 px-2 rounded-lg border border-border bg-white text-xs font-body text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="">Selecione...</option>
                  {LOSS_GROUPS.map((g) => (
                    <optgroup key={g.label} label={g.label}>
                      {g.options.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Descrição (opcional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Detalhe o motivo da perda..."
                  className="w-full px-2 py-1.5 rounded-lg border border-border bg-white text-xs font-body resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              {error && <p className="text-[11px] text-destructive">{error}</p>}
              <button
                type="button"
                onClick={save}
                className="h-9 rounded-lg bg-[#006341] text-white text-xs font-semibold hover:bg-[#005230] transition-colors"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}