import { notFound } from "next/navigation";
import { ContentEditor } from "@/components/admin/content";
import { kinds } from "@/lib/admin/kinds";
import { readItem } from "@/server/content-files";

export default async function Page({ params }: { params: Promise<{ tipo: string; id: string }> }) {
  const { tipo, id } = await params;
  if (!Object.hasOwn(kinds, tipo)) notFound();
  const item = id === "novo" ? null : await readItem(tipo, id);
  if (!item && id !== "novo") notFound();
  return <ContentEditor key={id} kind={tipo} item={item} />;
}
