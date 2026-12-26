"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Director } from "@/server/site";
import { Arrow, Gear } from "@/components/ui";

/** Carrossel da diretoria: arrasta no toque, anda pelos botões e pelo teclado. */
export function Directors({ people }: { people: Director[] }) {
  // enquanto a diretoria não é cadastrada no painel, mostra os lugares vazios
  const directors: Partial<Director>[] = people.length ? people : Array.from({ length: 5 }, () => ({}));
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const read = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    read();
    el.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { el.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, []);

  const move = (dir: 1 | -1) => {
    const el = rail.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const step = card.offsetWidth + 16;
    const at = el.scrollLeft / step;
    const next = dir === 1 ? Math.floor(at + 0.05) + 1 : Math.ceil(at - 0.05) - 1;
    el.scrollTo({ left: next * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const arrow = "grid size-11 place-items-center rounded-full text-navy ring-2 ring-inset ring-navy/20 transition-colors hover:bg-navy hover:text-white disabled:pointer-events-none disabled:opacity-35";

  return (
    <div className="wrap">
      <div className="mb-7 flex items-end justify-between gap-6 lg:mb-9">
        <h2 id="diretoria-t" className="text-title">Nossa diretoria</h2>
        <div className="flex gap-2">
          <button type="button" aria-label="Diretor anterior" disabled={edge.start} onClick={() => move(-1)} className={arrow}><Arrow className="rotate-180" /></button>
          <button type="button" aria-label="Próximo diretor" disabled={edge.end} onClick={() => move(1)} className={arrow}><Arrow /></button>
        </div>
      </div>
      <ul ref={rail} tabIndex={0} aria-label="Diretoria" className="flex snap-x snap-mandatory gap-4 overflow-x-auto rounded-3xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {directors.map((d, i) => (
          <li key={i} className="grid w-full shrink-0 snap-start overflow-hidden rounded-3xl bg-white sm:grid-cols-[13rem_1fr] md:w-[42rem]">
            <div className="relative aspect-[4/3] overflow-hidden bg-navy sm:aspect-[4/5]">
              {d.foto
                ? <Image src={d.foto} alt={d.nome ?? ""} fill sizes="(min-width: 40rem) 13rem, 100vw" className="object-cover object-top" />
                : <><Gear className="absolute -right-10 -top-10 size-36 text-navy-3" />{!d.nome && <span className="absolute bottom-4 left-5 font-bold text-white">Foto a enviar</span>}</>}
            </div>
            <div className="flex flex-col justify-center p-6 lg:p-8">
              <p className="font-bold text-red">{d.departamento || "Departamento a preencher"}</p>
              <h3 className="mt-1 text-card">{d.nome || "Nome a preencher"}</h3>
              {(d.bio || !d.nome) && <p className="mt-3 leading-normal">{d.bio || "Texto a preencher: quem é, o que estuda e o que o departamento faz."}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
