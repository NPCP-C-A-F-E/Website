import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Banner } from "@/components/sections/banner";
import { Areas, Partners, QuoteForm, Quotes } from "@/components/sections/interactive";
import { Counter, Gear, LitText } from "@/components/ui";
import { INSTAGRAM, LINKEDIN, PHONES, areas } from "@/lib/content";
import { banner, partners, quotes } from "@/server/site";

const jsonLd = {
  "@context": "https://schema.org", "@type": "Organization", name: "CIMATEC jr", url: "https://cimatecjr.com.br/", logo: "https://cimatecjr.com.br/img/logo.png", sameAs: [INSTAGRAM, LINKEDIN],
  address: { "@type": "PostalAddress", streetAddress: "Av. Orlando Gomes, 1845, Piatã", addressLocality: "Salvador", addressRegion: "BA", postalCode: "41301-110", addressCountry: "BR" },
};
const d = (n: number) => ({ "--d": n }) as CSSProperties;

const total = areas.reduce((n, a) => n + a.services.length, 0);
const reasons = [
  { title: "Preço abaixo do mercado", text: "Não temos fins lucrativos e os membros são voluntários. Isso reduz o valor de cada serviço.", look: "bg-navy" },
  { title: "Orientadores da faculdade", text: "Eles apoiam as equipes nos projetos.", look: "bg-red" },
  { title: "Projeto sob medida", text: "Cada solução parte de um diagnóstico do seu pedido.", look: "bg-paper", light: true },
];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Banner items={banner} />

      <section id="quem-somos" aria-labelledby="quem-t" className="section">
        <div className="wrap">
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            <h2 id="quem-t" className="text-sub text-red">Quem somos</h2>
            <Link href="/sobre" className="inline-flex min-h-11 items-center font-bold text-navy underline decoration-2 underline-offset-4 hover:text-red">Conhecer a CIMATEC jr</Link>
          </div>
          <LitText className="mt-2 max-w-4xl text-[clamp(1.375rem,2.2vw,1.875rem)] font-extrabold leading-[1.25] tracking-[-0.02em] text-navy" text="Estudantes do SENAI CIMATEC que fazem projetos de engenharia para clientes reais, com o apoio dos orientadores da faculdade." />
          <dl className="mt-7 grid grid-cols-3 gap-4 lg:mt-9 lg:gap-8">
            {([["+150", "projetos realizados"], ["6", "áreas de atuação"], [`${total}`, "serviços no catálogo"]]).map(([n, t]) => (
              <div key={t} className="flex flex-col-reverse justify-end gap-x-4 gap-y-1.5 border-t-2 border-navy/12 pt-4 md:flex-row-reverse md:items-center">
                <dt className="leading-snug md:max-w-28">{t}</dt>
                <dd className="text-[clamp(1.875rem,4.4vw,3.5rem)] font-black leading-none tracking-[-0.04em] text-navy"><Counter value={n} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="solucoes" aria-labelledby="sol-t" className="section bg-paper">
        <div className="wrap">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 lg:mb-9"><h2 id="sol-t" className="text-title" data-reveal>Seis áreas da engenharia</h2><Link href="/solucoes-de-engenharia-em-salvador" className="inline-flex min-h-11 items-center font-bold text-navy underline decoration-2 underline-offset-4 hover:text-red">Ver os {total} serviços</Link></div>
          <div data-reveal><Areas /></div>
        </div>
      </section>

      <section id="diferenciais" aria-labelledby="dif-t" className="section">
        <div className="wrap">
          <h2 id="dif-t" className="text-title mb-7 lg:mb-9" data-reveal>Por que uma empresa júnior</h2>
          <div className="grid gap-3 lg:grid-cols-[5fr_7fr]">
            <div data-reveal="wipe" className="relative aspect-[4/3] overflow-hidden rounded-3xl md:aspect-[2/1] lg:aspect-auto lg:min-h-[29rem]"><Image src="/img/obra.webp" alt="Membro de capacete branco segura a planta de um projeto em uma obra" fill sizes="(min-width: 64rem) 40vw, 100vw" className="object-cover object-[50%_38%] md:max-lg:object-[50%_18%]" /></div>
            <ul className="grid gap-3 lg:grid-rows-3">
              {reasons.map((r, i) => (
                <li key={r.title} data-reveal data-spot style={d(i)} className={`spot grid content-center gap-x-6 gap-y-2 rounded-3xl p-6 lg:p-7 min-[75rem]:grid-cols-[19rem_1fr] min-[75rem]:items-center ${r.look}`}>
                  <h3 className={`text-card ${r.light ? "" : "text-white"}`}>{r.title}</h3>
                  <p className={`leading-normal ${r.light ? "" : "text-white"}`}>{r.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {quotes.length > 0 && <section id="depoimentos" aria-labelledby="dep-t" className="section">
        <div className="wrap"><h2 id="dep-t" className="text-title mb-7 lg:mb-9" data-reveal>O que os clientes contam</h2><Quotes quotes={quotes} /></div>
      </section>}

      <section id="orcamento" aria-labelledby="orc-t" className="on-navy section relative scroll-mt-14 overflow-hidden bg-red">
        <Gear className="pointer-events-none absolute -bottom-32 -left-28 size-80 animate-spin-slow text-red-2" />
        <div className="wrap relative grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <div data-reveal>
            <h2 id="orc-t" className="text-title text-white">Conte o que você precisa</h2>
            <p className="mt-3 max-w-md text-lg leading-normal text-white">Escolha a área e descreva o projeto. A equipe responde com um orçamento.</p>
            <p className="mt-6 font-bold text-white">Prefere ligar?</p>
            <p className="flex flex-wrap gap-x-6">{PHONES.map((p) => <a key={p} href={`tel:+55${p.replace(/\D/g, "")}`} className="inline-flex min-h-11 items-center text-xl font-extrabold text-white underline decoration-white/40 decoration-2 underline-offset-4 hover:decoration-white">{p}</a>)}</p>
          </div>
          <QuoteForm />
        </div>
      </section>

      {partners.length > 0 && <section aria-label="Parceiros" className="overflow-hidden bg-paper py-8 lg:py-9"><Partners partners={partners} /></section>}
    </>
  );
}
