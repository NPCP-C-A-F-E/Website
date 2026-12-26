"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { areas } from "@/lib/content";
import type { Partner, Quote } from "@/server/site";
import { Arrow, buttonClass } from "@/components/ui";

/** Seis faixas de foto; a escolhida abre. Mouse, toque e teclado. */
export function Areas() {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-2 lg:h-[28rem] lg:flex-row lg:gap-3">
      {areas.map((a, i) => {
        const on = i === active;
        return (
          <article key={a.slug} id={a.slug} onPointerMove={(e) => { if (!on && e.pointerType === "mouse" && window.innerWidth >= 1024) setActive(i); }}
            className={`on-navy group relative min-w-0 overflow-hidden rounded-3xl bg-navy transition-[flex-grow,height] duration-700 ease-out-soft lg:h-auto lg:basis-0 ${on ? "h-auto lg:grow-[7]" : "h-16 lg:grow"}`}>
            <Image src={a.image} alt="" fill sizes="(min-width: 64rem) 60vw, 100vw" className={`object-cover transition-[scale,opacity] duration-1000 ease-out-soft ${on ? "opacity-100" : "scale-110 opacity-45 group-hover:opacity-70"}`} />
            <div className={`absolute inset-0 bg-linear-to-t from-navy from-20% via-navy/85 via-55% to-navy/0 transition-opacity duration-700 ${on ? "opacity-100" : "opacity-60"}`} />
            <h3 className="absolute inset-0">
              <button type="button" aria-expanded={on} aria-controls={`${a.slug}-painel`} onClick={() => setActive(i)} onFocus={() => { if (matchMedia("(min-width: 64rem)").matches) setActive(i); }}
                className="absolute inset-0 rounded-3xl text-left text-white focus-visible:-outline-offset-4">
                <span className={`absolute left-6 top-1/2 -translate-y-1/2 pr-6 text-base font-extrabold leading-tight transition-opacity duration-300 lg:bottom-6 lg:left-1/2 lg:top-auto lg:-translate-x-1/2 lg:translate-y-0 lg:rotate-180 lg:whitespace-nowrap lg:pr-0 lg:text-base lg:[writing-mode:vertical-rl] ${on ? "opacity-0" : "opacity-100 delay-200"}`}>{a.name}</span>
              </button>
            </h3>
            <div id={`${a.slug}-painel`} inert={!on} className={`pointer-events-none relative px-6 pb-7 pt-28 transition-[opacity,translate] duration-500 lg:absolute lg:bottom-7 lg:left-7 lg:p-0 lg:w-[min(28rem,36vw)] ${on ? "opacity-100 delay-250" : "translate-y-6 opacity-0"}`}>
              <p aria-hidden className="text-[clamp(1.375rem,2vw,1.75rem)] font-black leading-[1.1] tracking-tight text-white text-balance">{a.name}</p>
              <p className="mt-2 text-white">{a.text}</p>
              <ul className="pointer-events-auto mt-4 flex flex-wrap gap-2">
                {a.services.map((sv) => (
                  <li key={sv.name}><Link href={sv.href} className="inline-flex min-h-11 items-center rounded-full bg-white/15 lg:min-h-9 px-4 text-[0.875rem] font-bold text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-navy">{sv.name}</Link></li>
                ))}
              </ul>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function Quotes({ quotes }: { quotes: Quote[] }) {
  const [i, setI] = useState(0);
  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-16">
      <div role="group" aria-label="Escolher depoimento" className="flex flex-col lg:pt-2">
        {quotes.map((q, k) => (
          <button key={q.id} type="button" aria-pressed={k === i} onClick={() => setI(k)}
            className={`relative border-t-2 py-3 text-left transition-colors duration-300 last:border-b-2 ${k === i ? "text-navy" : "text-body hover:text-navy"} border-navy/12`}>
            <span className={`absolute -top-0.5 left-0 h-0.5 bg-red transition-[width] duration-700 ease-out-soft ${k === i ? "w-full" : "w-0"}`} />
            <span className="block font-extrabold">{q.nome}</span><span className="block text-[0.9375rem]">{q.contexto}</span>
          </button>
        ))}
      </div>
      {/* todos ocupam a mesma célula, então a altura não pula ao trocar */}
      <div className="grid" aria-live="polite">
        {quotes.map((q, k) => (
          <blockquote key={q.id} aria-hidden={k !== i}
            className={`col-start-1 row-start-1 text-[clamp(1.125rem,1.9vw,1.625rem)] font-bold leading-[1.35] tracking-tight text-navy text-pretty transition-[opacity,translate,filter] duration-500 ease-out-soft ${k === i ? "opacity-100 delay-150" : "pointer-events-none translate-y-8 opacity-0 blur-sm"}`}>“{q.texto}”</blockquote>
        ))}
      </div>
    </div>
  );
}

export function Partners({ partners }: { partners: Partner[] }) {
  const [paused, setPaused] = useState(false);
  const row = (copy: boolean) => (
    <ul aria-hidden={copy || undefined} className="flex shrink-0 items-center gap-3 pr-3">
      {partners.map((p) => (
        <li key={p.id} className="grid h-18 w-30 shrink-0 place-items-center rounded-xl bg-white p-1.5">
          <Image src={p.logo} alt={copy ? "" : p.nome} width={300} height={200} className="h-full w-full object-contain" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee" data-paused={paused}>
      <div className="wrap mb-3 flex items-center justify-between gap-6">
        <h2 className="text-sub">Parceiros</h2>
        <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Retomar o carrossel" : "Pausar o carrossel"}
          className="marquee-pause grid size-11 place-items-center rounded-full text-navy ring-2 ring-inset ring-navy/20 transition-colors hover:bg-navy hover:text-white">
          <svg viewBox="0 0 20 20" className="size-5" fill="currentColor" aria-hidden>{paused ? <path d="M6 3.5v13l10-6.5z" /> : <path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" />}</svg>
        </button>
      </div>
      <div className="overflow-hidden"><div className="marquee-track flex w-max animate-marquee">{row(false)}{row(true)}</div></div>
    </div>
  );
}

type Errors = Partial<Record<"nome" | "fone" | "email" | "area" | "msg" | "aceite", string>>;

/** Valida os campos. No protótipo, o pedido vai só para o painel deste navegador (lib/admin/store); nada é enviado. */
export function QuoteForm({ service, narrow }: { service?: { name: string; nucleo: string; question?: string }; narrow?: boolean }) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState("");

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const next: Errors = {};
    if (!v("nome")) next.nome = "Escreva o seu nome.";
    if (v("fone").replace(/\D/g, "").length < 10) next.fone = "Escreva o telefone com DDD.";
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) next.email = "Escreva um e-mail como nome@exemplo.com.";
    if (!service && !v("area")) next.area = "Escolha uma área.";
    if (!v("msg")) next.msg = "Conte em uma frase o que você precisa.";
    if (!f.get("aceite")) next.aceite = "Marque a autorização para continuar.";
    setErrors(next);
    const first = Object.keys(next)[0];
    setStatus("");
    if (first) return (form.elements.namedItem(first) as HTMLElement).focus();
    if (process.env.NODE_ENV === "production") return setStatus("Protótipo: nada foi enviado."); // publicado, não guarda dados de ninguém
    void import("@/lib/admin/store").then(({ addLead }) => {
      const area = areas.find((a) => (service ? a.services.some((x) => x.name === service.name || x.href === location.pathname) : a.name === v("area")));
      const id = addLead({ nome: v("nome"), fone: v("fone"), email: v("email"), area: area?.slug ?? "", servico: service?.name ?? "", msg: v("msg"), origem: location.pathname });
      if (id) form.reset();
      setStatus(id ? "Protótipo: o pedido não foi enviado, só apareceu no painel deste navegador." : "Não foi possível salvar neste navegador.");
    });
  }

  const box = "w-full rounded-xl border-2 border-navy/45 bg-white px-4 text-base font-medium text-navy transition-colors focus:border-navy aria-invalid:border-red";
  const a11y = (k: keyof Errors) => ({ id: k, name: k, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-erro` : undefined });
  const err = (k: keyof Errors) => errors[k] && <p id={`${k}-erro`} className="mt-1.5 text-[0.9375rem] font-bold text-red">{errors[k]}</p>;
  const label = "mb-1.5 block font-bold text-navy";

  const wide = narrow ? "" : "sm:col-span-2";
  return (
    <form noValidate onSubmit={submit} className={`grid gap-4 rounded-3xl bg-white p-5 sm:p-7 ${narrow ? "" : "sm:grid-cols-2"}`}>
      {service && (
        <p className={`border-b-2 border-navy/12 pb-5 ${wide}`}>Serviço<strong className="block text-2xl font-black tracking-tight text-navy">{service.name}</strong>
          <input type="hidden" name="servico" value={service.name} /><input type="hidden" name="nucleo" value={service.nucleo} /></p>
      )}
      <div><label htmlFor="nome" className={label}>Nome</label><input {...a11y("nome")} autoComplete="name" className={`${box} h-11`} />{err("nome")}</div>
      <div><label htmlFor="fone" className={label}>WhatsApp ou telefone</label><input {...a11y("fone")} type="tel" autoComplete="tel" className={`${box} h-11`} />{err("fone")}</div>
      <div className={service ? wide : ""}><label htmlFor="email" className={label}>E-mail</label><input {...a11y("email")} type="email" autoComplete="email" className={`${box} h-11`} />{err("email")}</div>
      {!service && (
        <div><label htmlFor="area" className={label}>Área do projeto</label>
          <select {...a11y("area")} defaultValue="" className={`${box} h-11`}><option value="">Selecione</option>{areas.map((a) => <option key={a.slug}>{a.name}</option>)}<option>Ainda não sei</option></select>{err("area")}</div>
      )}
      <div className={`${wide}`}><label htmlFor="msg" className={label}>{service?.question ?? "O que você precisa resolver?"}</label><textarea {...a11y("msg")} rows={3} className={`${box} py-3`} />{err("msg")}</div>
      <div className={`${wide}`}><label className="flex min-h-11 items-start gap-3 text-base text-navy text-balance"><input {...a11y("aceite")} type="checkbox" className="mt-0.5 size-6 shrink-0 accent-navy" />Autorizo a CIMATEC jr a usar estes dados para responder ao meu pedido.</label>{err("aceite")}</div>
      <div className={`flex flex-col gap-4 ${wide} ${narrow ? "" : "sm:flex-row sm:items-center"}`}>
        <button type="submit" className={buttonClass("red")}>Solicitar orçamento<Arrow className="transition-transform duration-300 group-hover/b:translate-x-1" /></button>
        <p role="status" className="text-base font-bold text-navy">{status}</p>
      </div>
    </form>
  );
}
