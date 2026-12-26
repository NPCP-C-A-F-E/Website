"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { frameLogo, send, shrink } from "@/lib/admin/api";
import { kinds, type Field } from "@/lib/admin/kinds";
import type { Item } from "@/lib/admin/store";
import { btn, field, label, PageTitle, primary, quiet } from "./shell";

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slugify = (s: string) => plain(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);

// eslint-disable-next-line @next/next/no-img-element -- a imagem pode ser um arquivo recém-escolhido (data:)
const Pic = ({ src, className }: { src?: string; className: string }) => (src ? <img src={src} alt="" loading="lazy" className={`${className} bg-paper object-cover`} /> : <span className={`${className} block bg-paper`} />);

export function ContentList({ kind, seed }: { kind: string; seed: Item[] }) {
  const router = useRouter();
  const [order, setOrder] = useState<string[] | null>(null); // a nova ordem aparece antes de o servidor responder
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [n, setN] = useState(20);
  const info = kinds[kind];
  const at = (i: Item) => { const n = order!.indexOf(i.id); return n < 0 ? 1e6 : n; };
  const all = order ? [...seed].sort((a, b) => at(a) - at(b)) : seed;
  const words = plain(q).split(/\s+/).filter(Boolean);
  const list = all.filter((i) => { const t = plain(`${i[info.title]} ${i[info.sub] ?? ""}`); return words.every((w) => t.includes(w)); });
  const move = (id: string, by: number) => { const ids = all.map((i) => i.id); const a = ids.indexOf(id); ids.splice(a, 1); ids.splice(a + by, 0, id); setOrder(ids); setError(""); void send({ acao: "ordenar", tipo: kind, ids }).then((r) => { if (r.erro) { setError(r.erro); setOrder(null); } router.refresh(); }); };
  const sortable = info.sortable && !words.length;
  return (
    <>
      <PageTitle title={info.name}><Link href={`/admin/conteudo/${kind}/novo`} className={primary}>{info.novo}</Link></PageTitle>
      {all.length > 8 && <label className="mb-4 block sm:w-80"><span className="sr-only">Buscar em {info.name}</span><input type="search" value={q} onChange={(e) => { setQ(e.target.value); setN(20); }} placeholder={`Buscar em ${info.name.toLowerCase()}`} className={`${field} h-10`} /></label>}
      <p role="alert" className="mb-4 font-bold text-red empty:hidden">{error}</p>
      {list.length === 0 ? <p className="rounded-2xl bg-white p-6">{all.length ? "Nada encontrado." : info.empty}</p> : (
        <ul className="rounded-2xl bg-white">
          {list.slice(0, n).map((i, k) => (
            <li key={i.id} className="flex items-center gap-4 border-b-2 border-navy/8 px-4 py-2.5 last:border-0">
              {info.image && <Pic src={i[info.image]} className="h-12 w-16 shrink-0 rounded-lg" />}
              <Link href={`/admin/conteudo/${kind}/${i.id}`} className="group min-w-0 flex-1 py-1"><span className="line-clamp-2 font-bold leading-snug text-navy group-hover:text-red group-hover:underline">{i[info.title]}</span>{info.sub && <span className="line-clamp-1 text-[0.875rem]">{i[info.sub]}</span>}</Link>
              {i.status === "rascunho" && <span className="shrink-0 text-[0.875rem] font-bold text-red">Rascunho</span>}
              {kind === "depoimentos" && i.autorizado === "A confirmar" && <span className="shrink-0 text-[0.875rem] font-bold text-red max-sm:hidden">Autorização a confirmar</span>}
              {sortable && list.length > 1 && <span className="flex shrink-0"><button type="button" disabled={k === 0} onClick={() => move(i.id, -1)} aria-label={`Subir ${i[info.title]}`} className="size-10 rounded-full text-lg font-bold text-navy hover:bg-paper disabled:opacity-25">↑</button><button type="button" disabled={k === list.length - 1} onClick={() => move(i.id, 1)} aria-label={`Descer ${i[info.title]}`} className="size-10 rounded-full text-lg font-bold text-navy hover:bg-paper disabled:opacity-25">↓</button></span>}
            </li>
          ))}
        </ul>
      )}
      {list.length > n && <button type="button" onClick={() => setN(n + 20)} className={`${quiet} mt-4`}>Mostrar mais ({list.length - n})</button>}
    </>
  );
}

