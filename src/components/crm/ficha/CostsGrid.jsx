import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { POSTOS, fmtBRL, lineTotal, grandTotal, laborCost, adjustedMaterial } from "@/lib/projectCosts";
import { parseSpecs } from "@/lib/projectData";
import CostLineHeader from "./CostLineHeader";

const COLS = "grid-cols-[1.5fr_48px_repeat(5,52px)_96px_96px_108px_96px_108px]";
// Colunas editáveis na ordem em que aparecem na grade (após o rótulo).
const EDITABLE_COLS = ["quantity", ...POSTOS.map((p) => p.key), "service_cost", "material_cost"];
// Colunas editáveis antes e depois da coluna calculada de mão de obra.
const PRE_COLS = ["quantity", ...POSTOS.map((p) => p.key)];
const POST_COLS = ["service_cost", "material_cost"];

const cellClass = (col) =>
  col === "quantity" || col.startsWith("posto_")
    ? "h-8 w-full rounded-md border border-border bg-card px-1 text-xs text-center focus:border-primary focus:ring-1 focus:ring-primary/30"
    : "h-8 w-full rounded-md border border-border bg-card px-1.5 text-xs text-right focus:border-primary focus:ring-1 focus:ring-primary/30";

// Parse tolerante a valores copiados do Excel: remove símbolos de moeda (R$, $, etc.),
// espaços e sufixos, e interpreta separadores pt-BR (1.234,56) ou en-US (1,234.56).
const parseNum = (raw) => {
  let t = (raw ?? "").toString().trim();
  if (!t) return "";
  t = t.replace(/[^0-9.,-]/g, "");
  if (!t || t === "-" || t === "." || t === ",") return "";
  if (t.includes(".") && t.includes(",")) {
    // pt-BR: ponto = milhar, vírgula = decimal
    t = t.replace(/\./g, "").replace(",", ".");
  } else if (t.includes(",")) {
    t = t.replace(",", ".");
  }
  const n = Number(t);
  return Number.isNaN(n) ? "" : n;
};

