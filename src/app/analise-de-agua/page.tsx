import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { QuoteForm } from "@/components/interactive";
import { Button, Gear } from "@/components/ui";
import { LIVE, steps, waterFaq } from "@/lib/content";

export const metadata: Metadata = {
  title: "Análise de Água em Salvador - CIMATEC Jr", // igual ao atual: é a página de serviço com mais cliques
  description: "Análise de água para consumo, poço, piscina e processo industrial em Salvador. Você recebe relatório e laudo técnico. Solicite um orçamento.",
  alternates: { canonical: "/analise-de-agua" },
};

const jsonLd = [
  { "@context": "https://schema.org", "@type": "Service", name: "Análise de Água", areaServed: "Salvador, BA", provider: { "@type": "Organization", name: "CIMATEC jr", url: LIVE } },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: waterFaq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
];
const d = (n: number) => ({ "--d": n }) as CSSProperties;

const uses = [
  ["Em casa", "Para saber se a água do consumo diário ou do poço é segura."],
  ["Na indústria", "Quando a água é matéria-prima ou passa pelo resfriamento e pela limpeza da planta."],
  ["Em piscinas", "Onde há contato direto das pessoas com a água."],
  ["Em um negócio novo", "Para criar ou regularizar a empresa com dados confiáveis."],
];
const tests = [
  ["Físico-químicas", "pH, dureza, cloro e sais dissolvidos"],
  ["Microbiológicas", "Bactérias e coliformes"],
  ["Inorgânicas e orgânicas", "Metais, produtos tóxicos e compostos voláteis"],
];
const receive = [
  ["Relatório final", "Resultados comparados com a norma, métodos usados e limites de quantificação."],
  ["Laudo técnico", "Com o apoio de laboratórios credenciados."],
  ["Avaliação de tratamento", "Indica se a água precisa ser tratada para o uso que você faz."],
];

