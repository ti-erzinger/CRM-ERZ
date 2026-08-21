import React, { useEffect, useMemo, useState } from "react";
import { Plus, Save, Copy } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { emptyRow, rowHours, supportHours, activityHours, formatHours } from "@/lib/timesheet";
import TimesheetRow from "./TimesheetRow";
import TimesheetRowActions from "./TimesheetRowActions";
import TimesheetProof from "./TimesheetProof";

const FIELDS = [
"person", "entry_date", "activity", "deal_id", "deal_code", "client_name",
"revision_layout", "revision_costs", "notes", "start_time", "end_time",
"support_internal_min", "support_external_min"];

const pick = (r) => Object.fromEntries(FIELDS.map((f) => [f, r[f] ?? ""]));

const NUMERIC = ["support_internal_min", "support_external_min"];

/** Prepara o registro para a base: números coeridos e campos vazios removidos. */
const toPayload = (r, person) => {
  const out = { person };
  FIELDS.forEach((f) => {
    if (f === "person") return;
    const v = r[f];
    if (NUMERIC.includes(f)) { out[f] = Number(v) || 0; return; }
    if (v === "" || v == null) return;
    out[f] = v;
  });
  return out;
};

const HEADERS = [
"Data", "Atividade", "Oportunidade", "Rev. Layout", "Rev. Custos", "Cliente", "Observações",
"Horário Inicial", "Horário Final", "Sup. Interno (min)", "Sup. Externo (min)",
"Atividade (h)", "Suporte (h)", "Total (h)"];


