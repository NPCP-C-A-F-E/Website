import { Overview } from "@/components/admin/overview";
import { seeds } from "@/lib/admin-seed";

export default function Page() { return <Overview seeds={Object.fromEntries(Object.entries(seeds).map(([k, l]) => [k, l.map(({ id, status }) => ({ id, status }))]))} />; }
