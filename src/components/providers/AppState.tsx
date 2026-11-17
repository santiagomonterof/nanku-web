"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";

type AppState = {
  /** `true` cuando el preloader empieza a salir: dispara la entrada del hero. */
  ready: boolean;
  setReady: (ready: boolean) => void;
};

const AppStateContext = createContext<AppState>({ ready: true, setReady: () => {} });

export const useAppState = () => use(AppStateContext);

export default function AppStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const value = useMemo(() => ({ ready, setReady }), [ready]);
  return (
    // reducedMotion="user": si el sistema pide menos movimiento, Motion omite
    // desplazamientos y escalados y deja solo los fundidos.
    <MotionConfig reducedMotion="user">
      <AppStateContext value={value}>{children}</AppStateContext>
    </MotionConfig>
  );
}
