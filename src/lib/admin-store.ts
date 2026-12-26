"use client";

import { useSyncExternalStore } from "react";

/* Dados do painel de demonstração. Ficam SÓ no navegador (localStorage), sem servidor e sem login de verdade.
   Na versão final, estas funções passam a falar com o banco e a permissão é conferida no servidor. */

export type Role = "diretoria" | "comercial" | "marketing";
export const roles: Record<Role, { name: string; text: string; can: ("pedidos" | "conteudo" | "equipe")[] }> = {
  diretoria: { name: "Diretoria", text: "Vê e edita tudo, inclusive a equipe.", can: ["pedidos", "conteudo", "equipe"] },
  comercial: { name: "Comercial", text: "Cuida dos pedidos de orçamento.", can: ["pedidos"] },
  marketing: { name: "Marketing", text: "Edita o conteúdo do site. Não vê dados de clientes.", can: ["conteudo"] },
};

export const stages = [
  { id: "novo", name: "Novo" },
  { id: "contato", name: "Em contato" },
  { id: "diagnostico", name: "Diagnóstico" },
  { id: "proposta", name: "Proposta enviada" },
  { id: "ganho", name: "Fechado" },
  { id: "perdido", name: "Perdido" },
] as const;
export type Stage = (typeof stages)[number]["id"];
export const stageName = (id: Stage) => stages.find((s) => s.id === id)!.name;
export const isOpen = (l: Lead) => l.etapa !== "ganho" && l.etapa !== "perdido";
export const lossReasons = ["Preço", "Prazo", "Não respondeu", "Fora do que fazemos", "Fechou com outra empresa", "Outro"];

export type Note = { em: string; quem: string; texto: string };
export type Lead = {
  id: string; nome: string; fone: string; email: string; area: string; servico: string; msg: string; origem: string;
  etapa: Stage; responsavel: string; valor: number | null; retorno: string; motivo: string; criado: string; exemplo: boolean; historico: Note[];
};
export type User = { id: string; nome: string; email: string; perfil: Role };
export type Item = { id: string; status: "publicado" | "rascunho"; [field: string]: string };
type Kind = { itens: Record<string, Item | null>; ordem?: string[] };
type State = { perfil: Role | null; leads: Lead[]; equipe: User[]; conteudo: Record<string, Kind> };

const KEY = "cimatecjr-painel-v1";
export const uid = () => crypto.randomUUID();
export const day = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export const showDay = (iso: string) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");
export const showTime = (iso: string) => new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
export const money = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

/** Pedidos de exemplo: nomes, contatos e valores fictícios, sempre marcados como exemplo na tela. */
function samples(): Lead[] {
  const rows: [string, string, string, string, Stage, string, number | null, number | null, number, string?][] = [
    ["quimica-ambiental-e-alimentos", "Análise de Água", "Preciso analisar a água do poço do condomínio.", "/analise-de-agua", "novo", "", null, null, 0],
    ["tecnologia-e-software", "Desenvolvimento de Websites", "Quero um site para a minha loja de roupas.", "/desenvolvimento-de-websites", "novo", "", null, null, -1],
    ["", "", "Tenho uma ideia de produto e não sei por onde começar.", "/contato", "novo", "", null, null, -3],
    ["construcao-civil-e-arquitetura", "Projeto Arquitetônico", "Vou reformar uma casa de dois quartos.", "/projeto-arquitetura", "contato", "Pessoa A", null, -1, -5],
    ["eletrica-e-energia-solar", "Sistemas Fotovoltaicos", "Quero reduzir a conta de luz da padaria.", "/projeto-de-sistemas-fotovoltaicos", "contato", "Pessoa B", null, 2, -6],
    ["projetos-mecanicos", "Modelagem 3D", "Preciso do modelo 3D de uma peça para usinagem.", "/modelagem-3d", "diagnostico", "Pessoa A", 1200, 0, -9],
    ["gestao-e-desenvolvimento-de-negocios", "Plano de Negócios", "Quero abrir uma cafeteria no ano que vem.", "/plano-de-negocios", "diagnostico", "Pessoa B", 1800, 4, -11],
    ["quimica-ambiental-e-alimentos", "Rotulagem", "Preciso da tabela nutricional de três geleias.", "/rotulagem", "proposta", "Pessoa A", 900, 1, -15],
    ["construcao-civil-e-arquitetura", "Levantamento Cadastral", "O imóvel não tem planta e preciso regularizar.", "/levantamento-cadastral", "proposta", "Pessoa B", 2400, -2, -18],
    ["eletrica-e-energia-solar", "Instalações Elétricas", "A instalação do escritório é antiga.", "/projeto-de-instalacoes-eletricas", "ganho", "Pessoa A", 3100, null, -27],
    ["tecnologia-e-software", "Aplicativos Móveis", "Quero um aplicativo de entregas.", "/aplicativos-moveis", "perdido", "Pessoa B", 8000, null, -30, "Prazo"],
  ];
  return rows.map(([area, servico, msg, origem, etapa, responsavel, valor, retorno, ago, motivo], i) => {
    const n = String(i + 1).padStart(2, "0");
    const criado = new Date(Date.now() + ago * 864e5 - (i + 1) * 9e5).toISOString();
    return {
      id: `exemplo-${n}`, nome: `Cliente exemplo ${n}`, fone: "(71) 00000-0000", email: `cliente${n}@exemplo.com`, area, servico, msg, origem, etapa, responsavel, valor,
      retorno: retorno === null ? "" : day(retorno), motivo: motivo ?? "", criado, exemplo: true, historico: [{ em: criado, quem: "Site", texto: "Pedido recebido pelo formulário." }],
    };
  });
}

