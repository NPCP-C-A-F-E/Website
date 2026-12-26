import Image from "next/image";
import Link from "next/link";
import { QuoteForm } from "@/components/sections/interactive";
import { Arrow } from "@/components/ui";
import { areaOf, nucleos, type Service } from "@/server/site";

export function ServicePage({ service }: { service: Service }) {
  const area = areaOf(service.slug);
  const others = area.services.filter((s) => s.slug !== service.slug);
  const crumb = "inline-flex min-h-11 items-center font-bold text-navy underline-offset-4 hover:text-red hover:underline";
  return (
    <div className="pt-18">
      <div className="wrap grid gap-10 pb-16 pt-9 lg:grid-cols-[1fr_24rem] lg:gap-16 lg:pb-20 lg:pt-12">
        <div className="min-w-0">
          <nav aria-label="Você está em" className="flex flex-wrap items-center gap-x-2 text-[0.9375rem]">
            <Link href="/solucoes-de-engenharia-em-salvador" className={`${crumb} max-sm:hidden`}>Soluções</Link><span aria-hidden className="max-sm:hidden">/</span><Link href={`/${area.slug}`} className={crumb}>{area.name}</Link>
          </nav>
          <h1 className="text-display">{service.name}</h1>
          {service.image && <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-3xl bg-paper"><Image src={service.image.src} alt="" fill priority sizes="(min-width: 64rem) 46rem, 100vw" className="object-cover" /></div>}
          <div className="prose mt-8 max-w-[44rem]" dangerouslySetInnerHTML={{ __html: service.html }} />
        </div>
        <aside id="orcamento" className="self-start rounded-[1.75rem] bg-navy p-2 lg:sticky lg:top-22">
          <h2 className="px-5 pb-4 pt-4 text-card text-white">Solicite um orçamento</h2>
          <QuoteForm narrow service={{ name: service.name, nucleo: nucleos[area.slug] }} />
        </aside>
      </div>
      {others.length > 0 && (
        <section aria-labelledby="outros" className="bg-paper py-12 lg:py-16">
          <div className="wrap">
            <h2 id="outros" className="text-title mb-5">Outros serviços da área</h2>
            <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((s) => <li key={s.slug}><Link href={`/${s.slug}`} className="group flex min-h-14 items-center justify-between gap-3 border-b-2 border-navy/12 py-2 font-bold leading-snug text-navy transition-colors hover:border-red hover:text-red">{s.name}<Arrow className="transition-transform duration-300 group-hover:translate-x-1" /></Link></li>)}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
