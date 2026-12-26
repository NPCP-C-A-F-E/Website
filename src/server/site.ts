import { readFileSync } from "node:fs";
import path from "node:path";
import areasJson from "@/content/areas.json";
import bannerJson from "@/content/banner.json";
import casesJson from "@/content/cases.json";
import quotesJson from "@/content/depoimentos.json";
import directorsJson from "@/content/diretores.json";
import partnersJson from "@/content/parceiros.json";
import postsJson from "@/content/posts.json";
import servicesJson from "@/content/services.json";
import { areas as menu } from "@/lib/content";

// Só no servidor. Conteúdo de src/content, que o painel edita. Rascunhos não passam daqui.
export type Img = { src: string };
const live = <T extends object>(list: T[]) => list.filter((x) => (x as { status?: string }).status !== "rascunho");
export type Post = { slug: string; title: string; category: { slug: string; name: string }; image: Img | null; excerpt: string; minutes: number };
export type PostBody = { html: string; toc: { id: string; text: string }[]; metaTitle: string; description: string };
export type Case = { slug: string; title: string; client: string; text: string; image: Img | null; work: string; quote: { text: string; name: string } | null; metaTitle: string; description: string };
export type Service = { slug: string; name: string; image: Img | null; html: string; title: string; description: string };
export type Slide = { id: string; titulo: string; frase: string; imagem: string; alt: string };
export type Quote = { id: string; nome: string; contexto: string; texto: string };
export type Partner = { id: string; nome: string; logo: string };
export type Director = { id: string; nome: string; departamento: string; foto: string; bio: string };

export const posts = live(postsJson as Post[]);
export const cases = live(casesJson as Case[]);
export const services = live(servicesJson as Service[]);
export const banner = live(bannerJson as Slide[]);
export const quotes = live(quotesJson as Quote[]);
export const partners = live(partnersJson as Partner[]);
export const directors = live(directorsJson as Director[]);
export const areas = menu.map((m) => {
  const old = areasJson.find((a) => a.slug === m.slug)!;
  return { ...m, title: old.title, description: old.description, services: m.services.flatMap((s) => { const x = services.find((v) => "/" + v.slug === s.href); return x ? [{ ...x, name: s.name }] : []; }) };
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
