import type { Item } from "./store";

type Order = { acao: "salvar"; tipo: string; item: Partial<Item> } | { acao: "apagar"; tipo: string; id: string } | { acao: "ordenar"; tipo: string; ids: string[] };

/** Pede ao servidor local para gravar no projeto. Nunca lança erro: devolve o texto dele em `erro`. */
export async function send(order: Order): Promise<{ item?: Item; erro?: string }> {
  try {
    const r = await fetch("/admin/api", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) });
    return await r.json();
  } catch {
    return { erro: "O servidor do site não respondeu. Veja se ele está ligado e tente de novo." };
  }
}

const toUrl = (c: HTMLCanvasElement, q: number) => c.toDataURL("image/webp", q);
function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(w); c.height = Math.round(h);
  return [c, c.getContext("2d", { willReadFrequently: true })!] as const;
}
/** Reduz a foto antes de enviar. O banner ocupa a tela toda, então fica maior. */
export async function shrink(file: Blob, max: number) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const [c, g] = canvas(bmp.width * k, bmp.height * k);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  return toUrl(c, 0.82);
}
/** Logo de parceiro: corta a sobra em volta e centraliza em um quadro branco 3:2, para todos ficarem do mesmo tamanho no carrossel. */
export async function frameLogo(file: Blob) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const [a, g] = canvas(bmp.width * k, bmp.height * k);
  g.fillStyle = "#fff"; g.fillRect(0, 0, a.width, a.height);
  g.drawImage(bmp, 0, 0, a.width, a.height);
  const px = g.getImageData(0, 0, a.width, a.height).data;
  let x0 = a.width, y0 = a.height, x1 = -1, y1 = -1;
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) {
    const i = (y * a.width + x) * 4;
    if (px[i] < 245 || px[i + 1] < 245 || px[i + 2] < 245) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  if (x1 < 0) throw new Error("logo branco"); // em fundo branco não apareceria
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const s = Math.min(480 / w, 280 / h);
  const [c, o] = canvas(600, 400);
  o.fillStyle = "#fff"; o.fillRect(0, 0, 600, 400);
  o.imageSmoothingQuality = "high";
  o.drawImage(a, x0, y0, w, h, (600 - w * s) / 2, (400 - h * s) / 2, w * s, h * s);
  return toUrl(c, 0.92);
}
