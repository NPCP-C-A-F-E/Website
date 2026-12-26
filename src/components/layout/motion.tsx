"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Liga as animações descritas em globals.css: revela [data-reveal], escreve --p em [data-progress] e --k em [data-stack], e a posição do mouse em [data-spot]. */
export function Motion() {
  const path = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll("[data-reveal]:not(.in)").forEach((el) => io.observe(el));

    const tracked = [...document.querySelectorAll<HTMLElement>("[data-progress]")];
    const stacks = [...document.querySelectorAll<HTMLElement>("[data-stack]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const rects = tracked.map((el) => el.getBoundingClientRect());
      tracked.forEach((el, i) => {
        const r = rects[i];
        if (r.bottom < -vh || r.top > 2 * vh) return;
        // "enter": do pé da tela até o topo dela. "through": até sair por cima.
        const total = el.dataset.progress === "enter" ? vh : vh + r.height;
        el.style.setProperty("--p", Math.min(1, Math.max(0, (vh - r.top) / total)).toFixed(4));
      });
      stacks.forEach((ul) => {
        const items = [...ul.children] as HTMLElement[];
        const box = items.map((el) => el.getBoundingClientRect());
        items.slice(0, -1).forEach((el, i) => el.style.setProperty("--k", Math.min(1, Math.max(0, (box[i].bottom - box[i + 1].top) / box[i].height)).toFixed(3)));
      });
    };
    const ask = () => { frame ||= requestAnimationFrame(update); };
    const spot = (e: PointerEvent) => {
      const el = e.pointerType === "mouse" && (e.target as Element).closest?.<HTMLElement>("[data-spot]");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - r.left}px`);
      el.style.setProperty("--y", `${e.clientY - r.top}px`);
    };
    update();
    document.addEventListener("pointermove", spot, { passive: true });
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", spot);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [path]);
  return null;
}