function RichText({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current!.innerHTML = value; document.execCommand("defaultParagraphSeparator", false, "p"); }, []); // só na abertura: depois, quem manda é o editor
  const run = (cmd: string, arg?: string) => { ref.current!.focus(); document.execCommand(cmd, false, arg); onChange(ref.current!.innerHTML); };
  const tool = (text: string, f: () => void) => <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={f} className={`${btn} h-9! px-3! text-navy hover:bg-mist`}>{text}</button>;
  return (
    <div className="rounded-lg border-2 border-navy/35 bg-white focus-within:border-navy">
      <div role="toolbar" aria-label="Formatar texto" className="sticky top-0 z-10 flex flex-wrap rounded-t-lg border-b-2 border-navy/12 bg-paper p-1">
        {tool("Subtítulo", () => run("formatBlock", "h2"))}{tool("Parágrafo", () => run("formatBlock", "p"))}{tool("Negrito", () => run("bold"))}{tool("Lista", () => run("insertUnorderedList"))}
        {tool("Link", () => { const u = prompt("Endereço do link (https://… ou /pagina)")?.trim(); if (!u) return; if (/^(https?:\/\/|\/(?!\/)|mailto:|tel:)/i.test(u)) run("createLink", u); else alert("Use um endereço que comece com https:// ou com / para páginas do site."); })}
        {tool("Tirar link", () => run("unlink"))}{tool("Desfazer", () => run("undo"))}
      </div>
      <div ref={ref} id={id} role="textbox" aria-multiline aria-labelledby={`${id}-nome`} contentEditable suppressContentEditableWarning onInput={(e) => onChange(e.currentTarget.innerHTML)}
        onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }} className="prose max-h-[34rem] min-h-52 overflow-y-auto px-4 py-4 outline-none" />
    </div>
  );
}

function Input({ kind, f, value, bad, set }: { kind: string; f: Field; value: string; bad: boolean; set: (v: string) => void }) {
  const [busy, setBusy] = useState("");
  const id = `campo-${f.key}`;
  const common = { id, "aria-invalid": bad || undefined, "aria-describedby": f.hint ? `${id}-dica` : undefined };
  return (
    <div className="min-w-0">
      <label id={`${id}-nome`} htmlFor={id} className={label}>{f.label}{!f.required && <span className="font-medium text-body"> (opcional)</span>}</label>
      {f.type === "area" ? <textarea {...common} value={value} onChange={(e) => set(e.target.value)} rows={f.key === "texto" ? 6 : 3} className={`${field} py-2`} />
        : f.type === "select" ? <select {...common} value={value} onChange={(e) => set(e.target.value)} className={`${field} h-10`}><option value="">Escolha</option>{[...new Set([...f.options!, value].filter(Boolean))].map((o) => <option key={o}>{o}</option>)}</select>
        : f.type === "html" ? <RichText id={id} value={value} onChange={set} />
        : f.type === "image" ? (
          <div className="flex flex-wrap items-center gap-4"><Pic src={value} className="h-24 w-36 rounded-lg" />
            <div className="min-w-0 max-w-full"><input {...common} type="file" accept="image/png,image/jpeg,image/webp" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; setBusy("Preparando a imagem…"); try { set(await (kind === "parceiros" ? frameLogo(file) : shrink(file, kind === "banner" ? 2000 : 1400))); setBusy(""); } catch { setBusy(kind === "parceiros" ? "Não consegui usar esse logo. Se ele for branco, envie a versão colorida." : "Não consegui abrir essa imagem."); } }} className="w-full max-w-full text-[0.9375rem] file:mr-3 file:h-10 file:cursor-pointer file:rounded-full file:border-0 file:bg-navy file:px-4 file:font-bold file:text-white" />
              {value && <button type="button" onClick={() => set("")} className="block min-h-10 font-bold text-navy underline underline-offset-4">Tirar imagem</button>}<p role="status" className="text-[0.875rem] font-bold text-red">{busy}</p></div></div>
        ) : <input {...common} value={value} onChange={(e) => set(e.target.value)} className={`${field} h-10`} />}
      <div className="flex justify-between gap-4 text-[0.875rem]">
        <p id={`${id}-dica`} className="mt-1">{bad ? <strong className="text-red">Preencha este campo.</strong> : f.hint}</p>
        {f.ideal && <p className={`mt-1 shrink-0 ${value.length > f.ideal ? "font-bold text-red" : ""}`}>{value.length} de {f.ideal} letras</p>}
      </div>
    </div>
  );
}

