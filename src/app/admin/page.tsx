import { Overview } from "@/components/admin/overview";
import { kinds } from "@/lib/admin/kinds";
import { readKind } from "@/server/content-files";

export default async function Page() {
  const lists = await Promise.all(Object.keys(kinds).map(async (k) => [k, (await readKind(k)).map(({ id, status }) => ({ id, status }))] as const));
  return <Overview seeds={Object.fromEntries(lists)} />;
}