export default function TimesheetGrid({ person, deals }) {
  const [rows, setRows] = useState([]);
  const [dirty, setDirty] = useState({});
  const [clipboard, setClipboard] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seq, setSeq] = useState(1);

  useEffect(() => {
    setLoading(true);
    base44.entities.TimeEntry.filter({ person }).
    then((list) => setRows(list.map((r) => ({ ...r, _key: r.id })))).
    catch(() => setRows([])).
    finally(() => setLoading(false));
    setDirty({});
  }, [person]);

  const newKey = () => {
    const key = `new-${seq}`;
    setSeq((s) => s + 1);
    return key;
  };

  const addRow = () => {
    const key = newKey();
    setRows((r) => [...r, { ...emptyRow(person), person, _key: key }]);
    setDirty((d) => ({ ...d, [key]: true }));
  };

  /** Insere uma cópia dos dados logo abaixo do índice informado. */
  const insertBelow = (index, source) => {
    const key = newKey();
    const row = { ...pick(source), person, _key: key };
    setRows((r) => [...r.slice(0, index + 1), row, ...r.slice(index + 1)]);
    setDirty((d) => ({ ...d, [key]: true }));
  };

  const changeRow = (key, next) => {
    setRows((r) => r.map((x) => x._key === key ? { ...x, ...next } : x));
    setDirty((d) => ({ ...d, [key]: true }));
  };

  const moveRow = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= rows.length) return;
    setRows((r) => {
      const next = [...r];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const deleteRow = async (row) => {
    setRows((r) => r.filter((x) => x._key !== row._key));
    if (row.id) {
      try {await base44.entities.TimeEntry.delete(row.id);} catch {/* ignore */}
    }
  };

  const save = async () => {
    const changed = rows.filter((r) => dirty[r._key]);
    if (changed.some((r) => !r.entry_date)) {
      setError("Preencha a Data em todas as linhas antes de salvar.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const creates = changed.filter((r) => !r.id).map((r) => toPayload(r, person));
      const updates = changed.filter((r) => r.id).map((r) => ({ ...toPayload(r, person), id: r.id }));
      if (creates.length) await base44.entities.TimeEntry.bulkCreate(creates);
      for (const u of updates) {
        const { id, ...data } = u;
        await base44.entities.TimeEntry.update(id, data);
      }
      const list = await base44.entities.TimeEntry.filter({ person });
      setRows(list.map((r) => ({ ...r, _key: r.id })));
      setDirty({});
    } catch (e) {
      setError(e?.message || "Não foi possível salvar os apontamentos.");
    } finally {
      setSaving(false);
    }
  };

  const totalsByDate = useMemo(() => {
    const acc = {};
    rows.forEach((r) => {
      if (!r.entry_date) return;
      acc[r.entry_date] = Math.round(((acc[r.entry_date] || 0) + rowHours(r)) * 100) / 100;
    });
    return acc;
  }, [rows]);

  const grandTotal = rows.reduce((s, r) => s + rowHours(r), 0);
  const totalSupport = rows.reduce((s, r) => s + supportHours(r), 0);
  const totalActivity = rows.reduce((s, r) => s + activityHours(r), 0);
  const dirtyCount = Object.keys(dirty).length;

  if (loading) return <p className="text-sm text-muted-foreground py-8 text-center">Carregando apontamentos...</p>;

  return (
    <div className="mx-20 space-y-10 py-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-muted-foreground">
          {rows.length} linha(s) · Atividade <span className="font-bold text-foreground">{formatHours(totalActivity)}h</span>
          {" · "}Suporte <span className="font-bold text-amber-600">{formatHours(totalSupport)}h</span>
          {" · "}Total <span className="font-bold text-primary">{formatHours(grandTotal)}h</span>
          {clipboard && <span className="ml-3 inline-flex items-center gap-1 text-xs text-primary"><Copy className="w-3 h-3" /> linha copiada</span>}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={addRow} className="inline-flex items-center gap-2 px-3 h-9 rounded-full border border-border bg-card text-sm font-semibold hover:bg-muted transition-colors">
            <Plus className="w-4 h-4" /> Nova linha
          </button>
          <button
            onClick={save}
            disabled={saving || !dirtyCount}
            className="inline-flex items-center gap-2 px-4 h-9 rounded-full bg-primary text-white text-sm font-semibold hover:bg-accent transition-colors disabled:opacity-50">
            
            <Save className="w-4 h-4" /> {saving ? "Salvando..." : `Salvar${dirtyCount ? ` (${dirtyCount})` : ""}`}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</div>
      )}
      {!error && dirtyCount > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          {dirtyCount} linha(s) com alterações não salvas — clique em <strong>Salvar</strong> para gravar.
        </div>
      )}

      <div className="flex items-start gap-2">
        {/* Trilha de ações — fora da tabela, à esquerda */}
        {rows.length > 0 &&
        <div className="shrink-0 rounded-2xl border border-border bg-card overflow-hidden">
            <div className="h-[37px] border-b border-border bg-muted/50 px-2 flex items-center text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Ações
            </div>
            {rows.map((r, i) =>
          <TimesheetRowActions
            key={r._key}
            canPaste={Boolean(clipboard)}
            canMoveUp={i > 0}
            canMoveDown={i < rows.length - 1}
            onMoveUp={() => moveRow(i, -1)}
            onMoveDown={() => moveRow(i, 1)}
            onCopy={() => setClipboard(r)}
            onPaste={() => insertBelow(i, clipboard)}
            onDuplicate={() => insertBelow(i, r)}
            onDelete={() => deleteRow(r)} />

          )}
          </div>
        }

        <div className="flex-1 min-w-0 rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full min-w-[1280px] border-collapse">
            <thead>
              <tr className="bg-muted/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                {HEADERS.map((h) =>
                <th key={h} className="border-r border-b border-border px-2 py-2 text-left whitespace-nowrap">{h}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) =>
              <TimesheetRow key={r._key} row={r} deals={deals} onChange={(next) => changeRow(r._key, next)} />
              )}
              {rows.length === 0 &&
              <tr>
                  <td colSpan={HEADERS.length} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    Nenhum apontamento. Clique em "Nova linha" para começar.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <TimesheetProof totalsByDate={totalsByDate} />
    </div>);

}