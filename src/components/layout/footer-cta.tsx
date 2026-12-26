"use client";

import { usePathname } from "next/navigation";
import { CONTACT_WHATSAPP } from "@/lib/content";
import { Button } from "@/components/ui";

/** Chamada do rodapé. Some no Contato e na home, que já têm o formulário. */
export function FooterCta() {
  if (["/", "/contato"].includes(usePathname())) return null;
  return (
    <div className="mb-10 flex flex-col gap-6 border-b-2 border-white/15 pb-10 lg:flex-row lg:items-center lg:justify-between">
      <h2 className="text-title text-white">Tem um projeto em mente?</h2>
      <Button href="/contato" look="white" arrow className="self-start lg:self-auto">Falar com a CIMATEC jr</Button>
    </div>
  );
}

export function WhatsAppFloat() {
  if (usePathname() === "/contato") return null;
  return (
    <a href={CONTACT_WHATSAPP} aria-label="Falar no WhatsApp" className="fixed bottom-4 right-4 z-40 grid size-13 place-items-center rounded-full bg-navy text-white shadow-lg ring-2 ring-white transition-colors duration-300 hover:bg-red">
      <svg viewBox="0 0 24 24" className="size-7" aria-hidden><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.16-1.5A9.93 9.93 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.06.9.92-2.98-.2-.31a8.2 8.2 0 1 1 6.82 3.72Zm4.5-6.14c-.25-.12-1.46-.72-1.68-.8-.23-.08-.4-.12-.56.13-.17.24-.64.8-.78.96-.15.17-.29.19-.53.07a6.7 6.7 0 0 1-3.35-2.93c-.25-.43.25-.4.72-1.35.08-.16.04-.3-.02-.42-.06-.13-.56-1.35-.77-1.84-.2-.49-.4-.42-.56-.43h-.48c-.16 0-.43.06-.66.3-.22.26-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.75 2.67 4.24 3.75 1.58.68 2.2.74 2.98.62.48-.07 1.46-.6 1.67-1.18.2-.57.2-1.07.14-1.17-.06-.1-.22-.17-.47-.29Z" /></svg>
    </a>
  );
}
