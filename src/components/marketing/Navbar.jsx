import React, { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, ArrowUpRight } from "lucide-react";
import ErzingerMark from "@/components/ErzingerMark";

const links = [
{ to: "/", label: "Início", end: true },
{ to: "/solucoes", label: "Soluções" },
{ to: "/contato", label: "Fale Conosco" }];


export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? "bg-white/90 backdrop-blur-md shadow-sm" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link to="/" className="flex items-center gap-2.5">
            <ErzingerMark className="w-10 h-10" />
            <div>
              <div className="font-heading font-bold tracking-tight leading-none text-xl text-[hsl(var(--foreground))]">ERZINGER</div>
              <div className="text-[10px] text-muted-foreground tracking-widest uppercase font-body">Tecnologia em Equipamentos de Pintura</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) =>
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
              `px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              isActive ? "text-primary" : "text-foreground/70 hover:text-foreground"}`

              }>
              
                {l.label}
              </NavLink>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/crm"
              className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-white text-sm font-semibold hover:bg-accent transition-colors">
              
              Acesso Interno
              <ArrowUpRight className="w-4 h-4 group-hover:rotate-45 transition-transform" />
            </Link>
          </div>

          <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open &&
      <div className="md:hidden bg-white border-t border-border">
          <div className="px-5 py-4 space-y-1">
            {links.map((l) =>
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
            `block px-4 py-2.5 rounded-lg text-sm font-medium ${isActive ? "bg-primary/10 text-primary" : "text-foreground/70"}`
            }>
            
                {l.label}
              </NavLink>
          )}
            <Link to="/crm" onClick={() => setOpen(false)} className="block px-4 py-2.5 rounded-lg text-sm font-semibold bg-primary text-white text-center">
              Acesso Interno
            </Link>
          </div>
        </div>
      }
    </header>);

}