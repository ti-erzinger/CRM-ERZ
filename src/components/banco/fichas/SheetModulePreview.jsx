import React, { useMemo } from "react";
import { buildEquipmentModuleHtml } from "@/lib/proposalEquipmentModule";

const parseArr = (raw) => { try { return JSON.parse(raw || "[]"); } catch { return []; } };

/** Prévia do módulo do equipamento como ele aparece na proposta (dados de exemplo). */
export default function SheetModulePreview({ sheet, entries }) {
  const html = useMemo(() => {
    const models = parseArr(sheet?.models);
    const specs = {};
    (entries || []).forEach((e) => {
      specs[e.component] = e.default_answer || "[a definir]";
    });
    return buildEquipmentModuleHtml({
      equipment: {
        equipment_type: sheet?.name,
        model: models[0] || "",
        quantity: 1,
        specs: JSON.stringify(specs),
      },
      sheet,
      line: {},
      input: {},
      optionalComponents: [],
    });
  }, [sheet, entries]);

  return (
    <div>
      <p className="text-xs text-muted-foreground mb-2">
        Prévia com valores de exemplo — na proposta os campos são preenchidos com os dados do projeto.
      </p>
      <div className="proposal-doc-wrap rounded-xl border border-border">
        <div className="proposal-doc" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}