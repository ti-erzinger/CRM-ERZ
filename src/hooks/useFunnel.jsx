import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

/**
 * Carrega o primeiro Funnel cadastrado (ordem de criação crescente)
 * e parseia o campo `stages` (JSON string) em um array de { label, pct }.
 * Usado pelo KanbanBoard e pelo DealQuickView para funil dinâmico.
 */
export default function useFunnel() {
  const [funnel, setFunnel] = useState(null);
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    base44.entities.Funnel
      .list("created_date", 50)
      .then((list) => {
        if (!alive) return;
        // Preferencial: funil comercial "Funil de Vendas" (modelo comercial padrão);
        // fallback para o primeiro cadastrado.
        const f = (list && list.length)
          ? (list.find((x) => x.name === "Funil de Vendas") || list[0])
          : null;
        setFunnel(f);
        try {
          setStages(f ? JSON.parse(f.stages || "[]") : []);
        } catch {
          setStages([]);
        }
      })
      .catch(() => {
        if (!alive) return;
        setFunnel(null);
        setStages([]);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return { funnel, stages, loading };
}