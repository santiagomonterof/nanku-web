"use client";

import { createContext, use, useCallback, useEffect, useMemo, useRef, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type ScrollApi = {
  /** Bloquea el scroll (preloader, menú abierto). Se puede anidar. */
  lock: () => void;
  unlock: () => void;
  /** Scroll animado hasta un selector, elemento o posición. */
  scrollTo: (target: string | number | HTMLElement, options?: { offset?: number; immediate?: boolean }) => void;
};

const ScrollContext = createContext<ScrollApi>({
  lock: () => {},
  unlock: () => {},
  scrollTo: () => {},
});

export const useScrollApi = () => use(ScrollContext);

/**
 * Scroll suave con Lenis, sincronizado con el ticker de GSAP para que
 * ScrollTrigger y las animaciones de Motion lean siempre la misma posición.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const lockCount = useRef(0);
  // Scroll pedido mientras estaba bloqueado (p. ej. un enlace del menú): se ejecuta al desbloquear.
  const pending = useRef<(() => void) | null>(null);

  const applyLock = useCallback(() => {
    const locked = lockCount.current > 0;
    document.documentElement.classList.toggle("scroll-locked", locked);
    const lenis = lenisRef.current;
    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
    if (!locked && pending.current) {
      const run = pending.current;
      pending.current = null;
      run();
    }
  }, []);

  const lock = useCallback(() => {
    lockCount.current += 1;
    applyLock();
  }, [applyLock]);

  const unlock = useCallback(() => {
    lockCount.current = Math.max(0, lockCount.current - 1);
    applyLock();
  }, [applyLock]);

  const scrollTo = useCallback<ScrollApi["scrollTo"]>((target, options) => {
    const run = () => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          offset: options?.offset ?? 0,
          immediate: options?.immediate,
          duration: 1.4,
          easing: (t: number) => 1 - Math.pow(1 - t, 4),
        });
        return;
      }
      // Sin Lenis (prefers-reduced-motion): salto nativo.
      if (typeof target === "number") {
        window.scrollTo({ top: target });
        return;
      }
      const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
      window.scrollTo({ top });
    };

    // Lenis descarta (y cancela) los scrolls mientras está detenido: se espera al desbloqueo.
    if (lockCount.current > 0) {
      pending.current = run;
      return;
    }
    run();
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      // En táctil dejamos el scroll nativo: es más fiable y ya es suave.
      syncTouch: false,
    });
    lenisRef.current = lenis;
    applyLock();

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [applyLock]);

  const api = useMemo(() => ({ lock, unlock, scrollTo }), [lock, unlock, scrollTo]);

  return <ScrollContext value={api}>{children}</ScrollContext>;
}
