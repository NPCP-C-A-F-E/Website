import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PostList } from "@/components/sections/blog";
import { CategoryNav } from "@/components/pages/category";
import { posts } from "@/server/site";

export const metadata: Metadata = {
  title: "Blog de Engenharia - CIMATEC jr",
  description: "Artigos da CIMATEC jr sobre energia, tecnologia, construção, gestão, química e sustentabilidade.",
  alternates: { canonical: "/blog" },
};

export default function Blog() {
  const first = posts[0];
  return (
    <div className="pt-18">
      <div className="wrap pb-16 pt-9 lg:pb-20 lg:pt-12">
        <h1 className="text-display">Blog da CIMATEC jr</h1>
        <CategoryNav />
        <article className="group relative mt-8 grid overflow-hidden rounded-3xl bg-paper lg:grid-cols-[1.35fr_1fr]">
          <div className="relative aspect-[16/9] overflow-hidden">
            {first.image && <Image src={first.image.src} alt="" fill priority sizes="(min-width: 64rem) 42rem, 100vw" className="object-cover transition-[scale] duration-1000 ease-out-soft group-hover:scale-105" />}
          </div>
          <div className="flex flex-col justify-center p-6 lg:p-9">
            <p className="text-[0.875rem]"><span className="font-bold text-red">{first.category.name}</span><span className="ml-3">{first.minutes} min de leitura</span></p>
            <h2 className="mt-2 text-card"><Link href={`/${first.slug}`} className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{first.title}</Link></h2>
            <p className="mt-3 line-clamp-3 leading-normal">{first.excerpt}</p>
          </div>
        </article>
        <h2 className="sr-only">Todos os artigos</h2>
        <div className="mt-12"><PostList posts={posts} skipFirst /></div>
      </div>
    </div>
  );
}
