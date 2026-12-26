import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { QuoteForm } from "@/components/sections/interactive";
import { Gear } from "@/components/ui";
import { INSTAGRAM, LINKEDIN, PHONES, YOUTUBE, steps } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contato - CIMATEC jr",
  description: "Fale com a CIMATEC jr em Salvador: telefones, endereço e formulário para pedir um orçamento.",
  alternates: { canonical: "/contato" },
};
const link = "inline-flex min-h-11 items-center font-bold text-white underline decoration-white/35 decoration-2 underline-offset-4 hover:decoration-white";

export default function Contato() {
  return (
    <>
      <div className="grid pt-18 lg:grid-cols-2">
        <section aria-labelledby="titulo" className="on-navy relative overflow-hidden bg-navy px-5 py-10 text-white lg:py-14 lg:pl-[max(3rem,calc(100%-37rem))] lg:pr-14">
          <Gear className="pointer-events-none absolute -bottom-24 -left-24 size-72 animate-spin-slow text-navy-2" />
          <div className="relative">
            <h1 id="titulo" className="text-display text-white">Fale com a gente</h1>
            <dl className="mt-7 grid gap-5">
              <div><dt className="text-mist">Telefone</dt>{PHONES.map((p) => <dd key={p}><a href={`tel:+55${p.replace(/\D/g, "")}`} className={`${link} text-xl`}>{p}</a></dd>)}</div>
              <div><dt className="text-mist">Endereço</dt><dd className="mt-1 leading-normal">Av. Orlando Gomes, 1845, Piatã<br />Salvador, BA, 41301-110</dd><dd><a href="https://www.google.com/maps/search/?api=1&query=Av.+Orlando+Gomes+1845+Salvador+BA" className={link}>Abrir no mapa</a></dd></div>
              <div><dt className="text-mist">Redes</dt><dd className="flex flex-wrap gap-x-6"><a href={INSTAGRAM} className={link}>Instagram</a><a href={LINKEDIN} className={link}>LinkedIn</a><a href={YOUTUBE} className={link}>YouTube</a></dd></div>
            </dl>
          </div>
        </section>
        <section aria-labelledby="pedido" className="bg-paper px-5 py-10 lg:py-14 lg:pl-14 lg:pr-[max(3rem,calc(100%-37rem))]">
          <h2 id="pedido" className="text-title mb-5">Peça um orçamento</h2>
          <QuoteForm />
        </section>
      </div>
      <section aria-labelledby="depois" className="py-12 lg:py-16">
        <div className="wrap">
          <h2 id="depois" className="text-title mb-7">Depois do seu pedido</h2>
          <div data-progress="through"><div aria-hidden className="h-1 rounded-full bg-navy/12 max-lg:hidden"><div className="track-fill h-full rounded-full bg-red" /></div>
          <ol className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:pt-6">{steps.map((s, i) => <li key={s.title} data-reveal style={{ "--d": i } as CSSProperties} className="max-lg:border-t-3 max-lg:border-red max-lg:pt-4"><h3 className="text-sub">{i + 1}. {s.title}</h3><p className="mt-1.5 leading-normal">{s.text}</p></li>)}</ol></div>
        </div>
      </section>
    </>
  );
}
