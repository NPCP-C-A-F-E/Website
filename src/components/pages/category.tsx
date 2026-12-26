import Link from "next/link";
import { PostList } from "@/components/sections/blog";
import { categories, posts } from "@/server/site";

export function CategoryNav({ active }: { active?: string }) {
  const look = (on: boolean) => `inline-flex min-h-11 items-center whitespace-nowrap border-b-3 px-1 text-[0.9375rem] font-bold transition-colors ${on ? "border-red text-navy" : "border-transparent text-body hover:text-red"}`;
  return (
    <nav aria-label="Categorias do blog" className="mt-5 flex gap-x-5 overflow-x-auto border-b-2 border-navy/12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <Link href="/blog" aria-current={active ? undefined : "page"} className={look(!active)}>Todos</Link>
      {categories.map((c) => <Link key={c.slug} href={`/${c.slug}`} aria-current={c.slug === active ? "page" : undefined} className={look(c.slug === active)}>{c.name}</Link>)}
    </nav>
  );
}

export function CategoryPage({ slug }: { slug: string }) {
  const c = categories.find((x) => x.slug === slug)!;
  return (
    <div className="pt-18">
      <div className="wrap pb-16 pt-9 lg:pb-20 lg:pt-12">
        <h1 className="text-display">{c.name}</h1>
        <CategoryNav active={slug} />
        <h2 className="sr-only">Artigos</h2>
        <div className="mt-8"><PostList key={slug} posts={posts.filter((p) => p.category.slug === slug)} step={24} /></div>
      </div>
    </div>
  );
}
