import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Cpu, Factory, Layers, Zap, ShieldCheck, Activity } from "lucide-react";
import { SOLUTIONS } from "@/lib/constants";

const highlights = [
  { tag: "Cabine de pintura", title: "Troca rápida de cor", desc: "Desenvolvida para facilitar a troca de cor, aumentando a eficiência do processo e a produtividade." },
  { tag: "Parceria", title: "Erzinger × GME Robotics", desc: "Nova parceria tecnológica traz inovação e promete grandes avanços em robotização de pintura no Brasil." },
  { tag: "Eletrodeposição", title: "E-coat", desc: "Recobrimento contínuo e uniforme que confere excelente resistência química à corrosão." },
  { tag: "Movimentação", title: "MOVIFLEX", desc: "A produtividade de uma linha contínua em um layout compacto para peças pesadas e de grande porte." },
];

const smartModules = [
  { icon: Activity, title: "Gestão da Produção" },
  { icon: ShieldCheck, title: "Gestão da Manutenção" },
  { icon: Layers, title: "Gestão do Processo" },
  { icon: Cpu, title: "Gestão da Qualidade" },
];

export default function Home() {
  return (
    <div className="bg-white">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#006341] text-white">
        {/* Erzinger dot texture pattern */}
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "24px 24px"
        }} />
        <div className="absolute right-0 top-0 w-1/2 h-full bg-[#00af66]/10" />
        <div className="relative max-w-7xl mx-auto px-5 lg:px-8 py-24 lg:py-40">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm text-xs font-semibold tracking-widest uppercase mb-6 font-body">
            <Sparkles className="w-3.5 h-3.5 text-[#00c389]" />
            Tecnologia em Equipamentos de Pintura
          </div>
          <h1 className="font-heading text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] max-w-4xl">
            A cor da <span className="text-[#00c389]">indústria</span> que move o futuro.
          </h1>
          <p className="mt-6 text-lg text-white/75 max-w-2xl leading-relaxed font-body">
            Soluções completas em pintura industrial — do pré-tratamento à robotização. Tecnologia, produtividade e sustentabilidade em cada projeto.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/solucoes" className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#00af66] text-white font-semibold hover:bg-[#00c389] transition-colors font-body">
              Conhecer soluções
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/contato" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/30 text-white font-semibold hover:bg-white/10 transition-colors font-body">
              Falar com especialista
            </Link>
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {highlights.map((h, i) => (
            <div key={i} className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-lg transition-all">
              <div className="text-[11px] font-bold uppercase tracking-widest text-primary mb-2">{h.tag}</div>
              <h3 className="font-bold text-lg text-foreground mb-2">{h.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{h.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PROPÓSITO */}
      <section className="bg-muted/40 border-y border-border">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-sm font-semibold uppercase tracking-widest text-primary mb-4 font-body">Nosso Propósito</div>
            <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-tight">
              Impactar a vida das pessoas com cor, tecnologia e sustentabilidade.
            </h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              A Erzinger se destaca pelas soluções completas que atendem todas as necessidades do cliente de forma personalizada — combinando engenharia de precisão, inovação e compromisso com a durabilidade.
            </p>
            <Link to="/contato" className="mt-7 inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all">
              Conheça mais <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80"
              alt="Indústria Erzinger"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
            <div className="absolute bottom-5 left-5 text-white">
              <div className="text-xs uppercase tracking-widest text-white/70">Indústria 4.0</div>
              <div className="font-bold text-xl">Linhas inteligentes</div>
            </div>
          </div>
        </div>
      </section>

      {/* SOLUÇÕES GRID */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-24">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="text-sm font-semibold uppercase tracking-widest text-primary mb-3 font-body">Soluções</div>
            <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight">Soluções para pintura industrial</h2>
          </div>
          <Link to="/solucoes" className="hidden md:inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary transition-colors">
            Ver todas <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SOLUTIONS.map((s) => (
            <Link key={s.key} to="/solucoes" className="group p-6 rounded-2xl border border-border bg-card hover:-translate-y-1 hover:shadow-xl hover:border-primary/40 transition-all">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
                <Factory className="w-5 h-5 text-primary group-hover:text-white" />
              </div>
              <h3 className="font-bold text-foreground mb-2 leading-snug">{s.label}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* SMART IN LINE */}
      <section className="bg-[#006341] text-white">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00af66]/20 text-[#00c389] text-xs font-bold tracking-widest uppercase mb-5 font-body">
                <Zap className="w-3.5 h-3.5" /> SMART IN LINE
              </div>
              <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight leading-tight">
                Linhas de pintura na era da <span className="text-[#00c389]">indústria 4.0</span>
              </h2>
              <p className="mt-5 text-white/70 leading-relaxed">
                Sensores e dispositivos eletrônicos coletam dados da linha de pintura. Os dados são transformados em informações úteis e mostrados em tempo real numa interface interativa, onde o usuário acompanha cada detalhe da linha.
              </p>
              <p className="mt-4 text-white/70">Tomar ações e reações necessárias nunca esteve tão fácil. Com as soluções da Erzinger você está a um clique de distância.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {smartModules.map((m) => (
                <div key={m.title} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                  <m.icon className="w-7 h-7 text-[#00c389] mb-3" />
                  <div className="font-semibold">{m.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-primary p-10 lg:p-16 text-white">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:42px_42px]" />
          <div className="relative">
            <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight max-w-2xl">Pronto para elevar o nível da sua linha de pintura?</h2>
            <p className="mt-4 text-white/80 max-w-xl font-body">Fale com um especialista Erzinger e descubra a solução ideal para o seu processo.</p>
            <Link to="/contato" className="mt-8 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#006341] font-bold hover:bg-[#d1e0d7] transition-colors font-body">
              Solicitar contato <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}