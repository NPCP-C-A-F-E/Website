import { createHash } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { kinds } from "@/lib/admin/kinds";
import type { Item } from "@/lib/admin/store";

/* Só no servidor. O painel lê e grava aqui, nos arquivos de src/content e public/media; o site lê os mesmos arquivos.
   Com banco de dados, só este arquivo muda: as telas e o site continuam iguais. */

const CONTENT = path.join(process.cwd(), "src", "content");
const MEDIA = path.join(process.cwd(), "public", "media");

/** Erro com texto pronto para mostrar a quem usa o painel. */
export class Refused extends Error {}

type Status = { status?: "publicado" | "rascunho" };
type Img = { src: string } | null;
type PostRow = Status & { slug: string; title: string; category: { slug: string; name: string }; image: Img; excerpt: string; minutes: number };
type PostFile = { html: string; toc: { id: string; text: string }[]; metaTitle: string; description: string };
type CaseRow = Status & { slug: string; title: string; client: string; text: string; image: Img; work: string; quote: { text: string; name: string } | null; metaTitle: string; description: string };
type ServiceRow = Status & { slug: string; name: string; tagline: string; image: Img; html: string; title: string; description: string; area: string | null };
type MenuRow = { slug: string; name: string; services: { name: string; slug: string; draft?: true }[] };

const load = async <T>(file: string): Promise<T> => JSON.parse(await readFile(path.join(CONTENT, file), "utf8"));
/** Grava em um arquivo ao lado e troca de uma vez, para o site nunca ler um arquivo pela metade. */
async function store(file: string, data: unknown, indent: number | undefined = 1) {
  const to = path.join(CONTENT, file);
  const text = JSON.stringify(data, null, indent);
  const temp = `${to}.tmp`;
  await writeFile(temp, text, "utf8");
  try { await rename(temp, to); } catch { await writeFile(to, text, "utf8"); await rm(temp, { force: true }); } // o OneDrive às vezes segura o arquivo
}

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slugify = (s: string, max = 90) => plain(s).replace(/[^a-z0-9]+/g, "-").slice(0, max).replace(/^-|-$/g, "");
const textOf = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const statusOf = (x: Status) => x.status ?? "publicado";

// ---------- texto dos artigos e serviços ----------
const allowed: Record<string, string[]> = {
  p: [], h2: ["id"], h3: ["id"], strong: [], em: [], ul: [], ol: [], li: [], br: [], blockquote: [], table: [], tbody: [], thead: [], tr: [], td: [], th: [], div: ["class"],
  a: ["href", "rel", "target"], img: ["src", "alt", "width", "height", "loading"],
};
const rename_: Record<string, string> = { b: "strong", i: "em", h1: "h2", h4: "h3" };
const safeUrl = /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i;

/** Deixa passar só a marcação que o site usa. */
export function cleanHtml(html: string) {
  const src = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|iframe|object|svg|math|template|noscript|textarea|title)\b[\s\S]*?<\/\1\s*>/gi, "");
  const divs: string[] = [];
  const tag = /<(\/?)([a-z][a-z0-9]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
  let out = "", at = 0;
  for (const m of src.matchAll(tag)) {
    out += src.slice(at, m.index).replace(/</g, "&lt;");
    at = m.index + m[0].length;
    const close = !!m[1];
    let name = m[2].toLowerCase();
    name = rename_[name] ?? name;
    if (!Object.hasOwn(allowed, name)) continue;
    if (name === "div") {
      if (close) { const d = divs.pop(); if (d) out += `</${d}>`; continue; }
      const d = /class\s*=\s*["']?tab\b/i.test(m[3]) ? "div" : "p"; // o editor às vezes cria <div> no lugar de <p>
      divs.push(d);
      out += d === "div" ? '<div class="tab">' : "<p>";
      continue;
    }
    if (close) { out += `</${name}>`; continue; }
    let attrs = "";
    for (const a of m[3].matchAll(/([a-z-]+)\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+)/gi)) {
      const key = a[1].toLowerCase();
      const value = a[2].replace(/^["']|["']$/g, "");
      if (!allowed[name].includes(key) || ((key === "href" || key === "src") && !safeUrl.test(value.trim()))) continue;
      attrs += ` ${key}="${value.replace(/"/g, "&quot;").replace(/</g, "&lt;")}"`;
    }
    if (name === "img" && !attrs.includes(" src=")) continue;
    out += `<${name}${attrs}>`;
  }
  out += src.slice(at).replace(/</g, "&lt;");
  return out.replace(/&nbsp;/g, " ").replace(/<p>(\s|<br>)*<\/p>/g, "").trim();
}

/** Dá um endereço a cada subtítulo e monta o índice do artigo. */
function withToc(html: string) {
  const toc: PostFile["toc"] = [];
  const used = new Set<string>();
  const next = html.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g, (_all, attrs: string, inner: string) => {
    const text = textOf(inner);
    if (!text) return "";
    let id = /id="([^"]+)"/.exec(attrs)?.[1] || slugify(text, 60) || "parte";
    while (used.has(id)) id += "-2";
    used.add(id);
    toc.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: next, toc };
}

