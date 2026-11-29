"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./OpenStatus.module.scss";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

/** ¿Se están recibiendo pedidos ahora? Según la hora del negocio: "open|texto" o "closed|texto". */
function getStatus(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: site.hours.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";

  const day = WEEKDAYS.indexOf(read("weekday"));
  const now = Number(read("hour")) * 60 + Number(read("minute"));
  const open = toMinutes(site.hours.open);
  const close = toMinutes(site.hours.close);
  const days: readonly number[] = site.hours.days;

  if (days.includes(day) && now >= open && now < close) {
    return `open|Recibimos pedidos ahora · hasta las ${site.hours.close}`;
  }
  if (days.includes(day) && now < open) {
    return `closed|Recibimos pedidos hoy desde las ${site.hours.open}`;
  }
  for (let offset = 1; offset <= 7; offset++) {
    const next = (day + offset) % 7;
    if (days.includes(next)) {
      const when = offset === 1 ? "mañana" : `el ${DAY_NAMES[next]}`;
      return `closed|Recibimos pedidos ${when} desde las ${site.hours.open}`;
    }
  }
  return "closed|Pedidos en pausa por ahora";
}

function subscribe(onChange: () => void) {
  const interval = setInterval(onChange, 30_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(interval);
    document.removeEventListener("visibilitychange", onChange);
  };
}

// En el servidor no se conoce la hora del visitante: se muestra el horario fijo.
const getServerStatus = () => "";

/** Indicador "Recibimos pedidos ahora / desde…" que se actualiza solo. */
export default function OpenStatus({ className }: { className?: string }) {
  const status = useSyncExternalStore(subscribe, getStatus, getServerStatus);
  const [state, label] = status ? status.split("|") : ["", `${site.hours.label} · ${site.hours.open} a ${site.hours.close}`];

  return (
    <p className={cx(styles.status, state === "open" && styles.open, state === "closed" && styles.closed, className)}>
      <span className={styles.dot} aria-hidden="true" />
      {label}
    </p>
  );
}
