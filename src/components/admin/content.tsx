"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { kinds, type Field } from "@/lib/admin-kinds";
import { merge, removeItem, saveItem, sortItems, useAdmin, type Item } from "@/lib/admin-store";
import { btn, field, label, PageTitle, primary, quiet } from "./shell";

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slugify = (s: string) => plain(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);

// eslint-disable-next-line @next/next/no-img-element -- a imagem pode ser um arquivo recém-escolhido (data:)
const Pic = ({ src, className }: { src?: string; className: string }) => (src ? <img src={src} alt="" loading="lazy" className={`${className} bg-paper object-cover`} /> : <span className={`${className} block bg-paper`} />);

export function ContentList({ kind, seed }: { kind: string; seed: Item[] }) {
  const s = useAdmin();
  const [q, setQ] = useState("");
  const [n, setN] = useState(20);
  const info = kinds[kind];
  if (!s) return null;
  const all = merge(seed, s.conteudo[kind]);
  const words = plain(q).split(/\s+/).filter(Boolean);
  const list = all.filter((i) => { const t = plain(`${i[info.title]} ${i[info.sub] ?? ""}`); return words.every((w) => t.includes(w)); });
  const move = (id: string, by: number) => { const ids = all.map((i) => i.id); const a = ids.indexOf(id); ids.splice(a, 1); ids.splice(a + by, 0, id); sortItems(kind, ids); };
  const sortable = info.sortable && !words.length;
  return (
    <>
      <PageTitle title={info.name}><Link href={`/admin/conteudo/${kind}/novo`} className={primary}>{info.novo}</Link></PageTitle>
      {all.length > 8 && <label className="mb-4 block sm:w-80"><span className="sr-only">Buscar em {info.name}</span><input type="search" value={q} onChange={(e) => { setQ(e.target.value); setN(20); }} placeholder={`Buscar em ${info.name.toLowerCase()}`} className={`${field} h-10`} /></label>}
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

/** Reduz a foto antes de guardar, para caber no navegador. */
async function shrink(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/webp", 0.78);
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

function Input({ f, value, bad, set }: { f: Field; value: string; bad: boolean; set: (v: string) => void }) {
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
            <div className="min-w-0 max-w-full"><input {...common} type="file" accept="image/png,image/jpeg,image/webp" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; setBusy("Preparando a imagem…"); try { set(await shrink(file)); setBusy(""); } catch { setBusy("Não consegui abrir essa imagem."); } }} className="w-full max-w-full text-[0.9375rem] file:mr-3 file:h-10 file:cursor-pointer file:rounded-full file:border-0 file:bg-navy file:px-4 file:font-bold file:text-white" />
              {value && <button type="button" onClick={() => set("")} className="block min-h-10 font-bold text-navy underline underline-offset-4">Tirar imagem</button>}<p role="status" className="text-[0.875rem] font-bold text-red">{busy}</p></div></div>
        ) : <input {...common} value={value} onChange={(e) => set(e.target.value)} className={`${field} h-10`} />}
      <div className="flex justify-between gap-4 text-[0.875rem]">
        <p id={`${id}-dica`} className="mt-1">{bad ? <strong className="text-red">Preencha este campo.</strong> : f.hint}</p>
        {f.ideal && <p className={`mt-1 shrink-0 ${value.length > f.ideal ? "font-bold text-red" : ""}`}>{value.length} de {f.ideal} letras</p>}
      </div>
    </div>
  );
}

export function ContentEditor({ kind, id, seed, html }: { kind: string; id: string; seed: Item[]; html?: string }) {
  const s = useAdmin();
  if (!s) return null;
  const item = id === "novo" ? null : merge(seed, s.conteudo[kind]).find((i) => i.id === id);
  if (item === undefined) return <><PageTitle title="Não encontrado" /><Link href={`/admin/conteudo/${kind}`} className={quiet}>Voltar à lista</Link></>;
  return <Editor key={id} kind={kind} item={item && { ...item, corpo: item.corpo ?? html ?? "" }} isPage={seed.some((i) => i.id === id)} taken={[...seed.map((i) => i.id), ...Object.keys(s.conteudo[kind]?.itens ?? {})]} />;
}

function Editor({ kind, item, isPage, taken }: { kind: string; item: Item | null; isPage: boolean; taken: string[] }) {
  const info = kinds[kind];
  const router = useRouter();
  const [data, setData] = useState<Item>(item ?? { id: "", status: "rascunho" });
  const [saved, setSaved] = useState("");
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

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const missing = info.fields.filter((f) => f.required && !data[f.key]?.trim()).map((f) => f.key);
    setBad(missing);
    if (missing.length) { document.getElementById(`campo-${missing[0]}`)?.focus(); return; }
    let id = data.id;
    if (!id) { const base = slugify(data[info.title]) || "item"; id = base; for (let n = 2; taken.includes(id) || id === "novo"; n++) id = `${base}-${n}`; }
    if (!saveItem(kind, { ...data, id })) { setSaved("Sem espaço neste navegador. Use uma imagem menor."); return; }
    setDirty(false);
    if (!item) router.replace(`${back}/${id}`);
    else setSaved("Salvo neste navegador.");
  }
  return (
    <form noValidate onSubmit={submit} className="max-w-[60rem]">
      <Link href={back} onClick={(e) => { if (dirty && !confirm("Sair sem salvar?")) e.preventDefault(); }} className="mb-1 inline-flex min-h-10 items-center font-bold text-navy underline underline-offset-4 hover:text-red">{info.name}</Link>
      <PageTitle title={item ? data[info.title] || `Editar ${info.one}` : info.novo}>
        {isPage && info.page && <Link href={`/${data.id}`} target="_blank" className={quiet}>Ver a página no site</Link>}
      </PageTitle>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 rounded-2xl bg-white p-5 lg:p-6">{info.fields.map((f) => <Input key={f.key} f={f} value={data[f.key] ?? ""} bad={bad.includes(f.key)} set={(v) => set(f.key, v)} />)}</div>
        <aside className="grid gap-4 rounded-2xl bg-white p-5 lg:sticky lg:top-6">
          <label><span className={label}>Situação</span><select value={data.status} onChange={(e) => set("status", e.target.value)} className={`${field} h-10`}><option value="publicado">Publicado</option><option value="rascunho">Rascunho</option></select></label>
          <button className={primary}>Salvar</button>
          <p role="status" className="text-[0.9375rem] font-bold text-navy empty:hidden">{saved}</p>
          {info.page && <p className="text-[0.875rem] leading-snug">Endereço: <span className="break-all font-bold text-navy">/{data.id || slugify(data[info.title] ?? "") || "…"}</span>{item && ". Não muda ao editar o título, para não perder posição no Google."}</p>}
          {item && <button type="button" onClick={() => { if (confirm(`Apagar "${data[info.title]}"?`)) { setDirty(false); router.push(back); removeItem(kind, item.id); } }} className="min-h-10 justify-self-start font-bold text-red underline underline-offset-4">Apagar</button>}
        </aside>
      </div>
    </form>
  );
}
