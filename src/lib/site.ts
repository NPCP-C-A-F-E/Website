import { readFileSync } from "node:fs";
import path from "node:path";
import areasJson from "@/content/areas.json";
import casesJson from "@/content/cases.json";
import postsJson from "@/content/posts.json";
import servicesJson from "@/content/services.json";
import { areas as menu } from "./content";

// Só no servidor. Conteúdo tirado do site atual por scripts/extrair.py; no projeto final, vem do painel (CMS).
export type Img = { src: string; w: number; h: number };
export type Post = { slug: string; title: string; category: { slug: string; name: string }; image: Img | null; excerpt: string; minutes: number };
export type PostBody = { html: string; toc: { id: string; text: string }[]; metaTitle: string; description: string };
export type Case = (typeof casesJson)[number];
export type Service = (typeof servicesJson)[number];

export const posts = postsJson as Post[];
export const cases = casesJson;
export const services = servicesJson;
export const areas = menu.map((m) => {
  const old = areasJson.find((a) => a.slug === m.slug)!;
  return { ...m, title: old.title, description: old.description, services: m.services.map((s) => ({ ...services.find((x) => "/" + x.slug === s.href)!, name: s.name })) };
});
export type Area = (typeof areas)[number];
export const categories = [...new Map(posts.map((p) => [p.category.slug, p.category])).values()]
  .map((c) => ({ ...c, total: posts.filter((p) => p.category.slug === c.slug).length }))
  .sort((a, b) => b.total - a.total);

/** Artigos antigos têm parágrafos marcados como título; acima de 110 letras, volta a ser parágrafo e sai do índice. */
export const postBody = (slug: string): PostBody => {
  const body: PostBody = JSON.parse(readFileSync(path.join(process.cwd(), "src/content/posts", `${slug}.json`), "utf8"));
  const long = (html: string) => html.replace(/<[^>]+>/g, "").trim().length > 110;
  return { ...body, toc: body.toc.filter((t) => !long(t.text)), html: body.html.replace(/<(h[2-6])\b[^>]*>([\s\S]*?)<\/\1>/g, (all, _tag, text) => (long(text) ? `<p>${text}</p>` : all)) };
};
export const areaOf = (service: string) => areas.find((a) => a.services.some((s) => s.slug === service))!;

/** Área da CIMATEC jr que atende quem lê cada categoria do blog. */
export const areaOfCategory: Record<string, string> = {
  energia: "eletrica-e-energia-solar", tecnologia: "tecnologia-e-software", "gestao-e-negocios": "gestao-e-desenvolvimento-de-negocios",
  "construcao-civil-e-seguranca": "construcao-civil-e-arquitetura", "quimica-e-alimentos": "quimica-ambiental-e-alimentos",
  sustentabilidade: "quimica-ambiental-e-alimentos", inovacao: "projetos-mecanicos",
};
export const nucleos: Record<string, string> = {
  "construcao-civil-e-arquitetura": "NPCArq", "eletrica-e-energia-solar": "NPE", "gestao-e-desenvolvimento-de-negocios": "NPP",
  "projetos-mecanicos": "NPM", "quimica-ambiental-e-alimentos": "NPQ", "tecnologia-e-software": "NPCP",
};

/** Para o menu: a que item cada página pertence. "#form" marca as que têm formulário próprio. */
export const navSections: Record<string, string> = Object.fromEntries([
  ...areas.map((a) => [a.slug, "Soluções"]),
  ...services.flatMap((s) => [[s.slug, "Soluções"], [s.slug + "#form", "1"]]),
  ...cases.map((c) => [c.slug, "Cases"]),
  ...categories.map((c) => [c.slug, "Blog"]),
  ...posts.map((p) => [p.slug, "Blog"]),
]);
