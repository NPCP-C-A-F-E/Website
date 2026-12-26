"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { kinds } from "@/lib/admin/kinds";
import { dropSamples, enter, reset, roles, useAdmin, type Role } from "@/lib/admin/store";
import { Arrow } from "@/components/ui";
import { OldEdits } from "./old-edits";

export const btn = "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-[0.9375rem] font-bold transition-colors disabled:opacity-40";
export const primary = `${btn} bg-red text-white hover:bg-red-2`;
export const quiet = `${btn} text-navy ring-2 ring-inset ring-navy/20 hover:bg-navy hover:text-white`;
export const field = "w-full rounded-lg border-2 border-navy/35 bg-white px-3 text-[0.9375rem] text-navy focus:border-navy aria-invalid:border-red";
export const label = "mb-1 block text-[0.9375rem] font-bold text-navy";

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-[1.625rem] leading-tight tracking-tight">{title}</h1><div className="flex flex-wrap gap-2">{children}</div></div>;
}

function Enter() {
  return (
    <div className="grid min-h-dvh place-items-center bg-navy px-5 py-10">
      <div className="w-full max-w-[26rem]">
        <Image src="/img/logo-branco.png" alt="CIMATEC jr" width={222} height={81} priority className="h-11 w-auto" />
        <h1 className="mt-8 text-[1.625rem] leading-tight text-white">Entrar no painel</h1>
        <p className="mt-2 leading-normal text-white">Nesta demonstração não há senha. Escolha um perfil para ver o que cada pessoa enxerga.</p>
        <div className="on-navy mt-6 grid gap-3">
          {(Object.keys(roles) as Role[]).map((r) => (
            <button key={r} type="button" onClick={() => enter(r)} className="group flex items-center justify-between gap-4 rounded-2xl bg-white p-4 text-left transition-colors hover:bg-mist">
              <span><span className="block font-extrabold text-navy">{roles[r].name}</span><span className="block text-[0.9375rem] leading-snug">{roles[r].text}</span></span>
              <Arrow className="text-red transition-transform group-hover:translate-x-1" />
            </button>
          ))}
        </div>
        <Link href="/" className="mt-6 inline-flex min-h-11 items-center font-bold text-white underline underline-offset-4">Voltar ao site</Link>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const s = useAdmin();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);

  if (!s) return <div className="min-h-dvh bg-paper" />;
  if (!s.perfil) return <Enter />;
  const can = roles[s.perfil].can;
  const part = path.startsWith("/admin/pedidos") ? "pedidos" : path.startsWith("/admin/conteudo") ? "conteudo" : path.startsWith("/admin/equipe") ? "equipe" : null;
  const allowed = !part || can.includes(part);
  const news = s.leads.filter((l) => l.etapa === "novo").length;

  const item = (href: string, text: string, n?: number) => {
    const on = href === "/admin" ? path === href : path.startsWith(href);
    return (
      <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex min-h-10 items-center justify-between rounded-lg px-3 text-[0.9375rem] font-bold transition-colors ${on ? "bg-white text-navy" : "text-white hover:bg-navy-2"}`}>
        {text}{!!n && <span className="rounded-full bg-red px-2 text-[0.8125rem] leading-6 text-white">{n}<span className="sr-only"> novos</span></span>}
      </Link>
    );
  };

  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)]">
      <aside className="on-navy bg-navy text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto">
        <div className="flex h-16 items-center justify-between px-5 lg:h-20">
          <Link href="/admin" aria-label="Painel, visão geral"><Image src="/img/logo-branco.png" alt="" width={222} height={81} priority className="h-9 w-auto" /></Link>
          <button type="button" aria-expanded={open} aria-controls="menu-painel" onClick={() => setOpen(!open)} className={`${btn} text-white ring-2 ring-inset ring-white/35 lg:hidden`}>{open ? "Fechar" : "Menu"}</button>
        </div>
        <div id="menu-painel" className={`${open ? "flex" : "hidden"} flex-1 flex-col px-2 pb-5 lg:flex`}>
          <nav aria-label="Painel" className="grid gap-1">
            {item("/admin", "Visão geral")}
            {can.includes("pedidos") && item("/admin/pedidos", "Pedidos", news)}
            {can.includes("conteudo") && <><p className="mt-4 px-3 pb-1 text-[0.875rem] text-mist">Conteúdo do site</p>{Object.entries(kinds).map(([k, v]) => item(`/admin/conteudo/${k}`, v.name))}</>}
            {can.includes("equipe") && <div className="mt-4">{item("/admin/equipe", "Equipe")}</div>}
          </nav>
          <div className="mt-6 border-t-2 border-white/15 px-3 pt-4 text-[0.9375rem] lg:mt-auto">
            <p>Perfil: <strong>{roles[s.perfil].name}</strong></p>
            <div className="mt-1 flex gap-5"><button type="button" onClick={() => enter(null)} className="min-h-10 font-bold underline underline-offset-4">Trocar</button><Link href="/" className="inline-flex min-h-10 items-center font-bold underline underline-offset-4">Ver o site</Link></div>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b-2 border-navy/10 bg-white px-5 py-2 text-[0.875rem] text-navy lg:px-8">
          <p><strong>Painel de teste.</strong> O conteúdo que você salva muda o site neste computador. Os pedidos e a equipe ficam só neste navegador.</p>
          <div className="flex gap-5">
            {can.includes("pedidos") && s.leads.some((l) => l.exemplo) && <button type="button" onClick={() => { if (confirm("Apagar todos os pedidos de exemplo?")) dropSamples(); }} className="min-h-8 font-bold underline underline-offset-4">Apagar exemplos</button>}
            {can.includes("equipe") && <button type="button" onClick={() => { if (confirm("Voltar os pedidos e a equipe ao começo? O conteúdo do site não muda.")) reset(); }} className="min-h-8 font-bold underline underline-offset-4">Recomeçar</button>}
          </div>
        </div>
        <div className="px-5 py-6 lg:px-8 lg:py-8">
          {can.includes("conteudo") && <OldEdits />}
          {allowed ? children : <><PageTitle title="Sem acesso" /><p>O perfil {roles[s.perfil].name} não abre esta parte do painel.</p></>}
        </div>
      </div>
    </div>
  );
}