// ---------- imagens ----------
/** Recebe a imagem escolhida no painel (data:) e devolve o endereço dela no site. */
async function image(value: string): Promise<string> {
  if (!value) return "";
  if (/^\/(media|img)\/[\w.-]+$/.test(value)) return value;
  const m = /^data:image\/(?:webp|png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(value);
  if (!m) throw new Refused("Essa imagem não pôde ser lida. Escolha um arquivo PNG, JPG ou WebP.");
  const bytes = Buffer.from(m[1], "base64");
  if (bytes.length > 6e6) throw new Refused("A imagem é grande demais. Use uma menor.");
  const ext = bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP" ? "webp" : bytes.toString("latin1", 1, 4) === "PNG" ? "png" : bytes[0] === 0xff && bytes[1] === 0xd8 ? "jpg" : null;
  if (!ext) throw new Refused("Esse arquivo não é uma imagem PNG, JPG ou WebP.");
  const name = `${createHash("sha256").update(bytes).digest("hex").slice(0, 10)}.${ext}`;
  await writeFile(path.join(MEDIA, name), bytes);
  return `/media/${name}`;
}
const img = (src: string, old: Img): Img => (!src ? null : old?.src === src ? old : { src });

// ---------- leitura, no formato do painel ----------
const body = (slug: string) => load<PostFile>(`posts/${slug}.json`);

export async function readKind(kind: string): Promise<Item[]> {
  if (kind === "artigos") return (await load<PostRow[]>("posts.json")).map((p) => ({ id: p.slug, status: statusOf(p), titulo: p.title, categoria: p.category.name, resumo: p.excerpt, imagem: p.image?.src ?? "" }));
  if (kind === "cases") return (await load<CaseRow[]>("cases.json")).map((c) => ({ id: c.slug, status: statusOf(c), titulo: c.title, cliente: c.client, oque: c.work, texto: c.text, imagem: c.image?.src ?? "", depoimento: c.quote?.text ?? "", quem: c.quote?.name ?? "", metaTitle: c.metaTitle, description: c.description }));
  if (kind === "servicos") {
    const menu = await load<MenuRow[]>("menu.json");
    return (await load<ServiceRow[]>("services.json")).map((x) => ({ id: x.slug, status: statusOf(x), nome: x.name, area: menu.find((a) => a.services.some((s) => s.slug === x.slug))?.name ?? "", imagem: x.image?.src ?? "", metaTitle: x.title, description: x.description }));
  }
  return load<Item[]>(`${kind}.json`);
}
/** Um item completo, com o texto longo. */
export async function readItem(kind: string, id: string): Promise<Item | null> {
  const item = (await readKind(kind)).find((i) => i.id === id);
  if (!item) return null;
  if (kind === "artigos") { const b = await body(id); return { ...item, corpo: b.html, metaTitle: b.metaTitle, description: b.description }; }
  if (kind === "servicos") return { ...item, corpo: (await load<ServiceRow[]>("services.json")).find((s) => s.slug === id)!.html };
  return item;
}

// ---------- gravação ----------
const fixed = ["sobre", "cases", "blog", "contato", "solucoes-de-engenharia-em-salvador", "analise-de-agua", "admin", "novo", "media", "img", "api", "ebooks", "politica-de-privacidade"];
/** Artigos, cases, serviços, áreas e categorias dividem a raiz do site: nenhum endereço pode se repetir. */
async function newId(kind: string, title: string) {
  const [posts, cases, services, menu] = await Promise.all([load<PostRow[]>("posts.json"), load<CaseRow[]>("cases.json"), load<ServiceRow[]>("services.json"), load<MenuRow[]>("menu.json")]);
  const taken = new Set(kinds[kind].page ? [...fixed, ...[...posts, ...cases, ...services, ...menu].map((x) => x.slug), ...posts.map((p) => p.category.slug)] : ["novo", ...(await readKind(kind)).map((i) => i.id)]);
  const base = slugify(title) || "item";
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
}
const put = <T extends { slug: string }>(list: T[], row: T) => (list.some((x) => x.slug === row.slug) ? list.map((x) => (x.slug === row.slug ? row : x)) : [row, ...list]);

async function keepBanner(list: Item[]) {
  if (!list.some((i) => i.status === "publicado")) throw new Refused("A home precisa de pelo menos um banner publicado.");
}

/** Cria (id vazio ou desconhecido) ou atualiza. Devolve o item como ficou. */
async function save(kind: string, input: Record<string, unknown>): Promise<Item> {
  const info = kinds[kind];
  const old = typeof input.id === "string" && input.id ? await readItem(kind, input.id) : null;
  const status = input.status === "rascunho" ? "rascunho" : "publicado";
  const v: Record<string, string> = {};
  for (const f of info.fields) {
    const given = input[f.key];
    let value = typeof given === "string" ? given.trim() : (old?.[f.key] ?? "");
    if (f.type === "image") value = await image(value);
    if (f.type === "html" && value !== old?.[f.key]) value = cleanHtml(value);
    if (f.required && !value) throw new Refused(`Preencha o campo "${f.label}".`);
    if (f.type === "select" && value && !f.options!.includes(value)) throw new Refused(`Escolha uma opção da lista em "${f.label}".`);
    v[f.key] = value;
  }
  const id = old?.id ?? (await newId(kind, v[info.title]));

  if (kind === "artigos") {
    const list = await load<PostRow[]>("posts.json");
    const row = list.find((p) => p.slug === id);
    const same = old && old.corpo === v.corpo;
    const doc = same ? await body(id) : withToc(v.corpo);
    const category = row?.category.name === v.categoria ? row.category : (list.find((p) => p.category.name === v.categoria)?.category ?? { slug: slugify(v.categoria), name: v.categoria });
    const lead = textOf(doc.html);
    const short = (n: number) => (lead.length > n ? `${lead.slice(0, n).replace(/\s\S*$/, "")}…` : lead);
    await store(`posts/${id}.json`, { html: doc.html, toc: doc.toc, metaTitle: v.metaTitle || v.titulo, description: v.description || v.resumo || short(155) } satisfies PostFile, undefined);
    await store("posts.json", put(list, { slug: id, title: v.titulo, category, image: img(v.imagem, row?.image ?? null), excerpt: v.resumo || short(170), minutes: same && row ? row.minutes : Math.max(1, Math.round(lead.split(" ").length / 200)), ...(status === "rascunho" && { status }) }));
  } else if (kind === "cases") {
    const list = await load<CaseRow[]>("cases.json");
    const row = list.find((c) => c.slug === id);
    await store("cases.json", put(list, { slug: id, title: v.titulo, client: v.cliente, text: v.texto, image: img(v.imagem, row?.image ?? null), work: v.oque, quote: v.depoimento ? { text: v.depoimento, name: v.quem } : null, metaTitle: v.metaTitle || v.titulo, description: v.description || v.texto.slice(0, 155), ...(status === "rascunho" && { status }) }));
  } else if (kind === "servicos") {
    if (id === "analise-de-agua" && status === "rascunho") throw new Refused("A página de Análise de Água é fixa no site e não pode virar rascunho por aqui.");
    const [list, menu] = await Promise.all([load<ServiceRow[]>("services.json"), load<MenuRow[]>("menu.json")]);
    const row = list.find((s) => s.slug === id);
    const area = menu.find((a) => a.name === v.area)!;
    const link = menu.flatMap((a) => a.services).find((s) => s.slug === id);
    // o menu pode ter um nome mais curto que o da página; só acompanha quando o nome muda
    const entry = { name: link && row?.name === v.nome ? link.name : v.nome, slug: id, ...(status === "rascunho" && { draft: true as const }) };
    for (const a of menu) {
      const at = a.services.findIndex((s) => s.slug === id);
      if (a === area) { if (at >= 0) a.services[at] = entry; else a.services.push(entry); } else if (at >= 0) a.services.splice(at, 1);
    }
    const next: ServiceRow = { slug: id, name: v.nome, tagline: row?.tagline ?? "", image: img(v.imagem, row?.image ?? null), html: v.corpo, title: v.metaTitle || `${v.nome} em Salvador - CIMATEC jr`, description: v.description || textOf(v.corpo).slice(0, 155), area: area.slug, ...(status === "rascunho" && { status }) };
    // a página só pode apontar para um serviço que já existe: ao criar, grava o serviço antes do menu
    await store("services.json", row ? put(list, next) : [...list, next]);
    await store("menu.json", menu);
  } else {
    const list = await readKind(kind);
    const item = { id, status, ...v } as Item;
    const next = old ? list.map((i) => (i.id === id ? item : i)) : [...list, item];
    if (kind === "banner") await keepBanner(next);
    await store(`${kind}.json`, next);
  }
  return (await readItem(kind, id))!;
}

async function remove(kind: string, id: string) {
  if (!(await readKind(kind)).some((i) => i.id === id)) return; // já não existe. E o id só vira nome de arquivo depois desta conferência
  if (kind === "artigos") {
    await store("posts.json", (await load<PostRow[]>("posts.json")).filter((p) => p.slug !== id));
    await rm(path.join(CONTENT, "posts", `${id}.json`), { force: true });
  } else if (kind === "cases") await store("cases.json", (await load<CaseRow[]>("cases.json")).filter((c) => c.slug !== id));
  else if (kind === "servicos") {
    if (id === "analise-de-agua") throw new Refused("A página de Análise de Água é fixa no site e não pode ser apagada por aqui.");
    const menu = await load<MenuRow[]>("menu.json");
    await store("menu.json", menu.map((a) => ({ ...a, services: a.services.filter((s) => s.slug !== id) }))); // primeiro o menu, depois o serviço
    await store("services.json", (await load<ServiceRow[]>("services.json")).filter((s) => s.slug !== id));
  } else {
    const next = (await readKind(kind)).filter((i) => i.id !== id);
    if (kind === "banner") await keepBanner(next);
    await store(`${kind}.json`, next);
  }
}

async function sort(kind: string, ids: string[]) {
  if (!kinds[kind].sortable) throw new Refused("Esta lista não tem ordem para mudar.");
  const at = (i: Item) => { const n = ids.indexOf(i.id); return n < 0 ? ids.length : n; };
  await store(`${kind}.json`, (await readKind(kind)).sort((a, b) => at(a) - at(b)));
}

/** Uma gravação de cada vez, para duas não se atropelarem. */
let line: Promise<unknown> = Promise.resolve();
function queue<T>(job: () => Promise<T>): Promise<T> {
  const run = line.then(job, job);
  line = run.catch(() => {});
  return run;
}
export const saveItem = (kind: string, input: Record<string, unknown>) => queue(() => save(kind, input));
export const removeItem = (kind: string, id: string) => queue(() => remove(kind, id));
export const sortItems = (kind: string, ids: string[]) => queue(() => sort(kind, ids));
