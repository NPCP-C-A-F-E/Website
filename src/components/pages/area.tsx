import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { PostCard } from "@/components/sections/blog";
import { Button } from "@/components/ui";
import { areaOfCategory, posts, type Area } from "@/server/site";

export function AreaPage({ area }: { area: Area }) {
  const reads = posts.filter((p) => areaOfCategory[p.category.slug] === area.slug).slice(0, 3);
  return (
    <>
      <section aria-labelledby="titulo" className="on-navy grid bg-navy pt-18 lg:min-h-[30rem] lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-10 lg:py-14 lg:pl-[max(3rem,calc(100%-37rem))] lg:pr-14">
          <Link href="/solucoes-de-engenharia-em-salvador" className="inline-flex min-h-11 items-center self-start font-bold text-mist underline decoration-white/30 underline-offset-4 hover:text-white">Todas as soluções</Link>
          <h1 id="titulo" className="mt-1 text-display text-white">{area.name}</h1>
          <p className="mt-4 text-lg leading-normal text-white">{area.text}</p>
          <Button href="/contato" arrow className="mt-6 self-start">Solicitar orçamento</Button>
        </div>
        <div className="relative min-h-64 overflow-hidden"><Image src={area.image} alt="" fill priority sizes="(min-width: 64rem) 50vw, 100vw" className="object-cover" /></div>
      </section>
      <section aria-labelledby="serv" className="section">
        <div className="wrap">
          <h2 id="serv" className="text-title mb-7 lg:mb-9">Serviços da área</h2>
          <ul className={`grid gap-5 sm:grid-cols-2 ${area.services.length % 3 === 0 ? "lg:grid-cols-3" : ""}`}>
            {area.services.map((s, i) => (
              <li key={s.slug} data-reveal style={{ "--d": i % 3 } as CSSProperties}>
                <div className="group relative grid h-full grid-cols-[7rem_1fr] items-center gap-5 overflow-hidden rounded-3xl bg-paper transition-colors duration-300 hover:bg-navy">
                  <div className="relative h-full min-h-32 overflow-hidden">{s.image && <Image src={s.image.src} alt="" fill sizes="12rem" className="object-cover transition-[scale] duration-700 ease-out-soft group-hover:scale-110" />}</div>
                  <h3 className="py-5 pr-5 text-sub transition-colors duration-300 group-hover:text-white"><Link href={`/${s.slug}`} className="after:absolute after:inset-0">{s.name}</Link></h3>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {reads.length > 0 && (
        <section aria-labelledby="ler" className="section bg-paper">
          <div className="wrap"><h2 id="ler" className="text-title mb-7">Artigos sobre o assunto</h2><div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{reads.map((p) => <PostCard key={p.slug} post={p} />)}</div></div>
        </section>
      )}
    </>
  );
}
