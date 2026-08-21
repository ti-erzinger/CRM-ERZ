import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { SOLUTIONS } from "@/lib/constants";

export default function Solutions() {
  return (
    <div className="bg-white">
      <section className="bg-foreground text-white">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-20 lg:py-28">
          <div className="text-sm font-bold uppercase tracking-widest text-primary mb-4">Soluções</div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight max-w-3xl leading-[1.05]">
            Tecnologia de ponta para pintura industrial
          </h1>
          <p className="mt-6 text-lg text-white/70 max-w-2xl">
            Da cabine à robotização — soluções completas, personalizadas e construídas sob rígidos requisitos de qualidade.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SOLUTIONS.map((s, i) => (
            <div key={s.key} className="group p-7 rounded-2xl border border-border bg-card hover:-translate-y-1 hover:shadow-xl hover:border-primary/40 transition-all">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 text-primary font-black text-xl">
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 className="font-bold text-lg text-foreground mb-2.5">{s.label}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">{s.desc}</p>
              <Link to="/contato" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2.5 transition-all">
                Saiba mais <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 lg:px-8 pb-20">
        <div className="rounded-3xl border border-border bg-muted/40 p-10 lg:p-14 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight">Diferenciais Erzinger</h2>
            <p className="mt-3 text-muted-foreground">Conciliando relação custo benefício com alto nível de comprometimento e durabilidade.</p>
          </div>
          <ul className="space-y-3">
            {["Soluções personalizadas para cada processo", "Engenharia de aplicação dedicada", "Tecnologia de auto-aprendizado em robótica", "Suporte e assistência técnica completa"].map((t) => (
              <li key={t} className="flex items-start gap-3 text-foreground">
                <span className="w-6 h-6 rounded-full bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 text-primary" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}