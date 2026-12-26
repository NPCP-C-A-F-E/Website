import Image from "next/image";
import Link from "next/link";
import { areas, INSTAGRAM, LINKEDIN, LIVE, YOUTUBE } from "@/lib/content";
import { FooterCta } from "./footer-cta";
import { Gear } from "@/components/ui";

const col = "text-base font-black text-white";
const link = "inline-flex min-h-11 items-center text-[0.9375rem] text-mist underline-offset-4 transition-colors hover:text-white hover:underline lg:min-h-8";

export function Footer() {
  return (
    <footer className="on-navy relative overflow-hidden bg-navy text-mist">
      <div data-progress="through" className="pointer-events-none absolute -right-28 -top-24 size-72 text-navy-2 lg:size-[24rem]"><Gear className="turn size-full" /></div>
      <div className="wrap relative pb-28 pt-14 sm:pb-10 lg:pt-18">
        <FooterCta />
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.5fr_0.7fr_0.7fr]">
          <div><Image src="/img/logo-branco.png" alt="CIMATEC jr" width={222} height={81} className="h-11 w-auto" /><address className="mt-5 not-italic">Av. Orlando Gomes, 1845, Piatã<br />Salvador, BA, 41301-110</address></div>
          <div><h3 className={col}>Soluções</h3><ul className="mt-2">{areas.map((a) => <li key={a.slug}><Link className={link} href={`/${a.slug}`}>{a.name}</Link></li>)}</ul></div>
          <div><h3 className={col}>CIMATEC jr</h3><ul className="mt-2"><li><Link className={link} href="/sobre">Sobre nós</Link></li><li><Link className={link} href="/cases">Cases</Link></li><li><Link className={link} href="/blog">Blog</Link></li><li><Link className={link} href="/contato">Contato</Link></li><li><Link className={link} href={`${LIVE}politica-de-privacidade`}>Privacidade</Link></li></ul></div>
          <div><h3 className={col}>Redes</h3><ul className="mt-2"><li><Link className={link} href={INSTAGRAM}>Instagram</Link></li><li><Link className={link} href={LINKEDIN}>LinkedIn</Link></li><li><Link className={link} href={YOUTUBE}>YouTube</Link></li></ul></div>
        </div>
        <p className="mt-8 text-[0.9375rem]">© 2026 CIMATEC jr</p>
      </div>
    </footer>
  );
}
