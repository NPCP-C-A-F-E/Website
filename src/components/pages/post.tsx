import Image from "next/image";
import Link from "next/link";
import { PostCard } from "@/components/sections/blog";
import { Button } from "@/components/ui";
import { areaOfCategory, areas, postBody, posts, type Post } from "@/server/site";

export function PostPage({ post }: { post: Post }) {
  const { html, toc } = postBody(post.slug);
  const area = areas.find((a) => a.slug === areaOfCategory[post.category.slug]);
  const others = posts.filter((p) => p.slug !== post.slug);
  const same = others.filter((p) => p.category.slug === post.category.slug);
  const related = [...same, ...others.filter((p) => !same.includes(p))].slice(0, 3);
  const org = { "@type": "Organization", name: "CIMATEC jr" };
  const jsonLd = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, inLanguage: "pt-BR", author: org, publisher: org,
    image: post.image ? `https://cimatecjr.com.br${post.image.src}` : undefined, mainEntityOfPage: `https://cimatecjr.com.br/${post.slug}`,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div aria-hidden className="read-bar fixed inset-x-0 top-0 z-60 h-1 bg-red" />
      <article className="pt-18">
        <header className="bg-paper pb-24 lg:pb-36">
          <div className="mx-auto w-[min(100%-2.5rem,50rem)] pt-9 text-center lg:pt-14">
            <p className="text-[0.9375rem]"><Link href={`/${post.category.slug}`} className="inline-flex min-h-11 items-center font-bold text-red underline-offset-4 hover:underline">{post.category.name}</Link><span className="ml-3">{post.minutes} min de leitura</span></p>
            <h1 className="mt-1 text-[clamp(1.625rem,3.2vw,2.75rem)] leading-[1.12] tracking-[-0.025em]">{post.title}</h1>
          </div>
        </header>
        {post.image && <div className="relative mx-auto -mt-16 aspect-[16/9] w-[min(100%-2.5rem,58rem)] overflow-hidden rounded-3xl bg-paper lg:-mt-26"><Image src={post.image.src} alt="" fill priority sizes="(min-width: 60rem) 58rem, 100vw" className="object-cover" /></div>}
        <div className={`mx-auto mt-10 grid gap-10 lg:mt-14 ${toc.length > 2 ? "w-[min(100%-2.5rem,58rem)] lg:grid-cols-[13rem_1fr] lg:gap-14" : "w-[min(100%-2.5rem,42rem)]"}`}>
          {toc.length > 2 && (
            <nav aria-label="Neste artigo" className="self-start max-lg:rounded-2xl max-lg:bg-paper max-lg:p-5 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto">
              <p className="font-extrabold text-navy">Neste artigo</p>
              <ol className="mt-2 grid text-[0.875rem] leading-snug">{toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className="block py-1.5 underline-offset-4 hover:text-red hover:underline">{t.text}</a></li>)}</ol>
            </nav>
          )}
          <div className="min-w-0">
            <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
            {area && (
              <aside className="on-navy mt-12 rounded-3xl bg-navy p-6 lg:p-8">
                <h2 className="text-card text-white">Precisa disso na prática?</h2>
                <p className="mt-2 leading-normal text-white">Nossa equipe de {area.name} pode avaliar o seu caso.</p>
                <Button href={`/${area.slug}`} arrow className="mt-5">Ver os serviços</Button>
              </aside>
            )}
          </div>
        </div>
      </article>
      <section aria-labelledby="mais" className="section">
        <div className="wrap border-t-2 border-navy/12 pt-10">
          <h2 id="mais" className="text-title mb-7">Leia também</h2>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <PostCard key={p.slug} post={p} />)}</div>
        </div>
      </section>
    </>
  );
}
