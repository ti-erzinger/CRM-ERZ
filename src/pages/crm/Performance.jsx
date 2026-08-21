import React from "react";
import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/shared";

export default function Performance() {
  return (
    <div>
      <PageHeader
        title="Performance do time"
        subtitle="Indicadores de desempenho comercial por executivo."
        icon={BarChart3}
      />
      <div className="px-5 lg:px-8 py-20 max-w-7xl mx-auto text-center">
        <BarChart3 className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
        <h2 className="font-bold text-foreground">Em breve</h2>
        <p className="text-sm text-muted-foreground mt-1">Esta seção será tratada posteriormente.</p>
      </div>
    </div>
  );
}