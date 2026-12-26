import { kinds } from "@/lib/admin/kinds";
import { Refused, removeItem, saveItem, sortItems } from "@/server/content-files";

/** Grava o que o painel edita. Sem login de verdade, só responde no próprio computador e nunca no site publicado. */
function here(req: Request) {
  if (process.env.NODE_ENV === "production") return false;
  const host = req.headers.get("host") ?? "";
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return false;
  const from = req.headers.get("x-forwarded-for"); // o Next preenche com o endereço de quem chamou
  if (from && !from.split(",").every((ip) => /^(::1|(::ffff:)?127\.0\.0\.1)$/.test(ip.trim()))) return false;
  const origin = req.headers.get("origin"); // outro site aberto no navegador não pode gravar
  return !!origin && URL.canParse(origin) && new URL(origin).host === host && !!req.headers.get("content-type")?.startsWith("application/json");
}

export async function POST(req: Request) {
  if (!here(req)) return new Response(null, { status: 404 });
  try {
    const { acao, tipo, item, id, ids } = await req.json();
    if (typeof tipo !== "string" || !Object.hasOwn(kinds, tipo)) throw new Refused("Tipo de conteúdo desconhecido.");
    if (acao === "salvar" && item && typeof item === "object") return Response.json({ item: await saveItem(tipo, item) });
    if (acao === "apagar" && typeof id === "string") await removeItem(tipo, id);
    else if (acao === "ordenar" && Array.isArray(ids)) await sortItems(tipo, ids.map(String));
    else throw new Refused("Pedido incompleto.");
    return Response.json({});
  } catch (e) {
    if (e instanceof Refused) return Response.json({ erro: e.message }, { status: 400 });
    console.error(e);
    return Response.json({ erro: "Não consegui gravar no projeto. Tente de novo." }, { status: 500 });
  }
}
