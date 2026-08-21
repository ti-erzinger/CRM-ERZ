import React, { useState } from "react";
import { CheckCircle2, Send, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { SOLUTIONS } from "@/lib/constants";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", interest: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await base44.entities.Lead.create({
        name: form.name,
        email: form.email,
        phone: form.phone,
        company: form.company,
        interest: form.interest,
        message: form.message,
        source: "Site Erzinger",
        status: "novo",
      });
      setSuccess(true);
      setForm({ name: "", email: "", phone: "", company: "", interest: "", message: "" });
    } catch (err) {
      setError("Não foi possível enviar. Tente novamente em instantes.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-5 py-20">
        <div className="max-w-md text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-9 h-9 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-black tracking-tight">Recebemos seu contato!</h1>
          <p className="mt-3 text-muted-foreground">Obrigado pelo interesse. Nossa equipe comercial entrará em contato em breve para entender sua necessidade.</p>
          <button
            onClick={() => setSuccess(false)}
            className="mt-8 px-6 py-3 rounded-full bg-foreground text-white font-semibold hover:bg-primary transition-colors"
          >
            Enviar outra mensagem
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="bg-foreground text-white">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-20 lg:py-28">
          <div className="text-sm font-bold uppercase tracking-widest text-primary mb-4">Fale Conosco</div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight max-w-3xl leading-[1.05]">
            Vamos conversar sobre o seu projeto
          </h1>
          <p className="mt-6 text-lg text-white/70 max-w-2xl">
            Preencha o formulário e nossa equipe comercial entrará em contato. Seu pedido vira um lead no nosso CRM imediatamente.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-24">
        <div className="grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h2 className="text-xl font-bold mb-2">Por que falar com a Erzinger?</h2>
              <p className="text-muted-foreground leading-relaxed text-sm">
                Mais de décadas de experiência em sistemas de pintura industrial, com engenharia dedicada e soluções sob medida.
              </p>
            </div>
            <div className="space-y-4">
              {[
                { t: "Resposta rápida", d: "Atendimento comercial em até 1 dia útil." },
                { t: "Engenharia de aplicação", d: "Especialistas que entendem seu processo." },
                { t: "Soluções completas", d: "Do pré-tratamento à robotização, tudo integrado." },
              ].map((x) => (
                <div key={x.t} className="flex gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{x.t}</div>
                    <div className="text-sm text-muted-foreground">{x.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="rounded-3xl border border-border bg-card p-7 lg:p-9 space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Nome*" value={form.name} onChange={set("name")} required placeholder="Seu nome" />
                <Field label="Email*" type="email" value={form.email} onChange={set("email")} required placeholder="voce@empresa.com" />
                <Field label="Telefone" value={form.phone} onChange={set("phone")} placeholder="(00) 0000-0000" />
                <Field label="Empresa" value={form.company} onChange={set("company")} placeholder="Nome da empresa" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Solução de interesse</label>
                <select
                  value={form.interest}
                  onChange={set("interest")}
                  className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Selecione...</option>
                  {SOLUTIONS.map((s) => (
                    <option key={s.key} value={s.label}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Mensagem</label>
                <textarea
                  value={form.message}
                  onChange={set("message")}
                  rows={4}
                  placeholder="Conte sobre seu projeto ou necessidade..."
                  className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-primary text-white font-bold hover:bg-orange-600 transition-colors disabled:opacity-60"
              >
                {submitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Enviando...</>
                ) : (
                  <>Enviar solicitação <Send className="w-4 h-4" /></>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5">{label}</label>
      <input
        {...props}
        className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  );
}