import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Spinner } from "@/components/shared";
import { fmtBRL, lineTotal, IMPOSTOS, irpjCS, precoVenda } from "@/lib/projectCosts";
import useAutoSave from "@/hooks/useAutoSave";
import AutoSaveBadge from "./project-data/AutoSaveBadge";

/** Aba "Preço de Venda" — aplica imposto, markup (inicial/final) e IRPJ+CS sobre o custo total de cada equipamento. */
export default function PricingTab({ deal }) {
  const [loaded, setLoaded] = useState(false);
  const [lines, setLines] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [costs, setCosts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [form, setForm] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    (async () => {
      const [eq, cs, metas, lns] = await Promise.all([
        base44.entities.ProjectEquipment.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectCost.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectCostsMeta.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectLine.filter({ deal_id: deal.id }).catch(() => []),
      ]);
      const sortedLines = lns.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      const lineIds = new Set(sortedLines.map((l) => l.id));
      const sortedEq = eq.filter((e) => e.line_id && lineIds.has(e.line_id)).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      setLines(sortedLines);
      setEquipments(sortedEq);
      setCosts(cs);
      const existing = metas[0] || null;
      setMeta(existing);
      const baseRates = { rate_dp: 340, rate_dea: 340, rate_prod: 220, rate_painel: 220, rate_mont_ext: 300, reajuste_pct: 6, sucata_pct: 5, pricing_state: "SP", markup_inicial: 25, markup_final: 15 };
      setForm(existing ? { ...baseRates, ...existing } : { deal_id: deal.id, proposal_code: "", cost_date: "", eur_rate: 0, usd_rate: 0, ...baseRates });
      setLoaded(true);
    })();
  }, [deal.id]);

  const persistMeta = async () => {
    const payload = { ...form, deal_id: deal.id };
    ["id", "created_date", "updated_date", "created_by_id"].forEach((k) => delete payload[k]);
    if (meta?.id) await base44.entities.ProjectCostsMeta.update(meta.id, payload);
    else setMeta(await base44.entities.ProjectCostsMeta.create(payload));
  };
  const { saving, savedAt } = useAutoSave(form, persistMeta, { enabled: !!form });

  if (!loaded || !form) return <Spinner label="Carregando preço de venda..." />;

  const rates = { rate_dp: form.rate_dp, rate_dea: form.rate_dea, rate_prod: form.rate_prod, rate_painel: form.rate_painel, rate_mont_ext: form.rate_mont_ext, reajuste_pct: form.reajuste_pct, sucata_pct: form.sucata_pct };
  const imposto = IMPOSTOS[form.pricing_state] ?? 0.20;
  const mInit = Number(form.markup_inicial) || 0;
  const mFin = Number(form.markup_final) || 0;
  const irpjInit = irpjCS(mInit);
  const irpjFin = irpjCS(mFin);

  const rows = lines.map((line) => {
    const lineEqs = equipments.filter((e) => e.line_id === line.id);
    const items = lineEqs.map((eq) => {
      const eqCosts = costs.filter((c) => c.equipment_id === eq.id);
      const custo = eqCosts.reduce((s, c) => s + lineTotal(c, rates), 0);
      const precoIni = precoVenda(custo, mInit, imposto);
      const precoFin = precoVenda(custo, mFin, imposto);
      return { eq, custo, precoIni, precoFin, desconto: precoIni - precoFin };
    });
    return { line, items };
  }).filter((r) => r.items.length > 0);

  const grandCusto = rows.reduce((s, r) => s + r.items.reduce((a, e) => a + e.custo, 0), 0);
  const grandIni = rows.reduce((s, r) => s + r.items.reduce((a, e) => a + e.precoIni, 0), 0);
  const grandFin = rows.reduce((s, r) => s + r.items.reduce((a, e) => a + e.precoFin, 0), 0);
  const grandDesc = grandIni - grandFin;

  return (
    <div className="space-y-4">
      {/* Parâmetros de precificação */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="bg-primary text-white px-5 py-3 text-sm font-semibold uppercase tracking-wider">
          Parâmetros de preço de venda
        </div>
        <div className="px-5 py-4 flex flex-wrap items-end gap-4">
          <Field label="Estado (imposto)">
            <select value={form.pricing_state || "SP"} onChange={(e) => set("pricing_state", e.target.value)} className="h-9 w-32 rounded-lg border border-border bg-card px-2 text-sm">
              {Object.keys(IMPOSTOS).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label={`Imposto (${(imposto * 100).toFixed(2)}%)`}>
            <div className="h-9 w-28 flex items-center px-2 text-sm font-semibold text-muted-foreground bg-muted/40 rounded-lg border border-border">{(imposto * 100).toFixed(2)}%</div>
          </Field>
          <Field label="Markup inicial (%)">
            <input type="number" value={form.markup_inicial ?? ""} onChange={(e) => set("markup_inicial", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-28 rounded-lg border border-border bg-card px-2 text-sm" />
          </Field>
          <Field label="Markup final (%)">
            <input type="number" value={form.markup_final ?? ""} onChange={(e) => set("markup_final", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-28 rounded-lg border border-border bg-card px-2 text-sm" />
          </Field>
          <div className="ml-auto pb-1"><AutoSaveBadge saving={saving} savedAt={savedAt} /></div>
        </div>
        <div className="px-5 py-3 border-t border-border bg-muted/30 text-xs text-muted-foreground flex flex-wrap gap-x-6 gap-y-1">
          <span>IRPJ+CS (markup inicial): <strong className="text-foreground">{(irpjInit * 100).toFixed(2)}%</strong></span>
          <span>IRPJ+CS (markup final): <strong className="text-foreground">{(irpjFin * 100).toFixed(2)}%</strong></span>
          <span>Divisor inicial: <strong className="text-foreground">{(1 - (mInit / 100 + irpjInit + imposto)).toFixed(4)}</strong></span>
          <span>Divisor final: <strong className="text-foreground">{(1 - (mFin / 100 + irpjFin + imposto)).toFixed(4)}</strong></span>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground text-sm">
          Nenhum equipamento vinculado a linhas ativas. Configure equipamentos na aba "Dados do Projeto".
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <div className="grid grid-cols-[1.6fr_140px_150px_150px_150px] gap-2 px-4 py-2.5 bg-[#465c36] text-white text-[11px] font-bold uppercase tracking-wider">
            <span>Equipamento</span>
            <span className="text-right">Custo Total</span>
            <span className="text-right">Preço Inicial (Markup {mInit}%)</span>
            <span className="text-right">Preço Final (Markup {mFin}%)</span>
            <span className="text-right">Desconto Máx.</span>
          </div>

          {rows.map(({ line, items }, li) => (
            <div key={line.id}>
              <div className="px-4 py-2 bg-primary/10 border-t border-border text-xs font-bold uppercase tracking-wider text-primary">
                {line.name || `Linha ${li + 1}`} {line.line_type ? `· ${line.line_type}` : ""}
              </div>
              {items.map(({ eq, custo, precoIni, precoFin, desconto }) => (
                <div key={eq.id} className="grid grid-cols-[1.6fr_140px_150px_150px_150px] gap-2 px-4 py-2.5 border-t border-border items-center text-sm">
                  <span className="font-medium text-foreground truncate">{eq.equipment_type}{eq.model ? ` — ${eq.model}` : ""}</span>
                  <span className="text-right text-foreground/80">{fmtBRL(custo)}</span>
                  <span className="text-right font-semibold text-foreground">{fmtBRL(precoIni)}</span>
                  <span className="text-right font-semibold text-primary">{fmtBRL(precoFin)}</span>
                  <span className="text-right text-muted-foreground">{fmtBRL(desconto)}</span>
                </div>
              ))}
            </div>
          ))}

          <div className="grid grid-cols-[1.6fr_140px_150px_150px_150px] gap-2 px-4 py-3.5 border-t-2 border-primary/30 bg-primary/5 font-bold text-sm">
            <span className="text-foreground">TOTAL GERAL</span>
            <span className="text-right text-foreground/80">{fmtBRL(grandCusto)}</span>
            <span className="text-right text-foreground">{fmtBRL(grandIni)}</span>
            <span className="text-right text-primary">{fmtBRL(grandFin)}</span>
            <span className="text-right text-muted-foreground">{fmtBRL(grandDesc)}</span>
          </div>
        </div>
      )}

      <p className="text-[11px] text-muted-foreground px-1">
        Preço = custo ÷ (1 − (imposto + IRPJ+CS + markup)). IRPJ+CS = (markup ÷ 0,66) − markup. Montagem externa (MONT EXT) não está inclusa neste preço.
      </p>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{label}</label>
      {children}
    </div>
  );
}