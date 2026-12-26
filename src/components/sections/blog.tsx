"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Post } from "@/server/site";

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-paper">
        {post.image && <Image src={post.image.src} alt="" fill sizes="(min-width: 64rem) 23rem, (min-width: 40rem) 50vw, 100vw" className="object-cover transition-[scale] duration-700 ease-out-soft group-hover:scale-105" />}
      </div>
      <p className="mt-4 text-[0.875rem]"><span className="font-bold text-red">{post.category.name}</span><span className="ml-3">{post.minutes} min de leitura</span></p>
      <h3 className="mt-1.5 text-lg font-extrabold leading-snug"><Link href={`/${post.slug}`} className="line-clamp-3 decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{post.title}</Link></h3>
    </article>
  );
}

/** Busca por título e lista com "mostrar mais". skipFirst: o mais novo já aparece em destaque acima da lista. */
export function PostList({ posts, step = 12, skipFirst }: { posts: Post[]; step?: number; skipFirst?: boolean }) {
  const [q, setQ] = useState("");
  const [n, setN] = useState(step);
  const words = plain(q).split(/\s+/).filter(Boolean);
  const found = words.length ? posts.filter((p) => { const t = plain(`${p.title} ${p.category.name}`); return words.every((w) => t.includes(w)); }) : posts;
  const list = skipFirst && !words.length ? found.slice(1) : found;
  return (
    <>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p role="status" className="font-bold text-navy">{found.length === 0 ? "Nenhum artigo encontrado" : found.length === 1 ? "1 artigo" : `${found.length} artigos`}</p>
        <label className="sm:w-80"><span className="sr-only">Buscar artigo</span>
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setN(step); }} placeholder="Buscar artigo" className="h-11 w-full rounded-full border-2 border-navy/45 bg-white px-5 text-navy placeholder:text-body" /></label>
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{list.slice(0, n).map((p) => <PostCard key={p.slug} post={p} />)}</div>
      {list.length > n && <button type="button" onClick={() => setN(n + step)} className="mx-auto mt-12 flex h-11 items-center rounded-full bg-navy px-6 text-[0.9375rem] font-bold text-white transition-colors hover:bg-red">Mostrar mais artigos</button>}
    </>
  );
}
