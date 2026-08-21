import React from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Linkedin } from "lucide-react";
import ErzingerMark from "@/components/ErzingerMark";

export default function Footer() {
  return (
    <footer className="bg-[#006341] text-white">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-14">
        <div className="grid md:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <ErzingerMark className="w-10 h-10" />
              <div className="font-heading font-bold text-lg tracking-tight">ERZINGER</div>
            </div>
            <p className="text-sm text-white/60 leading-relaxed">
              Impactar a vida das pessoas com cor, tecnologia e sustentabilidade.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4 text-white/90">Soluções</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link to="/solucoes" className="hover:text-white">Cabines de Pintura</Link></li>
              <li><Link to="/solucoes" className="hover:text-white">E-coat | KTL</Link></li>
              <li><Link to="/solucoes" className="hover:text-white">Robô de Pintura</Link></li>
              <li><Link to="/solucoes" className="hover:text-white">Estufas Industriais</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4 text-white/90">Empresa</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link to="/" className="hover:text-white">Sobre a Erzinger</Link></li>
              <li><Link to="/contato" className="hover:text-white">Contato</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4 text-white/90">Contato</h4>
            <ul className="space-y-3 text-sm text-white/60">
              <li className="flex items-center gap-2"><Mail className="w-4 h-4 shrink-0" /> contato@erzinger.com.br</li>
              <li className="flex items-center gap-2"><Phone className="w-4 h-4 shrink-0" /> +55 (47) 0000-0000</li>
              <li className="flex items-center gap-2"><MapPin className="w-4 h-4 shrink-0" /> Joinville, SC - Brasil</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/40">© {new Date().getFullYear()} Erzinger. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <Linkedin className="w-5 h-5 text-white/40 hover:text-white cursor-pointer" />
          </div>
        </div>
      </div>
    </footer>
  );
}