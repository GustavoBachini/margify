"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type MetaState = {
  metaCents: number;
  setMetaCents: (metaCents: number) => void;
};

/** Meta de faturamento mensal definida pelo usuário — persistida como valor único. */
export const useMetaStore = create<MetaState>()(
  persist(
    (set) => ({
      metaCents: 0,
      setMetaCents: (metaCents) => set({ metaCents }),
    }),
    {
      name: "margify:meta",
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (persistedState) => {
        const candidate = persistedState as Partial<MetaState> | undefined;
        return { metaCents: typeof candidate?.metaCents === "number" ? candidate.metaCents : 0 };
      },
      skipHydration: true,
    }
  )
);
