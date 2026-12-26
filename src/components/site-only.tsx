"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Menu, rodapé e animações do site. O painel tem a sua própria moldura. */
export function SiteOnly({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/admin") ? null : children;
}
