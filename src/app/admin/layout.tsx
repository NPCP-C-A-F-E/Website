import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/admin/shell";

export const metadata: Metadata = { title: "Painel - CIMATEC jr", robots: { index: false, follow: false } };

/** Demonstração sem login: só abre no computador de desenvolvimento. Publicado, responde 404 até existir login de verdade. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return <Shell>{children}</Shell>;
}
