import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Spinner } from "@/components/shared";
import { parseSpecs } from "@/lib/projectData";
import useAutoSave from "@/hooks/useAutoSave";
import AutoSaveBadge from "./project-data/AutoSaveBadge";
import CostsGrid from "./CostsGrid";

/** Aba "Custos" — equipamentos vindos dos Dados de Projeto, postos operativos e custos unitários. */
export default function CostsTab({ deal, author }) {
  const [loaded, setLoaded] = useState(false);
  const [lines, setLines] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [costs, setCosts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [form, setForm] = useState(null);
  const [resp, setResp] = useState("");
  const [layout, setLayout] = useState("");

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    (async () => {
      const [eq, cs, metas, resps, inputs, lns] = await Promise.all([
        base44.entities.ProjectEquipment.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectCost.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectCostsMeta.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.OpportunityResponsible.filter({ deal_id: deal.id, discipline: "custos" }).catch(() => []),
        base44.entities.ProjectInputData.filter({ deal_id: deal.id }).catch(() => []),
        base44.entities.ProjectLine.filter({ deal_id: deal.id }).catch(() => []),
      ]);
      const sortedLines = lns.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      const lineIds = new Set(sortedLines.map((l) => l.id));
      const sortedEq = eq.filter((e) => e.line_id && lineIds.has(e.line_id)).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      setLines(sortedLines);
      setEquipments(sortedEq);
      setResp(resps.map((r) => r.responsible_name).filter(Boolean).join(", ") || "—");
      setLayout(inputs[0]?.layout_revision || "—");
      const existingMeta = metas[0] || null;
      setMeta(existingMeta);
      const baseRates = { rate_dp: 340, rate_dea: 340, rate_prod: 220, rate_painel: 220, rate_mont_ext: 300, reajuste_pct: 6, sucata_pct: 5 };
      setForm(existingMeta ? { ...baseRates, ...existingMeta } : { deal_id: deal.id, proposal_code: "", cost_date: "", eur_rate: 0, usd_rate: 0, ...baseRates });
      await syncCosts(deal.id, sortedEq, cs);
      const refreshed = await base44.entities.ProjectCost.filter({ deal_id: deal.id }).catch(() => []);
      setCosts(refreshed);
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

  if (!loaded || !form) return <Spinner label="Carregando custos..." />;

  return (
    <div className="space-y-4">
      {/* Cabeçalho/meta */}
      <div className="rounded-2xl overflow-hidden border border-border">
        <div className="bg-primary text-white px-5 py-3 grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Meta label="CLIENTE" value={deal.company_name || "—"} />
            <Meta label="PROPOSTA" value={form.proposal_code || "—"} />
            <Meta label="RESP." value={resp} />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 sm:justify-end">
            <Meta label="LAYOUT" value={layout} />
            <Meta label="DATA" value={form.cost_date ? new Date(form.cost_date + "T00:00").toLocaleDateString("pt-BR") : "—"} />
            <Meta label="EUR/BRL" value={form.eur_rate ? `R$ ${form.eur_rate.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` : "—"} />
            <Meta label="USD/BRL" value={form.usd_rate ? `R$ ${form.usd_rate.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` : "—"} />
          </div>
        </div>
        <div className="bg-card px-5 py-3 flex flex-wrap items-end gap-3 border-t border-border">
          <Field label="Proposta">
            <input value={form.proposal_code || ""} onChange={(e) => set("proposal_code", e.target.value)} className="h-9 w-44 rounded-lg border border-border bg-card px-2 text-sm" />
          </Field>
          <Field label="Data">
            <input type="date" value={form.cost_date || ""} onChange={(e) => set("cost_date", e.target.value)} className="h-9 w-40 rounded-lg border border-border bg-card px-2 text-sm" />
          </Field>
          <Field label="EUR / BRL">
            <input type="number" value={form.eur_rate ?? ""} onChange={(e) => set("eur_rate", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-28 rounded-lg border border-border bg-card px-2 text-sm" />
          </Field>
          <Field label="USD / BRL">
            <input type="number" value={form.usd_rate ?? ""} onChange={(e) => set("usd_rate", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-28 rounded-lg border border-border bg-card px-2 text-sm" />
          </Field>
          <div className="ml-auto pb-1"><AutoSaveBadge saving={saving} savedAt={savedAt} /></div>
        </div>

        {/* Valores hora — mão de obra */}
        <div className="bg-card px-5 py-3 border-t border-border">
          <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-2">Valores hora — mão de obra (R$/h)</div>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="DP">
              <input type="number" value={form.rate_dp ?? ""} onChange={(e) => set("rate_dp", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-24 rounded-lg border border-border bg-card px-2 text-sm" />
            </Field>
            <Field label="DEA">
              <input type="number" value={form.rate_dea ?? ""} onChange={(e) => set("rate_dea", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-24 rounded-lg border border-border bg-card px-2 text-sm" />
            </Field>
            <Field label="PROD">
              <input type="number" value={form.rate_prod ?? ""} onChange={(e) => set("rate_prod", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-24 rounded-lg border border-border bg-card px-2 text-sm" />
            </Field>
            <Field label="PAINEL">
              <input type="number" value={form.rate_painel ?? ""} onChange={(e) => set("rate_painel", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-24 rounded-lg border border-border bg-card px-2 text-sm" />
            </Field>
            <Field label="MONT EXT">
              <input type="number" value={form.rate_mont_ext ?? ""} onChange={(e) => set("rate_mont_ext", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-24 rounded-lg border border-border bg-card px-2 text-sm" />
            </Field>
          </div>
        </div>

        {/* Índices de reajuste — matéria-prima */}
        <div className="bg-card px-5 py-3 border-t border-border">
          <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-2">Índices — matéria-prima</div>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Reajuste (%)">
              <input type="number" value={form.reajuste_pct ?? ""} onChange={(e) => set("reajuste_pct", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-24 rounded-lg border border-border bg-card px-2 text-sm" />
            </Field>
            <Field label="Sucata / insumos (%)">
              <input type="number" value={form.sucata_pct ?? ""} onChange={(e) => set("sucata_pct", e.target.value === "" ? "" : Number(e.target.value))} className="h-9 w-32 rounded-lg border border-border bg-card px-2 text-sm" />
            </Field>
            <span className="text-xs text-muted-foreground pb-1">
              Fator aplicado à matéria-prima: ×{((1 + (Number(form.reajuste_pct) || 0) / 100) * (1 + (Number(form.sucata_pct) || 0) / 100)).toLocaleString("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
            </span>
          </div>
        </div>
      </div>

      {/* Grade de custos editável — suporta copiar/colar do Excel */}
      <CostsGrid
        lines={lines}
        equipments={equipments}
        costs={costs}
        rates={{ rate_dp: form.rate_dp, rate_dea: form.rate_dea, rate_prod: form.rate_prod, rate_painel: form.rate_painel, rate_mont_ext: form.rate_mont_ext, reajuste_pct: form.reajuste_pct, sucata_pct: form.sucata_pct }}
      />
    </div>
  );
}

/** Garante um registro de custo para cada equipamento e seus componentes marcados como custo separado. */
async function syncCosts(dealId, equipments, existing) {
  const key = (eid, comp) => `${eid}::${comp || ""}`;
  const existingMap = new Map(existing.map((c) => [key(c.equipment_id, c.component), c]));
  const expected = [];
  equipments.forEach((eq) => {
    expected.push({ equipment_id: eq.id, component: "", is_sub_item: false });
    let opt = [];
    try { opt = JSON.parse(eq.optional_items || "[]"); } catch { opt = []; }
    opt.forEach((compName) => expected.push({ equipment_id: eq.id, component: compName, is_sub_item: true }));
  });

  const expectedKeys = new Set(expected.map((r) => key(r.equipment_id, r.component)));
  for (const c of existing) {
    if (!expectedKeys.has(key(c.equipment_id, c.component))) {
      await base44.entities.ProjectCost.delete(c.id).catch(() => {});
    }
  }
  for (const r of expected) {
    if (existingMap.has(key(r.equipment_id, r.component))) continue;
    const eq = equipments.find((e) => e.id === r.equipment_id);
    let quantity = 1;
    if (r.is_sub_item) {
      const specs = parseSpecs(eq.specs);
      const n = parseFloat(specs[r.component]);
      if (Number.isFinite(n) && n > 0) quantity = n;
    }
    await base44.entities.ProjectCost.create({
      deal_id: dealId,
      equipment_id: r.equipment_id,
      component: r.component,
      is_sub_item: r.is_sub_item,
      quantity,
      posto_dp: 0, posto_dea: 0, posto_prod: 0, posto_painel: 0, posto_mont_ext: 0,
      service_cost: 0, material_cost: 0,
    });
  }
}

function Meta({ label, value }) {
  return (
    <span className="flex items-baseline gap-1.5 min-w-0">
      <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">{label}:</span>
      <span className="font-semibold truncate">{value}</span>
    </span>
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