"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { addLead, changeLead, day, isOpen, lossReasons, money, removeLead, showDay, showTime, stageName, stages, useAdmin, type Lead, type Stage } from "@/lib/admin/store";
import { areas } from "@/lib/content";
import { field, label, PageTitle, primary, quiet } from "./shell";

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const areaName = (slug: string) => areas.find((a) => a.slug === slug)?.name ?? "Área a definir";

/** Aspas e proteção contra texto que o Excel executaria como fórmula. */
const cell = (v: unknown) => { const t = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"`; };
function exportCsv(list: Lead[]) {
  const head = ["Recebido", "Nome", "Telefone", "E-mail", "Área", "Serviço", "Mensagem", "Etapa", "Responsável", "Valor", "Próximo contato", "Motivo da perda", "Origem"];
  const rows = list.map((l) => [showDay(l.criado), l.nome, l.fone, l.email, areaName(l.area), l.servico, l.msg, stageName(l.etapa), l.responsavel, l.valor ?? "", showDay(l.retorno), l.motivo, l.origem]);
  const url = URL.createObjectURL(new Blob(["\ufeff" + [head, ...rows].map((r) => r.map(cell).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = `pedidos-${day()}.csv`; a.click();
  URL.revokeObjectURL(url);
}

function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} aria-labelledby="gaveta" onCancel={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); /* salva o campo em edição */ onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-[31rem] bg-white text-body backdrop:bg-navy/60">
      <div className="min-h-full p-5 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4"><h2 id="gaveta" className="text-[1.375rem] leading-tight">{title}</h2><button type="button" onClick={onClose} className={quiet}>Fechar</button></div>
        {children}
      </div>
    </dialog>
  );
}

function Detail({ lead: l, team, onClose }: { lead: Lead; team: string[]; onClose: () => void }) {
  const [note, setNote] = useState("");
  const contact = "font-bold text-navy underline underline-offset-4 hover:text-red";
  const digits = l.fone.replace(/\D/g, "");
  return (
    <Drawer title={l.nome} onClose={onClose}>
      {l.exemplo && <p className="-mt-3 mb-4 text-[0.9375rem] font-bold text-red">Pedido de exemplo, com dados fictícios</p>}
      <p className="text-lg leading-normal text-navy">{l.msg}</p>
      <dl className="mt-4 grid grid-cols-[7rem_1fr] gap-y-1 text-[0.9375rem]">
        <dt>Telefone</dt><dd>{l.exemplo ? l.fone : <><a className={contact} href={`tel:+55${digits}`}>{l.fone}</a><a className={`${contact} ml-4`} href={`https://wa.me/55${digits}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></>}</dd>
        <dt>E-mail</dt><dd className="break-all">{l.exemplo || !l.email ? l.email || "Não informado" : <a className={contact} href={`mailto:${l.email}`}>{l.email}</a>}</dd>
        <dt>Serviço</dt><dd>{l.servico || "A definir"}</dd>
        <dt>Recebido</dt><dd>{showTime(l.criado)}, por {l.origem}</dd>
      </dl>
      <div className="mt-6 grid gap-4 rounded-2xl bg-paper p-4 sm:grid-cols-2">
        <label><span className={label}>Etapa</span><select value={l.etapa} onChange={(e) => changeLead(l.id, { etapa: e.target.value as Stage })} className={`${field} h-10`}>{stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label><span className={label}>Responsável</span><select value={l.responsavel} onChange={(e) => changeLead(l.id, { responsavel: e.target.value })} className={`${field} h-10`}><option value="">Ninguém</option>{[...new Set([...team, l.responsavel].filter(Boolean))].map((t) => <option key={t}>{t}</option>)}</select></label>
        <label className="sm:col-span-2"><span className={label}>Área</span><select value={l.area} onChange={(e) => changeLead(l.id, { area: e.target.value }, `Área: ${areaName(e.target.value)}`)} className={`${field} h-10`}><option value="">A definir</option>{areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select></label>
        <label><span className={label}>Valor da proposta (R$)</span><input key={l.valor} type="number" min={0} step={1} defaultValue={l.valor ?? ""} onBlur={(e) => { const v = e.target.value === "" ? null : Math.max(0, Math.round(Number(e.target.value))); if (v !== l.valor) changeLead(l.id, { valor: v }); }} className={`${field} h-10`} /></label>
        <label><span className={label}>Próximo contato</span><input key={l.retorno} type="date" defaultValue={l.retorno} onBlur={(e) => { if (e.target.value !== l.retorno) changeLead(l.id, { retorno: e.target.value }); }} className={`${field} h-10`} /></label>
        {l.etapa === "perdido" && <label className="sm:col-span-2"><span className={label}>Por que perdemos?</span><select value={l.motivo} onChange={(e) => changeLead(l.id, { motivo: e.target.value })} className={`${field} h-10`}><option value="">Escolha</option>{lossReasons.map((m) => <option key={m}>{m}</option>)}</select></label>}
      </div>
      <form className="mt-6" onSubmit={(e) => { e.preventDefault(); if (note.trim()) { changeLead(l.id, {}, note.trim()); setNote(""); } }}>
        <label><span className={label}>Anotação</span><textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="O que foi conversado?" className={`${field} py-2`} /></label>
        <button disabled={!note.trim()} className={`${primary} mt-2`}>Salvar anotação</button>
      </form>
      <h3 className="mt-7 text-base">Histórico</h3>
      <ol className="mt-2">{l.historico.map((h, i) => <li key={i} className="border-t-2 border-navy/8 py-2.5"><p className="whitespace-pre-wrap leading-snug text-navy">{h.texto}</p><p className="text-[0.875rem]">{h.quem}, {showTime(h.em)}</p></li>)}</ol>
      <button type="button" onClick={() => { if (confirm(`Apagar o pedido de ${l.nome}? Os dados da pessoa e o histórico somem de vez.`)) { onClose(); removeLead(l.id); } }} className="mt-5 min-h-10 font-bold text-red underline underline-offset-4">Apagar pedido</button>
    </Drawer>
  );
}

function NewLead({ onClose }: { onClose: (id?: string) => void }) {
  const [error, setError] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    if (!v("nome") || !v("msg") || (!v("fone") && !v("email"))) return setError("Preencha nome, pedido e pelo menos um contato.");
    const id = addLead({ nome: v("nome"), fone: v("fone"), email: v("email"), area: v("area"), servico: v("servico"), msg: v("msg"), origem: v("origem") }, true);
    if (id) onClose(id); else setError("Não foi possível salvar neste navegador.");
  }
  return (
    <Drawer title="Novo pedido" onClose={() => onClose()}>
      <form noValidate onSubmit={submit} className="grid gap-4">
        <label><span className={label}>Nome</span><input name="nome" className={`${field} h-10`} /></label>
        <div className="grid gap-4 sm:grid-cols-2"><label><span className={label}>Telefone</span><input name="fone" type="tel" className={`${field} h-10`} /></label><label><span className={label}>E-mail</span><input name="email" type="email" className={`${field} h-10`} /></label></div>
        <label><span className={label}>Área</span><select name="area" className={`${field} h-10`}><option value="">A definir</option>{areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select></label>
        <label><span className={label}>Serviço</span><input name="servico" list="servicos" className={`${field} h-10`} /><datalist id="servicos">{areas.flatMap((a) => a.services).map((s) => <option key={s.name} value={s.name} />)}</datalist></label>
        <label><span className={label}>O que a pessoa precisa</span><textarea name="msg" rows={3} className={`${field} py-2`} /></label>
        <label><span className={label}>Como chegou</span><select name="origem" className={`${field} h-10`}>{["WhatsApp", "Instagram", "Indicação", "Evento", "Prospecção", "Outro"].map((o) => <option key={o}>{o}</option>)}</select></label>
        <p role="alert" className="font-bold text-red empty:hidden">{error}</p>
        <button className={`${primary} justify-self-start`}>Cadastrar pedido</button>
      </form>
    </Drawer>
  );
}

function Due({ l }: { l: Lead }) {
  if (!l.retorno || !isOpen(l)) return null;
  const t = day();
  return <span className={`font-bold ${l.retorno <= t ? "text-red" : "text-navy"}`}>{l.retorno === t ? "Retornar hoje" : l.retorno < t ? `Atrasado: ${showDay(l.retorno).slice(0, 5)}` : `Retorno ${showDay(l.retorno).slice(0, 5)}`}</span>;
}

export function Leads() {
  const s = useAdmin();
  const [q, setQ] = useState("");
  const [area, setArea] = useState("");
  const [resp, setResp] = useState("");
  const [view, setView] = useState<"funil" | "lista">("funil");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [over, setOver] = useState<Stage | null>(null);
  useEffect(() => { const id = location.hash.slice(1); if (id) { setOpen(id); history.replaceState(null, "", location.pathname); } }, []);
  if (!s) return null;

  const words = plain(q).split(/\s+/).filter(Boolean);
  const list = s.leads.filter((l) => {
    const t = plain(`${l.nome} ${l.fone} ${l.email} ${l.servico} ${l.msg}`);
    return words.every((w) => t.includes(w)) && (!area || (area === "-" ? !l.area : l.area === area)) && (!resp || (resp === "-" ? !l.responsavel : l.responsavel === resp));
  });
  const lead = s.leads.find((l) => l.id === open);
  const team = s.equipe.filter((u) => u.perfil !== "marketing").map((u) => u.nome);
  const move = (id: string, etapa: Stage) => { const l = s.leads.find((x) => x.id === id); if (!l || l.etapa === etapa) return; changeLead(id, { etapa }); if (etapa === "perdido" && !l.motivo) setOpen(id); };
  const toggle = (v: typeof view, text: string) => <button type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`h-10 rounded-full px-4 text-[0.9375rem] font-bold ${view === v ? "bg-navy text-white" : "text-navy"}`}>{text}</button>;

  return (
    <>
      <PageTitle title="Pedidos de orçamento">
        <button type="button" onClick={() => exportCsv(list)} disabled={!list.length} className={quiet}>Exportar planilha</button>
        <button type="button" onClick={() => setAdding(true)} className={primary}>Novo pedido</button>
      </PageTitle>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="w-full sm:w-64"><span className="sr-only">Buscar pedido</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nome, contato ou texto" className={`${field} h-10`} /></label>
        <label className="max-sm:w-full"><span className="sr-only">Filtrar por área</span><select value={area} onChange={(e) => setArea(e.target.value)} className={`${field} h-10`}><option value="">Todas as áreas</option>{areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}<option value="-">Área a definir</option></select></label>
        <label className="max-sm:w-full"><span className="sr-only">Filtrar por responsável</span><select value={resp} onChange={(e) => setResp(e.target.value)} className={`${field} h-10`}><option value="">Todos os responsáveis</option>{team.map((t) => <option key={t}>{t}</option>)}<option value="-">Sem responsável</option></select></label>
        <div role="group" aria-label="Modo de ver" className="flex rounded-full bg-white sm:ml-auto">{toggle("funil", "Funil")}{toggle("lista", "Lista")}</div>
      </div>
      <p role="status" className="sr-only">{list.length} pedidos</p>

      {view === "funil" ? (
        <div className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 lg:-mx-8 lg:scroll-px-8 lg:px-8">
          {stages.map((e) => {
            const col = list.filter((l) => l.etapa === e.id);
            const sum = col.reduce((n, l) => n + (l.valor ?? 0), 0);
            return (
              <section key={e.id} aria-label={e.name} onDragOver={(ev) => { ev.preventDefault(); setOver(e.id); }} onDragLeave={(ev) => { if (!ev.currentTarget.contains(ev.relatedTarget as Node)) setOver(null); }} onDrop={(ev) => { ev.preventDefault(); setOver(null); move(ev.dataTransfer.getData("text/plain"), e.id); }}
                className={`min-h-[24rem] w-[15.5rem] shrink-0 snap-start rounded-2xl p-2 transition-colors ${over === e.id ? "bg-mist" : "bg-navy/6"}`}>
                <h2 className="flex items-baseline justify-between px-2 py-2 text-base">{e.name}<span className="text-[0.875rem] font-bold text-body">{col.length}{sum > 0 && `, ${money(sum)}`}</span></h2>
                <ul className="grid gap-2">
                  {col.map((l) => (
                    <li key={l.id}><button type="button" draggable onDragStart={(ev) => ev.dataTransfer.setData("text/plain", l.id)} onClick={() => setOpen(l.id)} className="block w-full rounded-xl bg-white p-3 text-left ring-navy transition-shadow hover:ring-2">
                      <span className="block font-extrabold leading-snug text-navy">{l.nome}</span>
                      <span className="block text-[0.875rem] font-bold">{l.servico || areaName(l.area)}</span>
                      <span className="mt-1.5 line-clamp-2 text-[0.875rem] leading-snug">{l.msg}</span>
                      <span className="mt-2 flex flex-wrap justify-between gap-x-3 text-[0.875rem]"><span>{l.responsavel || "Sem responsável"}</span><Due l={l} />{!isOpen(l) && l.motivo && <span>{l.motivo}</span>}</span>
                    </button></li>
                  ))}
                </ul>
                {col.length === 0 && <p className="px-2 py-3 text-[0.875rem]">Nenhum pedido aqui.</p>}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white">
          <table className="w-full min-w-[52rem] text-left text-[0.9375rem]">
            <thead><tr className="border-b-2 border-navy/12 text-navy">{["Cliente", "Serviço", "Etapa", "Responsável", "Valor", "Próximo contato", "Recebido"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-extrabold">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((l) => (
                <tr key={l.id} className="border-b-2 border-navy/8 last:border-0"><td className="px-4 py-1"><button type="button" onClick={() => setOpen(l.id)} className="min-h-10 text-left font-bold text-navy underline underline-offset-4 hover:text-red">{l.nome}</button></td>
                  <td className="px-4">{l.servico || areaName(l.area)}</td><td className="px-4">{stageName(l.etapa)}</td><td className="px-4">{l.responsavel || "Ninguém"}</td><td className="px-4">{l.valor === null ? "" : money(l.valor)}</td><td className="px-4"><Due l={l} /></td><td className="px-4">{showDay(l.criado)}</td></tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <p className="p-5">Nenhum pedido encontrado.</p>}
        </div>
      )}
      {lead && <Detail key={lead.id} lead={lead} team={team} onClose={() => setOpen(null)} />}
      {adding && <NewLead onClose={(id) => { setAdding(false); if (id) setOpen(id); }} />}
    </>
  );
}
