"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { areas } from "@/lib/content";
import { Arrow, Gear } from "@/components/ui";

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Catálogo dos 24 serviços, com busca. */
export function Catalog() {
  const [q, setQ] = useState("");
  const words = plain(q).split(/\s+/).filter(Boolean);
  const list = areas
    .map((a) => ({ ...a, services: a.services.filter((s) => { const t = plain(`${s.name} ${a.name} ${a.text}`); return words.every((w) => t.includes(w)); }) }))
    .filter((a) => a.services.length);
  const total = list.reduce((n, a) => n + a.services.length, 0);
  return (
    <>
      <section aria-labelledby="titulo" className="on-navy relative overflow-hidden bg-red pt-18 text-white">
        <Gear className="pointer-events-none absolute -bottom-40 -right-16 size-80 animate-spin-slow text-red-2" />
        <div className="wrap relative grid gap-6 py-10 lg:grid-cols-2 lg:items-end lg:gap-16 lg:py-14">
          <h1 id="titulo" className="text-display text-white lg:whitespace-nowrap">Soluções de engenharia <br className="max-lg:hidden" />em Salvador</h1>
          <label className="block"><span className="mb-2 block font-bold">O que você precisa?</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex.: água, plano, modelagem" className="h-12 w-full rounded-full bg-white px-5 text-navy placeholder:text-body" />
          </label>
        </div>
      </section>
      <div className="wrap py-10 lg:py-14">
        <p role="status" className="mb-6 font-bold text-navy">{total === 0 ? "Nenhum serviço encontrado. Tente outra palavra ou conte o seu caso no Contato." : total === 1 ? "1 serviço" : `${total} serviços`}</p>
        {list.map((a) => (
          <section key={a.slug} aria-labelledby={a.slug} className="group/area grid gap-5 border-t-2 border-navy/12 py-7 lg:grid-cols-[13rem_1fr_1.5fr] lg:gap-10 lg:py-9">
            <Link href={`/${a.slug}`} tabIndex={-1} aria-hidden className="relative block aspect-[16/9] self-start overflow-hidden rounded-2xl lg:aspect-[4/3]">
              <Image src={a.image} alt="" fill sizes="(min-width: 64rem) 13rem, 100vw" className="object-cover transition-[scale] duration-700 ease-out-soft group-hover/area:scale-105" />
            </Link>
            <div>
              <h2 id={a.slug} className="text-card"><Link href={`/${a.slug}`} className="decoration-2 underline-offset-4 hover:underline">{a.name}</Link></h2>
              <p className="mt-2 leading-normal">{a.text}</p>
            </div>
            <ul className="grid content-start gap-x-6 sm:grid-cols-2">
              {a.services.map((s) => (
                <li key={s.name}><Link href={s.href} className="group/s flex min-h-11 items-center justify-between gap-3 border-b-2 border-navy/8 py-2 font-bold leading-snug text-navy transition-colors hover:border-red hover:text-red">{s.name}<Arrow className="transition-transform duration-300 group-hover/s:translate-x-1" /></Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
