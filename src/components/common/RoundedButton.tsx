"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import gsap from "gsap";
import Magnetic from "./Magnetic";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { cx } from "@/lib/cx";
import styles from "./RoundedButton.module.scss";

type RoundedButtonProps = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  /** solid: café · outline: borde café · cream: crema (para fondos oscuros) · blush: rosa */
  variant?: "solid" | "outline" | "cream" | "blush";
  size?: "md" | "lg";
  className?: string;
  ariaLabel?: string;
};

/**
 * Botón píldora con relleno circular que sube al pasar el cursor
 * y efecto magnético. Los enlaces internos (#seccion) usan el scroll suave.
 */
export default function RoundedButton({
  children,
  href,
  onClick,
  variant = "solid",
  size = "md",
  className,
  ariaLabel,
}: RoundedButtonProps) {
  const circle = useRef<HTMLSpanElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const timeoutId = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { scrollTo } = useScrollApi();

  useEffect(() => {
    const tl = gsap.timeline({ paused: true });
    tl.to(circle.current, { top: "-25%", width: "150%", duration: 0.4, ease: "power3.in" }, "enter").to(
      circle.current,
      { top: "-150%", width: "125%", duration: 0.25 },
      "exit",
    );
    timeline.current = tl;
    return () => {
      tl.kill();
      if (timeoutId.current) clearTimeout(timeoutId.current);
    };
  }, []);

  const handleEnter = () => {
    if (timeoutId.current) clearTimeout(timeoutId.current);
    timeline.current?.tweenFromTo("enter", "exit");
  };

  const handleLeave = () => {
    timeoutId.current = setTimeout(() => {
      timeline.current?.play();
    }, 300);
  };

  const handleClick = (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (href?.startsWith("#")) {
      e.preventDefault();
      scrollTo(href);
    }
    onClick?.();
  };

  const classes = cx(styles.button, styles[variant], styles[size], className);
  const content = (
    <>
      <span className={styles.label}>{children}</span>
      <span ref={circle} className={styles.circle} aria-hidden="true" />
    </>
  );
  const external = href?.startsWith("http");

  return (
    <Magnetic>
      {href ? (
        <a
          href={href}
          className={classes}
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
          onClick={handleClick}
          aria-label={ariaLabel}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {content}
        </a>
      ) : (
        <button
          type="button"
          className={classes}
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
          onClick={handleClick}
          aria-label={ariaLabel}
        >
          {content}
        </button>
      )}
    </Magnetic>
  );
}
