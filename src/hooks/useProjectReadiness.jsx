import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { evPending, eaPending } from "@/lib/projectReadiness";

/** Carrega os Dados de Projeto da oportunidade e devolve as pendências E.V / E.A. */
export default function useProjectReadiness(dealId) {
  const [state, setState] = useState({ loading: true, evMissing: [], eaMissing: [] });

  useEffect(() => {
    let alive = true;
    Promise.all([
      base44.entities.ProjectInputData.filter({ deal_id: dealId }).catch(() => []),
      base44.entities.ProjectLine.filter({ deal_id: dealId }).catch(() => []),
      base44.entities.ProjectEquipment.filter({ deal_id: dealId }).catch(() => []),
    ]).then(([data, lines, equipments]) => {
      if (!alive) return;
      const form = data[0] || {};
      setState({ loading: false, evMissing: evPending(form, lines, equipments), eaMissing: eaPending(equipments) });
    });
    return () => { alive = false; };
  }, [dealId]);

  return state;
}