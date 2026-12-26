"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "./ui";

const slides = [
  { image: "/img/banner-equipe.webp", alt: "Doze membros da CIMATEC jr de camisa azul, lado a lado", title: ["Projetos de", "engenharia", "em Salvador"], text: "A empresa júnior do SENAI CIMATEC já fez mais de 150 projetos, de análise de água a sistemas web." },
  { image: "/img/banner-qualidade.webp", alt: "Cinco membros da CIMATEC jr abraçados, sorrindo", title: ["Qualidade e", "transparência"], text: "Em cada etapa do projeto, do primeiro contato à entrega." },
];

/** Banner de ponta a ponta. Troca sozinho e para com o mouse em cima, com o foco do teclado ou no botão de pausa. */
export function Banner() {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (hold || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), 6500);
    return () => clearTimeout(t);
  }, [i, hold, paused]);

  return (
    <section aria-label="Destaques" aria-roledescription="carrossel" className="relative flex flex-col bg-navy pt-18 lg:block lg:bg-[#dcdcdc]"
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHold(true); }} onPointerLeave={() => setHold(false)}
      onFocus={(e) => { if (e.target.matches(":focus-visible")) setHold(true); }} onBlur={() => setHold(false)}>
      {/* fotos: no celular, só a parte com as pessoas, abaixo do texto */}
      <div className="relative order-2 aspect-[1170/800] overflow-hidden lg:aspect-[1920/800] lg:w-full">
        {slides.map((s, k) => (
          <Image key={s.image} src={s.image} alt={k === i ? s.alt : ""} fill priority={k === 0} quality={85} sizes="(min-width: 64rem) 100vw, 165vw"
            className={`origin-bottom-right object-cover object-right-bottom transition-[opacity,scale] ease-out-soft motion-reduce:transition-none ${k === i ? "opacity-100 duration-1000" : "scale-[1.03] opacity-0 duration-700"}`} />
        ))}
      </div>
      <div className="pointer-events-none order-1 lg:absolute lg:bottom-0 lg:left-0 lg:top-18 lg:w-[39%] lg:pl-[min(max(3rem,(100%-74rem)/2),max(3rem,39%-27.25rem))] lg:pr-5">
        {/* as pessoas começam a 39% da largura da foto: o texto fica sempre antes disso */}
        <div className="wrap flex h-full flex-col justify-center py-9 lg:w-full lg:py-4">
          <div className="grid">
            {slides.map((s, k) => {
              const Title = k === 0 ? "h1" : "h2";
              const on = k === i;
              return (
                <div key={s.image} inert={!on} className={`col-start-1 row-start-1 self-center transition-[opacity,translate] duration-700 ease-out-soft ${on ? "opacity-100 delay-200" : "-translate-x-5 opacity-0 duration-300"}`}>
                  <Title className="text-[clamp(2.25rem,4.1vw,4rem)] leading-[1.03] tracking-[-0.035em] text-white lg:text-navy">
                    {s.title.map((l) => <span key={l} className="block whitespace-nowrap">{l} </span>)}
                  </Title>
                  <p className="mt-4 max-w-[27rem] leading-normal text-white lg:text-navy xl:text-lg">{s.text}</p>
                </div>
              );
            })}
          </div>
          <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 self-start">
            <Button href="#orcamento" arrow>Solicitar orçamento</Button>
            <div className="flex items-center text-white lg:text-navy">
              {slides.map((s, k) => (
                <button key={s.image} type="button" onClick={() => setI(k)} aria-label={`Ver destaque ${k + 1} de ${slides.length}`} aria-current={k === i || undefined} className="grid h-11 w-10 place-items-center">
                  <span className={`h-1 rounded-full bg-current transition-[width,opacity] duration-500 ${k === i ? "w-8" : "w-5 opacity-50"}`} />
                </button>
              ))}
              <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Retomar o banner" : "Pausar o banner"} className="grid size-11 place-items-center">
                <svg viewBox="0 0 20 20" className="size-5" fill="currentColor" aria-hidden>{paused ? <path d="M6 3.5v13l10-6.5z" /> : <path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" />}</svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
