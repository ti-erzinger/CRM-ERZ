import React, { useEffect, useState } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { formatCurrency } from "@/lib/constants";

function parseIds(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(String);
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

export default function ProductsSection({ deal, onUpdated }) {
  const [products, setProducts] = useState(null);
  const [ids, setIds] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.ProductService
      .list("-updated_date", 200)
      .then((list) => setProducts(list || []))
      .catch(() => setProducts([]));
  }, []);

  useEffect(() => {
    setIds(parseIds(deal.products));
  }, [deal.products]);

  const ready = Array.isArray(products);
  const linked = ready ? products.filter((p) => ids.includes(String(p.id))) : [];
  const available = ready ? products.filter((p) => !ids.includes(String(p.id))) : [];

  const persist = async (newIds) => {
    setSaving(true);
    try {
      await base44.entities.Deal.update(deal.id, { products: JSON.stringify(newIds) });
      onUpdated?.();
    } finally {
      setSaving(false);
    }
  };

  const addProduct = (pid) => {
    if (!pid) return;
    const next = [...ids, String(pid)];
    setIds(next);
    setPickerOpen(false);
    persist(next);
  };

  const removeProduct = (pid) => {
    const next = ids.filter((x) => x !== String(pid));
    setIds(next);
    persist(next);
  };

  return (
    <div className="space-y-0.5">
      {!ready && (
        <div className="flex items-center gap-1.5 py-1 text-xs text-muted-foreground/70">
          <Loader2 className="w-3 h-3 animate-spin" /> Carregando catálogo...
        </div>
      )}

      {ready && linked.length === 0 && !saving && (
        <div className="text-xs text-muted-foreground/70 py-1.5">Nenhum produto vinculado</div>
      )}

      {linked.map((p) => (
        <div
          key={p.id}
          className="flex items-center gap-2 py-1.5 border-b border-border/60 last:border-0"
        >
          <span className="flex-1 min-w-0 text-sm text-foreground truncate">{p.name}</span>
          <span className="text-xs text-muted-foreground shrink-0">
            {p.price != null ? formatCurrency(p.price) : "—"}
          </span>
          <button
            onClick={() => removeProduct(p.id)}
            className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-muted transition-colors"
            title="Desvincular produto"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}

      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={() => setPickerOpen((o) => !o)}
          disabled={saving}
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline disabled:opacity-60"
        >
          <Plus className="w-3.5 h-3.5" /> Adicionar produto
        </button>
        {saving && <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />}
      </div>

      {pickerOpen && ready && (
        <select
          autoFocus
          value=""
          onChange={(e) => addProduct(e.target.value)}
          onBlur={() => setPickerOpen(false)}
          className="w-full h-9 px-2 rounded-lg border border-border bg-white text-xs font-body text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="">Selecione um produto...</option>
          {available.length === 0 && <option value="" disabled>Catálogo sem opções disponíveis</option>}
          {available.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
              {p.price != null ? ` — ${formatCurrency(p.price)}` : ""}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}