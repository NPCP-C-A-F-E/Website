import { notFound } from "next/navigation";
import { ContentList } from "@/components/admin/content";
import { kinds } from "@/lib/admin/kinds";
import { readKind } from "@/server/content-files";

export default async function Page({ params }: { params: Promise<{ tipo: string }> }) {
  const { tipo } = await params;
  if (!Object.hasOwn(kinds, tipo)) notFound();
  return <ContentList key={tipo} kind={tipo} seed={await readKind(tipo)} />;
}