/** Onde cada conteúdo sem página própria aparece no site. */
const shown: Record<string, string> = { banner: "/", parceiros: "/", depoimentos: "/#depoimentos", diretores: "/sobre#diretoria-t" };
const done = (i: Item) => (i.status === "rascunho" ? "Salvo como rascunho. Ainda não aparece no site." : "Salvo. Já está no site deste computador.");

/** item: null cria um novo. */
export function ContentEditor({ kind, item }: { kind: string; item: Item | null }) {
  const info = kinds[kind];
  const router = useRouter();
  const fixedPage = kind === "servicos" && item?.id === "analise-de-agua"; // tem página própria, com o texto no código
  const fields = info.fields.filter((f) => !(fixedPage && f.key === "corpo"));
  const [data, setData] = useState<Item>(item ?? { id: "", status: kind === "artigos" ? "rascunho" : "publicado" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  useEffect(() => { // chegou aqui logo depois de criar
    if (item && location.search === "?salvo") { setSaved(done(item)); history.replaceState(null, "", location.pathname); }
  }, [item]);
  const [bad, setBad] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const back = `/admin/conteudo/${kind}`;
  const set = (k: string, v: string) => { setData((d) => ({ ...d, [k]: v })); setDirty(true); setSaved(""); };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const missing = fields.filter((f) => f.required && !data[f.key]?.trim()).map((f) => f.key);
    setBad(missing); setError("");
    if (missing.length) { document.getElementById(`campo-${missing[0]}`)?.focus(); return; }
    setBusy(true);
    const r = await send({ acao: "salvar", tipo: kind, item: data });
    setBusy(false);
    if (!r.item) { setError(r.erro ?? "Não consegui salvar."); return; }
    setDirty(false);
    if (!item) { router.replace(`${back}/${r.item.id}?salvo`); return; }
    setData({ ...r.item, corpo: data.corpo ?? r.item.corpo ?? "" });
    setSaved(done(r.item));
    router.refresh();
  }
  async function erase() {
    if (!item || !confirm(`Apagar "${data[info.title]}" do site?${info.page && item.status === "publicado" ? ` O endereço /${item.id} deixa de existir.` : ""}`)) return;
    setBusy(true);
    const r = await send({ acao: "apagar", tipo: kind, id: item.id });
    setBusy(false);
    if (r.erro) { setError(r.erro); return; }
    setDirty(false);
    router.push(back); router.refresh();
  }
  return (
    <form noValidate onSubmit={submit} className="max-w-[60rem]" aria-busy={busy}>
      <Link href={back} onClick={(e) => { if (dirty && !confirm("Sair sem salvar?")) e.preventDefault(); }} className="mb-1 inline-flex min-h-10 items-center font-bold text-navy underline underline-offset-4 hover:text-red">{info.name}</Link>
      <PageTitle title={item ? data[info.title] || `Editar ${info.one}` : info.novo}>
        {item && item.status === "publicado" && <Link href={info.page ? `/${item.id}` : shown[kind]} target="_blank" className={quiet}>Ver no site</Link>}
      </PageTitle>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 rounded-2xl bg-white p-5 lg:p-6">{fixedPage && <p className="rounded-lg bg-paper p-4 leading-snug">O texto da página de Análise de Água é fixo e não muda por aqui. O nome, a foto e os textos do Google mudam.</p>}
          {fields.map((f) => <Input key={f.key} kind={kind} f={f} value={data[f.key] ?? ""} bad={bad.includes(f.key)} set={(v) => set(f.key, v)} />)}</div>
        <aside className="grid gap-4 rounded-2xl bg-white p-5 lg:sticky lg:top-6">
          <label><span className={label}>Situação</span><select value={data.status} onChange={(e) => set("status", e.target.value)} className={`${field} h-10`}><option value="publicado">Publicado</option><option value="rascunho">Rascunho</option></select></label>
          <button disabled={busy} className={primary}>{busy ? "Salvando…" : "Salvar"}</button>
          <p role="alert" className="text-[0.9375rem] font-bold text-red empty:hidden">{error}</p>
          <p role="status" className="text-[0.9375rem] font-bold text-navy empty:hidden">{saved}</p>
          {info.page && <p className="text-[0.875rem] leading-snug">Endereço: <span className="break-all font-bold text-navy">/{data.id || slugify(data[info.title] ?? "") || "…"}</span>{item && ". Não muda ao editar o título, para não perder posição no Google."}</p>}
          {item && !fixedPage && <button type="button" disabled={busy} onClick={erase} className="min-h-10 justify-self-start font-bold text-red underline underline-offset-4">Apagar</button>}
        </aside>
      </div>
    </form>
  );
}
