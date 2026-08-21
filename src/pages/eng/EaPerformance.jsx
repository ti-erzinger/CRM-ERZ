import React from "react";
import { BarChart3, Construction } from "lucide-react";

export default function EaPerformance() {
  return (
    <div>
      <div className="px-5 lg:px-8 pt-8 pb-6 border-b border-border bg-card">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs font-bold uppercase tracking-widest text-primary">Engenharia de Aplicação</div>
          <h1 className="text-2xl lg:text-3xl font-black tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" /> Performance do time
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Lead time por responsável, volume de atividades e aderência de horas apontadas.
          </p>
        </div>
      </div>

      <div className="px-5 lg:px-8 py-16 max-w-3xl mx-auto text-center">
        <Construction className="w-12 h-12 text-primary mx-auto mb-4" />
        <h2 className="font-bold text-lg text-foreground">Indicadores em construção</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Os painéis de performance da EA serão alimentados pelo histórico de responsáveis técnicos e pelos apontamentos de horas.
        </p>
      </div>
    </div>
  );
}