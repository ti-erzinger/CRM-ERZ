import React from "react";
import { TIME_ACTIVITIES, rowHours, activityHours, supportHours, formatHours } from "@/lib/timesheet";

/** Uma linha da grade de apontamento de horas. */
export default function TimesheetRow({ row, deals, onChange }) {
  const set = (patch) => onChange({ ...row, ...patch });

  const selectDeal = (dealId) => {
    const d = deals.find((x) => x.id === dealId);
    set({
      deal_id: dealId,
      deal_code: d?.code || "",
      client_name: d?.company_name || row.client_name,
    });
  };

  const cell = "border-r border-border px-1 py-1 align-middle";
  const input = "w-full h-8 bg-transparent px-1.5 text-xs outline-none focus:bg-primary/5 rounded";
  const sup = supportHours(row);

  return (
    <tr className="h-10 border-b border-border hover:bg-muted/20">
      <td className={cell}>
        <input type="date" value={row.entry_date || ""} onChange={(e) => set({ entry_date: e.target.value })} className={input} />
      </td>
      <td className={`${cell} bg-emerald-50/60`}>
        <select value={row.activity || "custos"} onChange={(e) => set({ activity: e.target.value })} className={`${input} font-medium`}>
          {TIME_ACTIVITIES.map((a) => <option key={a.key} value={a.key}>{a.label}</option>)}
        </select>
      </td>
      <td className={cell}>
        <select value={row.deal_id || ""} onChange={(e) => selectDeal(e.target.value)} className={input}>
          <option value="">—</option>
          {deals.map((d) => (
            <option key={d.id} value={d.id}>{d.code || d.title}</option>
          ))}
        </select>
      </td>
      <td className={cell}>
        <input value={row.revision_layout || ""} onChange={(e) => set({ revision_layout: e.target.value })} className={`${input} text-center`} placeholder="—" />
      </td>
      <td className={cell}>
        <input value={row.revision_costs || ""} onChange={(e) => set({ revision_costs: e.target.value })} className={`${input} text-center`} placeholder="—" />
      </td>
      <td className={`${cell} bg-slate-100/70`}>
        <input value={row.client_name || ""} onChange={(e) => set({ client_name: e.target.value })} className={`${input} text-center font-medium`} placeholder="Cliente" />
      </td>
      <td className={cell}>
        <input value={row.notes || ""} onChange={(e) => set({ notes: e.target.value })} className={input} placeholder="Observações" />
      </td>
      <td className={cell}>
        <input type="time" value={row.start_time || ""} onChange={(e) => set({ start_time: e.target.value })} className={`${input} text-center`} />
      </td>
      <td className={cell}>
        <input type="time" value={row.end_time || ""} onChange={(e) => set({ end_time: e.target.value })} className={`${input} text-center`} />
      </td>
      <td className={cell}>
        <input type="number" min="0" value={row.support_internal_min ?? 0} onChange={(e) => set({ support_internal_min: Number(e.target.value) })} className={`${input} text-center`} />
      </td>
      <td className={cell}>
        <input type="number" min="0" value={row.support_external_min ?? 0} onChange={(e) => set({ support_external_min: Number(e.target.value) })} className={`${input} text-center`} />
      </td>
      <td className={`${cell} text-center text-xs font-semibold text-foreground`}>
        {formatHours(activityHours(row))}
      </td>
      <td className={`${cell} text-center text-xs ${sup ? "font-semibold text-amber-600" : "text-muted-foreground"}`}>
        {formatHours(sup)}
      </td>
      <td className="px-1 py-1 text-center text-xs font-bold text-primary bg-primary/5">
        {formatHours(rowHours(row))}
      </td>
    </tr>
  );
}