/** Grade editável de custos com suporte a copiar/colar do Excel. */
export default function CostsGrid({ lines, equipments, costs, rates }) {
  // Lista plana de linhas editáveis, preservando a ordem visual (linha > equipamento > sub-itens).
  const rows = useMemo(() => {
    const out = [];
    lines.forEach((line) => {
      const lineEqs = equipments.filter((e) => e.line_id === line.id);
      lineEqs.forEach((eq) => {
        const parent = costs.find((c) => c.equipment_id === eq.id && !c.is_sub_item);
        const subs = costs
          .filter((c) => c.equipment_id === eq.id && c.is_sub_item)
          .sort((a, b) => (a.created_date > b.created_date ? 1 : -1));
        if (parent) out.push({ cost: parent, label: eq.equipment_type, indent: false, eq });
        subs.forEach((s) =>
          out.push({ cost: s, label: `${s.component}${qtyLabel(eq, s.component)}`, indent: true, eq })
        );
      });
    });
    return out;
  }, [lines, equipments, costs]);

  // Estado de edição — cópia mutável dos registros de custo, indexada por id.
  const [draft, setDraft] = useState(() => indexById(costs));
  const draftRef = useRef(draft);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  // Re-sincroniza quando o conjunto de registros muda (ex.: nova carga após syncCosts).
  const idsKey = costs.map((c) => c.id).join("|");
  useEffect(() => {
    setDraft(indexById(costs));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  const focusedRef = useRef({ row: 0, col: 0 });

  // Salvamento debounced dos registros alterados.
  const dirtyRef = useRef(new Set());
  const saveTimerRef = useRef(null);
  const flushSave = useCallback(async () => {
    const ids = [...dirtyRef.current];
    dirtyRef.current.clear();
    await Promise.all(
      ids.map(async (id) => {
        const rec = draftRef.current[id];
        if (!rec) return;
        const payload = { ...rec };
        ["id", "created_date", "updated_date", "created_by_id", "deal_id"].forEach((k) => delete payload[k]);
        await base44.entities.ProjectCost.update(id, payload).catch(() => {});
      })
    );
  }, []);
  const scheduleSave = useCallback((ids) => {
    ids.forEach((id) => dirtyRef.current.add(id));
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(flushSave, 400);
  }, [flushSave]);

  const setCell = useCallback((id, col, value) => {
    setDraft((d) => ({ ...d, [id]: { ...d[id], [col]: value } }));
    scheduleSave([id]);
  }, [scheduleSave]);

  // Colar do Excel: preenche um bloco a partir da célula focada.
  const handlePaste = useCallback(
    (e) => {
      const focused = focusedRef.current;
      if (!focused) return;
      const text = e.clipboardData?.getData("text/plain") || "";
      if (!text) return;
      e.preventDefault();
      const pastedRows = text.split(/\r?\n/).filter((r) => r.trim() !== "");
      if (!pastedRows.length) return;

      const next = { ...draftRef.current };
      const dirty = new Set();
      pastedRows.forEach((row, r) => {
        const cells = row.split("\t");
        cells.forEach((cell, c) => {
          const targetRow = rows[focused.row + r];
          if (!targetRow) return;
          const targetCol = EDITABLE_COLS[focused.col + c];
          if (!targetCol) return;
          const id = targetRow.cost.id;
          next[id] = { ...next[id], [targetCol]: parseNum(cell) };
          dirty.add(id);
        });
      });
      if (dirty.size) {
        setDraft(next);
        scheduleSave([...dirty]);
      }
    },
    [rows, scheduleSave]
  );

  const grand = useMemo(() => grandTotal(rows.map((r) => draft[r.cost.id] || r.cost), rates), [rows, draft, rates]);

  if (lines.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-10">
        Nenhuma linha cadastrada. Crie linhas e equipamentos na aba "Dados do Projeto".
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card overflow-x-auto" onPaste={handlePaste}>
      {/* Cabeçalho */}
      <div className={`grid ${COLS} gap-1 px-3 py-2.5 bg-[#465c36] text-white text-[11px] font-bold uppercase tracking-wider`}>
        <span>Equipamento / Item</span>
        <span className="text-center">Qtd</span>
        {POSTOS.map((p) => (
          <span key={p.key} className="text-center" title={p.label}>{p.label}</span>
        ))}
        <span className="text-right">Serviço (R$)</span>
        <span className="text-right">Material (R$)</span>
        <span className="text-right" title="Material × quantidade × (1 + reajuste%) × (1 + sucata%)">Mat. c/ Reaj. (R$)</span>
        <span className="text-right" title="Mão de obra (horas × valor hora)">M.O. (R$)</span>
        <span className="text-right">Total (R$)</span>
      </div>

      {lines.map((line, i) => {
        const lineEqs = equipments.filter((e) => e.line_id === line.id);
        const lineRows = rows.filter((r) => lineEqs.some((e) => e.id === r.cost.equipment_id));
        return (
          <div key={line.id}>
            <CostLineHeader line={line} index={i} />
            {lineEqs.length === 0 ? (
              <p className="px-3 py-2 text-xs text-muted-foreground">Sem equipamentos nesta linha.</p>
            ) : (
              lineRows.map((row) => {
                const absoluteIdx = rows.indexOf(row);
                const rec = draft[row.cost.id] || row.cost;
                const labor = laborCost(rec, rates);
                const matReaj = adjustedMaterial(rec, rates);
                const total = lineTotal(rec, rates);
                return (
                  <div
                    key={row.cost.id}
                    className={`grid ${COLS} gap-1 px-3 py-2 border-t border-border items-center text-xs ${row.indent ? "bg-muted/25 pl-7" : ""}`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      {row.indent && <span className="text-muted-foreground">↳</span>}
                      <span className={`truncate ${row.indent ? "text-muted-foreground" : "font-semibold text-foreground"}`}>{row.label}</span>
                    </div>
                    {PRE_COLS.map((col) => {
                      const colIdx = EDITABLE_COLS.indexOf(col);
                      return (
                        <input
                          key={col}
                          type="number"
                          value={rec[col] ?? ""}
                          onFocus={() => (focusedRef.current = { row: absoluteIdx, col: colIdx })}
                          onChange={(e) => setCell(row.cost.id, col, e.target.value === "" ? "" : Number(e.target.value))}
                          className={cellClass(col)}
                        />
                      );
                    })}
                    {POST_COLS.map((col) => {
                      const colIdx = EDITABLE_COLS.indexOf(col);
                      return (
                        <MoneyCell
                          key={col}
                          value={rec[col]}
                          onFocus={() => (focusedRef.current = { row: absoluteIdx, col: colIdx })}
                          onChange={(v) => setCell(row.cost.id, col, v)}
                        />
                      );
                    })}
                    <div className="text-right text-foreground/80 pr-1" title="Material × qtd × (1 + reajuste%) × (1 + sucata%)">{fmtBRL(matReaj)}</div>
                    <div className="text-right text-foreground/80 pr-1" title="Mão de obra (DP/DEA/PROD/PAINEL × valor hora)">{fmtBRL(labor)}</div>
                    <div className="text-right font-bold text-foreground pr-1">{fmtBRL(total)}</div>
                  </div>
                );
              })
            )}
          </div>
        );
      })}

      {/* Total geral */}
      <div className={`grid ${COLS} gap-1 px-3 py-3 border-t-2 border-primary/30 bg-primary/5 font-bold text-sm`}>
        <span className="text-foreground">TOTAL GERAL</span>
        <span />
        {POSTOS.map((p) => <span key={p.key} />)}
        <span /><span /><span /><span />
        <span className="text-right text-primary pr-1">{fmtBRL(grand)}</span>
      </div>

      <p className="px-3 py-2 text-[11px] text-muted-foreground border-t border-border">
        Dica: copie um intervalo do Excel e cole em qualquer célula — os valores preenchem a grade a partir da célula selecionada.<br />
        Total = mão de obra (horas de DP/DEA/PROD/PAINEL × valor hora) + serviço + matéria-prima × (1 + reajuste%) × (1 + sucata%). MONT EXT é calculado à parte.
      </p>
    </div>
  );
}

function MoneyCell({ value, onFocus, onChange }) {
  const [focused, setFocused] = useState(false);
  const num = Number(value);
  const hasValue = value !== "" && value !== null && value !== undefined && !Number.isNaN(num);
  const display = hasValue ? num.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "";
  return (
    <div className="relative">
      <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground pointer-events-none">R$</span>
      <input
        type="text"
        inputMode="decimal"
        value={focused ? (hasValue ? String(value) : "") : display}
        onFocus={(e) => { setFocused(true); onFocus(); setTimeout(() => e.target.select(), 0); }}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(parseNum(e.target.value))}
        className="h-8 w-full rounded-md border border-border bg-card pl-6 pr-1.5 text-xs text-right focus:border-primary focus:ring-1 focus:ring-primary/30"
      />
    </div>
  );
}

function indexById(costs) {
  const m = {};
  costs.forEach((c) => { m[c.id] = { ...c }; });
  return m;
}

function qtyLabel(eq, component) {
  const specs = parseSpecs(eq.specs);
  const n = parseFloat(specs[component]);
  return Number.isFinite(n) && n > 0 ? ` · ${n} und` : "";
}