"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui";

const links = [
  ["Início", "/"], ["Sobre nós", "/sobre"], ["Soluções", "/solucoes-de-engenharia-em-salvador"], ["Cases", "/cases"], ["Blog", "/blog"], ["Contato", "/contato"],
] as const;

/** sections: endereço da página → item do menu a que ela pertence (serviço → Soluções, artigo → Blog…). */
export function Header({ sections }: { sections: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false); // some ao descer, volta ao subir
  const path = usePathname();
  const current = links.find(([, href]) => href === path)?.[0] ?? sections[path.slice(1)];
  const quote = path === "/" || sections[path.slice(1) + "#form"] ? "#orcamento" : "/contato"; // a home e os serviços têm formulário próprio

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 6) { setAway(y > last && y > 400); last = y; }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <header className={`on-navy fixed bg-navy inset-x-0 top-0 z-50 transition-transform duration-500 ease-out-soft focus-within:translate-y-0 ${away && !open ? "-translate-y-full" : ""}`}>
      <a href="#conteudo" className="absolute left-4 top-3 z-10 -translate-y-24 rounded-full bg-white px-5 py-3 font-bold text-navy focus:translate-y-0">Ir para o conteúdo</a>
      <div className="wrap flex h-18 items-center justify-between gap-6">
        <Link href="/" onClick={() => setOpen(false)} className="shrink-0"><Image src="/img/logo-branco.png" alt="CIMATEC jr, página inicial" width={222} height={81} className="h-10 w-auto" priority /></Link>
        <nav aria-label="Principal" className="hidden items-center gap-6 lg:flex">
          {links.map(([label, href]) => (
            <Link key={label} href={href} aria-current={label === current ? (href === path ? "page" : "true") : undefined}
              className="relative py-2 text-[0.9375rem] font-semibold text-white after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-right after:scale-x-0 after:bg-white after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100 aria-[current]:after:scale-x-100">{label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Button href={quote} className="max-[420px]:hidden">Solicitar orçamento</Button>
          <button type="button" aria-expanded={open} aria-controls="menu" aria-label={open ? "Fechar menu" : "Abrir menu"} onClick={() => setOpen(!open)}
            className="grid size-11 place-items-center rounded-full text-white ring-2 ring-inset ring-white/35 lg:hidden">
            <span className="relative block h-3 w-5">
              <span className={`absolute inset-x-0 h-0.5 bg-current transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute inset-x-0 h-0.5 bg-current transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>
      <div id="menu" inert={!open} className={`absolute inset-x-0 top-18 h-[calc(100dvh-4.5rem)] overflow-y-auto bg-navy transition-[opacity,visibility] duration-300 lg:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}>
        <nav aria-label="Menu" className="wrap flex min-h-full flex-col pb-8 pt-4">
          {links.map(([label, href]) => <Link key={label} href={href} onClick={() => setOpen(false)} className="border-b border-white/15 py-3.5 text-2xl font-black tracking-tight text-white">{label}</Link>)}
          <Link href={quote} onClick={() => setOpen(false)} className="mt-auto inline-flex h-11 items-center justify-center rounded-full bg-red font-bold text-white">Solicitar orçamento</Link>
        </nav>
      </div>
    </header>
  );
}
