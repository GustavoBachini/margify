"use client";

import { useEffect, useState } from "react";
import { ALL_STORES } from "@/stores";

/**
 * Dispara `persist.rehydrate()` de todas as stores uma única vez após o mount
 * no client (elas nascem com `skipHydration: true`). Enquanto a
 * reidratação não termina, renderiza `null` para não piscar o estado
 * seed antes do estado real do usuário chegar.
 */
export function AppDataBoot({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    Promise.all(ALL_STORES.map((store) => store.persist.rehydrate())).then(() =>
      setHydrated(true)
    );
  }, []);

  if (!hydrated) return null;

  return <>{children}</>;
}
