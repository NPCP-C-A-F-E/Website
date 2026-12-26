"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { frameLogo, send } from "@/lib/admin/api";
import { kinds } from "@/lib/admin/kinds";
import { dropOld, oldEdits, useAdmin } from "@/lib/admin/store";
import { primary, quiet } from "./shell";

/** Aviso para quem editou o conteúdo antes de o painel gravar no projeto: publica ou descarta o que ficou no navegador. */
export function OldEdits() {
  const s = useAdmin();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const old = s ? oldEdits(s).filter(([k]) => Object.hasOwn(kinds, k)) : [];
  if (!old.length) return null;
  const names = old.flatMap(([k, v]) => { const l = Object.values(v.itens).map((i) => (i ? `${kinds[k].name}: ${i[kinds[k].title]}` : `${kinds[k].name}: um item apagado`)); return l.length ? l : [`${kinds[k].name}: nova ordem`]; });

  async function publish() {
    setBusy(true);
    const bad: string[] = [];
    for (const [tipo, v] of old) {
      const ok: string[] = [];
      const ids: Record<string, string> = {};
      for (const [id, item] of Object.entries(v.itens)) {
        let next = item;
        if (item && tipo === "parceiros" && item.logo?.startsWith("data:")) try { next = { ...item, logo: await frameLogo(await (await fetch(item.logo)).blob()) }; } catch { /* envia como está */ }
        const r = next ? await send({ acao: "salvar", tipo, item: next }) : await send({ acao: "apagar", tipo, id });
        if (r.erro) bad.push(`${item?.[kinds[tipo].title] ?? "Item apagado"}: ${r.erro}`);
        else { ok.push(id); if (r.item) ids[id] = r.item.id; }
      }
      if (v.ordem) await send({ acao: "ordenar", tipo, ids: v.ordem.map((id) => ids[id] ?? id) });
      dropOld(tipo, ok);
    }
    setErrors(bad); setBusy(false);
    router.refresh();
  }
  return (
    <section aria-labelledby="antigas" className="mb-6 rounded-2xl border-2 border-red bg-white p-5">
      <h2 id="antigas" className="text-lg">Edições que ainda não foram para o site</h2>
      <p className="mt-1">Você salvou estas mudanças quando o painel ainda não estava ligado ao site:</p>
      <ul className="mt-2 list-disc pl-5 font-bold text-navy">{names.map((n, i) => <li key={i}>{n}</li>)}</ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={publish} className={primary}>{busy ? "Enviando…" : "Colocar no site"}</button>
        <button type="button" disabled={busy} onClick={() => { if (confirm("Descartar estas edições? Não dá para desfazer.")) old.forEach(([k]) => dropOld(k)); }} className={quiet}>Descartar</button>
      </div>
      <ul role="alert" className="mt-3 font-bold text-red empty:hidden">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
    </section>
  );
}