const fresh = (): State => ({
  perfil: null, leads: samples(), conteudo: {},
  equipe: [
    { id: "a", nome: "Pessoa A", email: "pessoa.a@exemplo.com", perfil: "comercial" },
    { id: "b", nome: "Pessoa B", email: "pessoa.b@exemplo.com", perfil: "comercial" },
    { id: "c", nome: "Pessoa C", email: "pessoa.c@exemplo.com", perfil: "marketing" },
  ],
});

let cache: State | null = null;
const listeners = new Set<() => void>();
function read(): State {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { /* dado corrompido: recomeça */ }
  return (cache ??= fresh());
}
/** Grava e avisa as telas. Devolve false se o navegador não tiver mais espaço (imagens demais). */
function write(next: State): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { return false; }
  cache = next;
  listeners.forEach((f) => f());
  return true;
}
function subscribe(f: () => void) {
  const other = (e: StorageEvent) => { if (e.key === KEY || e.key === null) { cache = null; f(); } };
  listeners.add(f);
  window.addEventListener("storage", other); // pedido enviado em outra aba aparece na hora
  return () => { listeners.delete(f); window.removeEventListener("storage", other); };
}
/** null enquanto a página ainda não chegou ao navegador. */
export const useAdmin = () => useSyncExternalStore<State | null>(subscribe, read, () => null);

const who = (s: State) => (s.perfil ? roles[s.perfil].name : "Site");

export const enter = (perfil: Role | null) => write({ ...read(), perfil });
export const reset = () => write({ ...fresh(), perfil: read().perfil });
export const dropSamples = () => { const s = read(); return write({ ...s, leads: s.leads.filter((l) => !l.exemplo) }); };

export function addLead(data: Pick<Lead, "nome" | "fone" | "email" | "area" | "servico" | "msg" | "origem">, manual = false) {
  cache = null; // a aba do site pode estar com uma cópia antiga
  const s = read();
  const now = new Date().toISOString();
  const lead: Lead = {
    ...data, id: uid(), etapa: "novo", responsavel: "", valor: null, retorno: "", motivo: "", criado: now, exemplo: false,
    historico: [{ em: now, quem: manual ? who(s) : "Site", texto: manual ? "Pedido cadastrado à mão." : "Pedido recebido pelo formulário." }],
  };
  return write({ ...s, leads: [lead, ...s.leads] }) ? lead.id : null;
}
/** Muda o pedido e registra no histórico o que mudou. */
export function changeLead(id: string, patch: Partial<Lead>, note?: string) {
  const s = read();
  const em = new Date().toISOString();
  return write({
    ...s,
    leads: s.leads.map((l) => {
      if (l.id !== id) return l;
      const said: string[] = note ? [note] : [];
      if (patch.etapa && patch.etapa !== l.etapa) said.push(`Etapa: ${stageName(l.etapa)} → ${stageName(patch.etapa)}`);
      if (patch.responsavel !== undefined && patch.responsavel !== l.responsavel) said.push(`Responsável: ${patch.responsavel || "ninguém"}`);
      if (patch.valor !== undefined && patch.valor !== l.valor) said.push(`Valor: ${patch.valor === null ? "sem valor" : money(patch.valor)}`);
      if (patch.retorno !== undefined && patch.retorno !== l.retorno) said.push(`Próximo contato: ${showDay(patch.retorno) || "sem data"}`);
      if (patch.motivo && patch.motivo !== l.motivo) said.push(`Motivo da perda: ${patch.motivo}`);
      return { ...l, ...patch, historico: [...said.map((texto) => ({ em, quem: who(s), texto })), ...l.historico] };
    }),
  });
}
export const removeLead = (id: string) => { const s = read(); return write({ ...s, leads: s.leads.filter((l) => l.id !== id) }); };

export const saveUser = (u: User) => { const s = read(); return write({ ...s, equipe: s.equipe.some((x) => x.id === u.id) ? s.equipe.map((x) => (x.id === u.id ? u : x)) : [...s.equipe, u] }); };
export const removeUser = (id: string) => { const s = read(); return write({ ...s, equipe: s.equipe.filter((x) => x.id !== id) }); };

function changeKind(kind: string, f: (k: Kind) => Kind) {
  const s = read();
  return write({ ...s, conteudo: { ...s.conteudo, [kind]: f(s.conteudo[kind] ?? { itens: {} }) } });
}
export const saveItem = (kind: string, item: Item) => changeKind(kind, (k) => ({ ...k, itens: { ...k.itens, [item.id]: item } }));
export const removeItem = (kind: string, id: string) => changeKind(kind, (k) => ({ ...k, itens: { ...k.itens, [id]: null } }));
export const sortItems = (kind: string, ordem: string[]) => changeKind(kind, (k) => ({ ...k, ordem }));

/** Conteúdo do site com as edições deste navegador por cima. */
export function merge(seed: Item[], kind?: Kind): Item[] {
  if (!kind) return seed;
  const known = new Set(seed.map((i) => i.id));
  const added = Object.values(kind.itens).filter((i): i is Item => !!i && !known.has(i.id)).reverse();
  const list = [...added, ...seed.flatMap((i) => (kind.itens[i.id] === null ? [] : [kind.itens[i.id] ?? i]))];
  if (!kind.ordem) return list;
  const at = (i: Item) => { const n = kind.ordem!.indexOf(i.id); return n < 0 ? 1e6 : n; };
  return list.sort((a, b) => at(a) - at(b));
}
