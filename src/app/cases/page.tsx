import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Arrow } from "@/components/ui";
import { cases } from "@/server/site";

export const metadata: Metadata = {
  title: "Cases de Sucesso - CIMATEC jr",
  description: "Projetos que a CIMATEC jr entregou para MRV, Avon, Ello Atacadão e outros clientes, com o que foi feito em cada um.",
  alternates: { canonical: "/cases" },
};

export default function Cases() {
  return (
    <div className="on-navy bg-navy pt-18 text-white">
      <div className="wrap py-10 lg:py-14">
        <h1 className="text-display text-white">Projetos que já entregamos</h1>
        <p className="mt-3 max-w-xl text-lg leading-normal text-mist">Da estação de tratamento de um condomínio ao rótulo de um licor.</p>
        <ul data-stack className="stack mt-8 grid gap-5 lg:mt-10">
          {cases.map((c, i) => (
            <li key={c.slug} style={{ "--i": i } as CSSProperties}>
              <article className="group relative grid overflow-hidden rounded-3xl bg-white shadow-[0_-10px_30px_rgb(25_35_62/0.35)] md:grid-cols-[22rem_1fr] lg:grid-cols-[26rem_1fr]">
                <div className="relative aspect-[4/3] overflow-hidden bg-paper">
                  {c.image && <Image src={c.image.src} alt="" fill priority={i < 2} sizes="(min-width: 64rem) 26rem, (min-width: 48rem) 22rem, 100vw" className="object-cover transition-[scale] duration-1000 ease-out-soft group-hover:scale-103" />}
                </div>
                <div className="flex flex-col justify-center p-6 text-body lg:px-12">
                  <p className="font-bold text-red">{c.client}</p>
                  <h2 className="mt-1 text-card"><Link href={`/${c.slug}`} className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{c.title}</Link></h2>
                  <p className="mt-3 line-clamp-3 max-w-xl leading-normal">{c.text}</p>
                  <p className="mt-4 flex items-center justify-between gap-6 border-t-2 border-navy/12 pt-4 font-bold leading-snug text-navy">{c.work}<Arrow className="size-5! transition-transform duration-300 group-hover:translate-x-1" /></p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
