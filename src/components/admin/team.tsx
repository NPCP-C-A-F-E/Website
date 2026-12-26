"use client";

import { useState, type FormEvent } from "react";
import { removeUser, roles, saveUser, uid, useAdmin, type Role } from "@/lib/admin-store";
import { field, label, PageTitle, primary } from "./shell";

const parts = [["pedidos", "Ver e mover pedidos"], ["conteudo", "Editar o conteúdo do site"], ["equipe", "Gerenciar a equipe"]] as const;

export function Team() {
  const s = useAdmin();
  const [error, setError] = useState("");
  if (!s) return null;
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const nome = String(f.get("nome")).trim(), email = String(f.get("email")).trim();
    if (!nome || !/^\S+@\S+\.\S+$/.test(email)) return setError("Preencha o nome e um e-mail válido.");
    if (s!.equipe.some((u) => u.email.toLowerCase() === email.toLowerCase())) return setError("Esse e-mail já está na equipe.");
    saveUser({ id: uid(), nome, email, perfil: f.get("perfil") as Role });
    setError(""); form.reset();
  }
  return (
    <>
      <PageTitle title="Equipe" />
      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="pessoas" className="rounded-2xl bg-white p-5 lg:p-6">
          <h2 id="pessoas" className="text-lg">Quem acessa o painel</h2>
          <ul className="mt-2">
            {s.equipe.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b-2 border-navy/8 py-3">
                <span className="min-w-40 flex-1"><strong className="block text-navy">{u.nome}</strong><span className="break-all text-[0.9375rem]">{u.email}</span></span>
                <label><span className="sr-only">Perfil de {u.nome}</span><select value={u.perfil} onChange={(e) => saveUser({ ...u, perfil: e.target.value as Role })} className={`${field} h-10`}>{(Object.keys(roles) as Role[]).map((r) => <option key={r} value={r}>{roles[r].name}</option>)}</select></label>
                <button type="button" onClick={() => { if (confirm(`Tirar o acesso de ${u.nome}?`)) removeUser(u.id); }} aria-label={`Tirar o acesso de ${u.nome}`} className="min-h-10 font-bold text-red underline underline-offset-4">Tirar acesso</button>
              </li>
            ))}
          </ul>
          <form noValidate onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label><span className={label}>Nome</span><input name="nome" className={`${field} h-10`} /></label>
            <label><span className={label}>E-mail</span><input name="email" type="email" className={`${field} h-10`} /></label>
            <label><span className={label}>Perfil</span><select name="perfil" defaultValue="comercial" className={`${field} h-10`}>{(Object.keys(roles) as Role[]).map((r) => <option key={r} value={r}>{roles[r].name}</option>)}</select></label>
            <button className={`${primary} self-end justify-self-start`}>Adicionar pessoa</button>
            <p role="alert" className="font-bold text-red empty:hidden sm:col-span-2">{error}</p>
          </form>
        </section>
        <section aria-labelledby="perfis" className="overflow-x-auto rounded-2xl bg-white p-5 lg:p-6">
          <h2 id="perfis" className="text-lg">O que cada perfil faz</h2>
          <table className="mt-3 w-full text-left text-[0.9375rem]">
            <thead><tr className="border-b-2 border-navy/12 text-navy"><th scope="col" className="py-2"><span className="sr-only">Permissão</span></th>{Object.values(roles).map((r) => <th key={r.name} scope="col" className="px-2 py-2 text-center font-bold">{r.name}</th>)}</tr></thead>
            <tbody>{parts.map(([k, text]) => <tr key={k} className="border-b-2 border-navy/8 last:border-0"><th scope="row" className="py-3 pr-2 font-medium">{text}</th>{Object.values(roles).map((r) => <td key={r.name} className={`px-2 text-center font-bold ${r.can.includes(k) ? "text-navy" : "text-body"}`}>{r.can.includes(k) ? "Sim" : "Não"}</td>)}</tr>)}</tbody>
          </table>
        </section>
      </div>
    </>
  );
}
