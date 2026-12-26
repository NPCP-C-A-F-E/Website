import Link from "next/link";
import type { ReactNode } from "react";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={`size-4 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 10h13M11 4.5 16.5 10 11 15.5" />
    </svg>
  );
}

const looks = {
  red: "bg-red text-white hover:bg-red-2",
  white: "bg-white text-navy hover:bg-mist",
  ghost: "text-white ring-2 ring-inset ring-white/35 hover:bg-white hover:text-navy hover:ring-white",
};
export type Look = keyof typeof looks;

/** Um só tamanho de botão no site inteiro: 44px de altura. */
export const buttonClass = (look: Look = "red") =>
  `group/b inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[0.9375rem] font-bold transition-colors duration-300 ${looks[look]}`;

export function Button({ href, look, arrow, children, className = "" }: { href: string; look?: Look; arrow?: boolean; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`${buttonClass(look)} ${className}`}>
      {children}
      {arrow && <Arrow className="transition-transform duration-300 group-hover/b:translate-x-1" />}
    </Link>
  );
}

/** Engrenagem de anel fechado: gira cortada pela borda e a parte visível nunca fica vazia. */
export function Gear({ teeth = 12, className = "" }: { teeth?: number; className?: string }) {
  const step = (Math.PI * 2) / teeth;
  const at = (r: number, a: number) => `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
  let d = `M${at(78, 0)}`;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    d += `L${at(78, a + step * 0.22)}L${at(98, a + step * 0.3)}A98 98 0 0 1 ${at(98, a + step * 0.7)}L${at(78, a + step * 0.78)}A78 78 0 0 1 ${at(78, a + step)}`;
  }
  d += "ZM156 100A56 56 0 1 0 44 100A56 56 0 1 0 156 100Z"; // furo do meio
  return <svg viewBox="0 0 200 200" aria-hidden className={className}><path d={d} fill="currentColor" fillRule="evenodd" /></svg>;
}

/** Frase que acende palavra por palavra com a rolagem. */
export function LitText({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <p data-progress="through" className={`lit ${className}`} style={{ "--n": words.length } as React.CSSProperties}>
      {words.map((w, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{w}{" "}</span>)}
    </p>
  );
}

/** Número que gira como hodômetro ao aparecer (o desenho está em .odo, no globals.css). O texto real fica para leitores de tela e buscadores. */
export function Counter({ value }: { value: string }) {
  return (
    <span data-reveal="odo" className="odo">
      <span className="sr-only">{value}</span>
      <span aria-hidden className="flex">
        {[...value].map((c, i) => /\d/.test(c)
          ? <span key={i} className="odo-digit" style={{ "--n": Number(c), "--i": i } as React.CSSProperties} />
          : <span key={i}>{c}</span>)}
      </span>
    </span>
  );
}