export default function AnaliseDeAgua() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section aria-labelledby="titulo" className="on-navy relative overflow-hidden bg-navy">
        <Gear className="pointer-events-none absolute -left-40 bottom-[-14rem] size-[24rem] animate-spin-slow text-navy-2" />
        <div className="wrap relative grid gap-8 pb-12 pt-24 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:pb-16 lg:pt-28">
          <div>
          <Link href="/quimica-ambiental-e-alimentos" className="hero-rise inline-flex min-h-11 items-center font-bold text-mist underline decoration-white/30 underline-offset-4 hover:text-white">Química, Ambiental e Alimentos</Link>
          <h1 id="titulo" className="mt-1 text-display text-white"><span className="hero-line"><span className="whitespace-nowrap">Análise de Água</span></span></h1>
            <div className="hero-rise mt-4 flex flex-col gap-6">
            <p className="text-lg leading-normal text-white">Saiba se a água que você bebe ou usa na produção está dentro da norma. Atendemos em Salvador e entregamos relatório final e laudo técnico.</p>
            <div className="flex flex-wrap gap-3"><Button href="#orcamento" arrow>Solicitar orçamento</Button><Button href="#entrega" look="ghost">O que você recebe</Button></div>
            </div>
          </div>
          <div data-progress="through" className="drift relative aspect-[4/3] overflow-hidden rounded-3xl lg:aspect-[16/9]"><Image src="/img/coleta-agua.webp" alt="Pessoa com luvas azuis coleta uma amostra de água em um tubo de ensaio" fill priority quality={85} sizes="(min-width: 64rem) 55vw, 100vw" className="object-cover object-[50%_75%]" /></div>
        </div>
      </section>

      <section aria-labelledby="uso-t" className="section">
        <div className="wrap grid gap-9 lg:grid-cols-2 lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="uso-t" className="text-title" data-reveal>Quando analisar a água</h2>
            <div data-reveal="wipe" data-progress="through" className="drift relative mt-6 aspect-[16/10] overflow-hidden rounded-3xl lg:mt-8"><Image src="/img/laboratorio.webp" alt="Dois membros de jaleco e óculos de proteção analisam uma amostra no laboratório" fill sizes="(min-width: 64rem) 50vw, 100vw" className="object-cover" /></div>
          </div>
          <ul>
            {uses.map(([t, x]) => <li key={t} data-reveal className="border-t-2 border-navy/12 py-5 last:border-b-2 lg:py-6"><h3 className="text-card">{t}</h3><p className="mt-1.5 max-w-md leading-normal">{x}</p></li>)}
          </ul>
        </div>
      </section>

      <section id="entrega" aria-labelledby="ent-t" className="section bg-paper">
        <div className="wrap">
          <h2 id="ent-t" className="text-title mb-7 lg:mb-9" data-reveal>O que você recebe</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {receive.map(([t, x], i) => <div key={t} data-reveal data-spot style={d(i)} className={`spot rounded-3xl p-6 lg:p-7 ${["bg-navy text-white", "bg-red text-white", "bg-white"][i]}`}><h3 className={`text-card ${i < 2 ? "text-white" : ""}`}>{t}</h3><p className="mt-3 leading-normal">{x}</p></div>)}
          </div>
          <h3 className="text-sub mb-4 mt-10" data-reveal>Análises possíveis</h3>
          <dl>{tests.map(([t, x], i) => <div key={t} data-reveal style={d(i)} className="grid gap-1 border-t-2 border-navy/12 py-3.5 last:border-b-2 md:grid-cols-2 md:items-baseline md:gap-8"><dt className="font-black tracking-tight text-navy">{t}</dt><dd>{x}</dd></div>)}</dl>
        </div>
      </section>

      <section aria-labelledby="etapas-t" className="section">
        <div className="wrap">
          <h2 id="etapas-t" className="text-title mb-8 lg:mb-10" data-reveal>Quatro etapas até o laudo</h2>
          <div data-progress="through" className="relative">
            <div aria-hidden className="absolute inset-x-0 top-0 h-1 rounded-full bg-navy/12 max-lg:hidden"><div className="track-fill h-full rounded-full bg-red" /></div>
            <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:pt-7">
              {steps.map((st, i) => <li key={st.title} data-reveal style={d(i)}><span aria-hidden className="text-[clamp(2rem,3vw,2.75rem)] font-black leading-none tracking-[-0.05em] text-red">{i + 1}</span><h3 className="text-sub mt-2">{st.title}</h3><p className="mt-2 leading-normal">{st.text}</p></li>)}
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-t" className="section bg-paper">
        <div className="wrap grid gap-7 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start"><h2 id="faq-t" className="text-title" data-reveal>Dúvidas comuns</h2><p className="mt-3 leading-normal">No blog, explicamos por que controlar a qualidade da água.</p><Link href={`/a-importancia-da-analise-de-agua`} className="mt-2 inline-flex min-h-11 items-center font-bold text-navy underline decoration-2 underline-offset-4 hover:text-red">Ler o artigo</Link></div>
          <div>
            {waterFaq.map((f, i) => (
              <details key={f.q} open={i === 0} className="group border-t-2 border-navy/12 last:border-b-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-extrabold leading-snug text-navy [&::-webkit-details-marker]:hidden">{f.q}
                  <span aria-hidden className="relative size-5 shrink-0"><span className="absolute inset-x-0 top-2 h-1 rounded-full bg-red" /><span className="absolute inset-x-0 top-2 h-1 rotate-90 rounded-full bg-red transition-transform duration-300 group-open:rotate-0" /></span></summary>
                <p className="max-w-2xl pb-5 leading-normal">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="orcamento" aria-labelledby="orc-t" className="on-navy section bg-red">
        <div className="wrap grid gap-9 lg:grid-cols-2 lg:gap-16">
          <div><h2 id="orc-t" className="text-title text-white" data-reveal>Peça o orçamento da análise</h2><p className="mt-4 max-w-md text-lg leading-normal text-white">O pedido vai para a equipe de Química, Ambiental e Alimentos. Para adiantar a resposta, conte de onde vem a água e para que ela é usada.</p></div>
          <QuoteForm service={{ name: "Análise de Água", nucleo: "NPQ", question: "De onde vem a água e para que ela é usada?" }} />
        </div>
      </section>
    </>
  );
}
