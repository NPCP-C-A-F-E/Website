import { notFound } from "next/navigation";
import { ContentEditor } from "@/components/admin/content";
import { kinds } from "@/lib/admin-kinds";
import { seeds } from "@/lib/admin-seed";
import { postBody, posts, services } from "@/lib/site";

export default async function Page({ params }: { params: Promise<{ tipo: string; id: string }> }) {
  const { tipo, id } = await params;
  if (!Object.hasOwn(kinds, tipo)) notFound();
  let seed = seeds[tipo];
  let html: string | undefined;
  if (tipo === "servicos") html = services.find((s) => s.slug === id)?.html;
  if (tipo === "artigos" && posts.some((p) => p.slug === id)) { // o id só vira nome de arquivo depois de conferido na lista
    const b = postBody(id);
    html = b.html;
    seed = seed.map((i) => (i.id === id ? { ...i, metaTitle: b.metaTitle, description: b.description } : i));
  }
  return <ContentEditor kind={tipo} id={id} seed={seed} html={html} />;
}
