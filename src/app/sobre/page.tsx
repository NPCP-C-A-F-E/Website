import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Directors } from "@/components/sections/directors";
import { Gear } from "@/components/ui";
import { directors } from "@/server/site";
import { YOUTUBE, mej, mission, values, vision } from "@/lib/content";

export const metadata: Metadata = {
  title: "Sobre a CIMATEC jr - Empresa Júnior do SENAI CIMATEC",
  description: "Conheça a CIMATEC jr, empresa júnior de engenharia do SENAI CIMATEC em Salvador: quem somos, o Movimento Empresa Júnior, nossa missão e a diretoria.",
  alternates: { canonical: "/sobre" },
};
const d = (n: number) => ({ "--d": n }) as CSSProperties;
const pending = "rounded-xl border-2 border-dashed border-current/40 px-4 py-3 text-[0.9375rem]";

export default function Sobre() {
  return (
    <>
      <section aria-labelledby="titulo" data-spot className="on-navy relative overflow-hidden bg-navy">
        <div aria-hidden className="blueprint" />
        <Gear className="pointer-events-none absolute -right-24 -top-24 size-72 animate-spin-slow text-navy-2 lg:size-[26rem]" />
        <div className="wrap relative pb-12 pt-28 lg:pb-16 lg:pt-32">
          <h1 id="titulo" className="text-display text-white"><span className="hero-line"><span className="whitespace-nowrap">Somos a CIMATEC jr</span></span></h1>
          <p className="hero-rise mt-4 max-w-[36rem] text-lg leading-normal text-white">A empresa júnior de poli engenharia da Faculdade de Tecnologia SENAI CIMATEC, em Salvador.</p>
        </div>
      </section>

      <section aria-labelledby="gente-t" className="section">
        <div className="wrap grid gap-9 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div data-reveal="wipe" data-progress="through" className="drift relative aspect-[1175/800] overflow-hidden rounded-3xl"><Image src="/img/equipe-cinco.webp" alt="Cinco membros da CIMATEC jr abraçados, de camisa azul" fill sizes="(min-width: 64rem) 36rem, 100vw" className="object-cover" /></div>
          <div data-reveal>
            <h2 id="gente-t" className="text-title">Uma empresa feita por estudantes</h2>
            <p className="mt-4">Aqui, quem atende o cliente, desenvolve o projeto e cuida da gestão ainda está na graduação. Somos voluntários e aprendemos a empreender com a empresa funcionando de verdade.</p>
            <p className="mt-3">Fazemos parte do ecossistema do SENAI CIMATEC. Usamos a infraestrutura tecnológica da instituição e contamos com os orientadores da faculdade.</p>
            <Link href={YOUTUBE} className="mt-3 inline-flex min-h-11 items-center font-bold text-navy underline decoration-2 underline-offset-4 hover:text-red">Ver vídeos no YouTube</Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="mej-t" className="on-navy section relative overflow-hidden bg-navy text-white">
        <div className="wrap relative">
          <div className="grid gap-4 lg:grid-cols-2 lg:gap-16">
            <h2 id="mej-t" className="text-title text-white" data-reveal>O Movimento Empresa Júnior</h2>
            <div data-reveal style={d(1)}>
              <p>O MEJ reúne empresas geridas por estudantes de graduação. Elas são associações sem fins lucrativos, ligadas a uma instituição de ensino e orientadas por professores.</p>
              <p className="mt-3">A renda dos projetos volta para a própria empresa júnior e paga a formação de quem passa por ela.</p>
            </div>
          </div>
          <div data-progress="through" className="mt-10 lg:mt-12">
            <div aria-hidden className="h-1 rounded-full bg-white/15 max-lg:hidden"><div className="track-fill h-full rounded-full bg-white" /></div>
            <ol className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:pt-6">
              {mej.map((m, i) => <li key={m.year} data-reveal style={d(i)}><p className="text-2xl font-black leading-none tracking-tight">{m.year}</p><h3 className="mt-2 text-sub text-white">{m.title}</h3><p className="mt-1.5 text-[0.9375rem] leading-normal text-mist">{m.text}</p></li>)}
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby="mvv-t" className="section">
        <div className="wrap">
          <h2 id="mvv-t" className="text-title mb-7 lg:mb-9" data-reveal>Missão, visão e valores</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <div data-reveal className="on-navy rounded-3xl bg-red p-6 text-white lg:p-7"><h3 className="text-card text-white">Missão</h3><p className="mt-3 text-lg leading-normal">{mission}</p></div>
            <div data-reveal style={d(1)} className="rounded-3xl bg-paper p-6 lg:p-7"><h3 className="text-card">Visão</h3>{vision ? <p className="mt-3 text-lg leading-normal">{vision}</p> : <p className={`mt-3 ${pending}`}>Texto a enviar pela diretoria</p>}</div>
            <div data-reveal style={d(2)} className="rounded-3xl bg-paper p-6 lg:p-7"><h3 className="text-card">Valores</h3>{values ? <ul className="mt-3 grid gap-1 text-lg">{values.map((v) => <li key={v}>{v}</li>)}</ul> : <p className={`mt-3 ${pending}`}>Lista a enviar pela diretoria</p>}</div>
          </div>
        </div>
      </section>

      <section aria-labelledby="diretoria-t" className="section bg-paper"><Directors people={directors} /></section>
    </>
  );
}
