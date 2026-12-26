"use client";

import Link from "next/link";
import { kinds } from "@/lib/admin-kinds";
import { day, isOpen, merge, money, roles, showDay, stages, useAdmin, type Item, type Lead } from "@/lib/admin-store";
import { areas } from "@/lib/content";
import { PageTitle, primary } from "./shell";

function Bars({ rows }: { rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <ul className="grid gap-3">
      {rows.map(([name, n]) => (
        <li key={name}><div className="flex justify-between gap-4 text-[0.9375rem]"><span>{name}</span><strong className="text-navy">{n}</strong></div>
          <div className="mt-1 h-2 rounded-full bg-paper"><div className="h-full rounded-full bg-navy transition-[width] duration-700" style={{ width: `${(n / max) * 100}%` }} /></div></li>
      ))}
    </ul>
  );
}
const card = "rounded-2xl bg-white p-5 lg:p-6";

export function Overview({ seeds }: { seeds: Record<string, Item[]> }) {
  const s = useAdmin();
  if (!s?.perfil) return null;
  const can = roles[s.perfil].can;
  const today = day();
  const late = s.leads.filter((l) => isOpen(l) && l.retorno && l.retorno <= today).sort((a, b) => a.retorno.localeCompare(b.retorno));
  const orphan = s.leads.filter((l) => l.etapa === "novo");
  const todo: [Lead, string, boolean][] = [...late.map((l) => [l, l.retorno === today ? "Retornar hoje" : `Retorno atrasado desde ${showDay(l.retorno)}`, l.retorno < today] as [Lead, string, boolean]), ...orphan.filter((l) => !late.includes(l)).map((l) => [l, `Chegou em ${showDay(l.criado)}, sem resposta`, false] as [Lead, string, boolean])];
  const open = s.leads.filter(isOpen);

  return (
    <>
      <PageTitle title="Visão geral">{can.includes("pedidos") && <Link href="/admin/pedidos" className={primary}>Abrir o funil</Link>}</PageTitle>
      {can.includes("pedidos") && (
        <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
          <section aria-labelledby="agora" className={card}>
            <h2 id="agora" className="text-lg">Precisam de resposta ({todo.length})</h2>
            {todo.length === 0 ? <p className="mt-3">Nada pendente.</p> : (
              <ul className="mt-2">
                {todo.map(([l, why, bad]) => (
                  <li key={l.id} className="border-b-2 border-navy/8 last:border-0"><Link href={`/admin/pedidos#${l.id}`} className="grid gap-x-4 py-3 hover:text-red sm:grid-cols-[1fr_auto] sm:items-center">
                    <span className="min-w-0"><strong className="text-navy">{l.nome}</strong><span className="block truncate text-[0.9375rem]">{l.servico || "Serviço a definir"}: {l.msg}</span></span>
                    <span className={`text-[0.875rem] font-bold ${bad ? "text-red" : "text-navy"}`}>{why}</span></Link></li>
                ))}
              </ul>
            )}
          </section>
          <div className="grid content-start gap-5">
            <section aria-labelledby="funil" className={card}><h2 id="funil" className="mb-4 text-lg">Pedidos por etapa</h2><Bars rows={stages.map((e) => [e.name, s.leads.filter((l) => l.etapa === e.id).length])} />
              <p className="mt-4 border-t-2 border-navy/8 pt-3 text-[0.9375rem]">Em aberto com valor informado: <strong className="text-navy">{money(open.reduce((n, l) => n + (l.valor ?? 0), 0))}</strong></p></section>
            <section aria-labelledby="areas" className={card}><h2 id="areas" className="mb-4 text-lg">Pedidos por área</h2><Bars rows={[...areas.map((a) => [a.name, s.leads.filter((l) => l.area === a.slug).length] as [string, number]), ["A definir", s.leads.filter((l) => !l.area).length] as [string, number]].sort((a, b) => b[1] - a[1])} /></section>
          </div>
        </div>
      )}
      {can.includes("conteudo") && (
        <section aria-labelledby="cont" className={`${card} ${can.includes("pedidos") ? "mt-5" : ""}`}>
          <h2 id="cont" className="text-lg">Conteúdo do site</h2>
          <ul className="mt-2 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-4">
            {Object.entries(kinds).map(([k, v]) => {
              const list = merge(seeds[k] ?? [], s.conteudo[k]);
              const drafts = list.filter((i) => i.status === "rascunho").length;
              return <li key={k}><Link href={`/admin/conteudo/${k}`} className="flex min-h-12 items-center justify-between gap-3 border-b-2 border-navy/8 font-bold text-navy hover:text-red">{v.name}<span className="text-[0.9375rem]">{list.length}{drafts > 0 && `, ${drafts} em rascunho`}</span></Link></li>;
            })}
          </ul>
        </section>
      )}
    </>
  );
}
