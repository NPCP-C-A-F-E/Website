import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/ui";
import { cases, type Case } from "@/server/site";

export function CasePage({ item }: { item: Case }) {
  const next = cases[(cases.findIndex((c) => c.slug === item.slug) + 1) % cases.length];
  return (
    <article className="pt-18">
      <div className="wrap grid gap-8 py-9 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-14">
        <div>
          <Link href="/cases" className="inline-flex min-h-11 items-center gap-2 font-bold text-navy hover:text-red"><Arrow className="rotate-180" />Todos os cases</Link>
          <h1 className="text-display mt-2">{item.title}</h1>
          <dl className="mt-7 grid gap-5 border-t-2 border-navy/12 pt-5 sm:grid-cols-2">
            <div><dt className="text-[0.9375rem]">Cliente</dt><dd className="text-lg font-extrabold leading-snug text-navy">{item.client}</dd></div>
            <div><dt className="text-[0.9375rem]">O que fizemos</dt><dd className="text-lg font-extrabold leading-snug text-navy">{item.work}</dd></div>
          </dl>
        </div>
        {item.image && <div data-reveal="wipe" className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-paper"><Image src={item.image.src} alt="" fill priority sizes="(min-width: 64rem) 36rem, 100vw" className="object-cover" /></div>}
      </div>
      <div className="bg-paper py-12 lg:py-16">
        <div className="wrap grid gap-4 lg:grid-cols-[1fr_2fr] lg:gap-16"><h2 className="text-title">O projeto</h2><p className="max-w-[44rem] text-[1.0625rem] leading-[1.75]">{item.text}</p></div>
      </div>
      {item.quote && (
        <div className="on-navy bg-red py-12 text-white lg:py-16">
          <figure className="mx-auto w-[min(100%-2.5rem,52rem)]" data-reveal>
            <blockquote className={`font-bold leading-[1.45] ${item.quote.text.length > 420 ? "text-lg" : "text-[clamp(1.125rem,2vw,1.625rem)]"}`}>“{item.quote.text}”</blockquote>
            <figcaption className="mt-5 font-extrabold">{item.quote.name}</figcaption>
          </figure>
        </div>
      )}
      <Link href={`/${next.slug}`} className="group block py-10 lg:py-14">
        <span className="wrap flex items-center justify-between gap-6">
          <span><span className="block text-[0.9375rem]">Próximo case: {next.client}</span><span className="mt-1 block text-title font-black text-navy transition-colors group-hover:text-red">{next.title}</span></span>
          <Arrow className="size-7! text-navy transition-transform duration-500 group-hover:translate-x-2 group-hover:text-red" />
        </span>
      </Link>
    </article>
  );
}
