"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const SCHEMA_VERSION = 2;

export type CollectionState<T> = {
  items: T[];
  setItems: (items: T[]) => void;
  add: (item: T) => void;
  update: (id: string, patch: Partial<T>) => void;
  remove: (id: string) => void;
};

/**
 * Fábrica de stores localStorage-backed (via zustand/persist) para as
 * quatro coleções do app (produtos, vendas, clientes, despesas). Estado
 * inicial é sempre `[]` — nunca lê `localStorage` no corpo do módulo —
 * e `skipHydration` fica a cargo de `AppDataBoot`, que chama
 * `.persist.rehydrate()` uma única vez após o mount no client, evitando
 * mismatch de hidratação entre server e client.
 */
export function createCollectionStore<T extends { id: string }>(storageKey: string, seed: T[]) {
  return create<CollectionState<T>>()(
    persist(
      (set, get) => ({
        items: [],
        setItems: (items) => set({ items }),
        add: (item) => set({ items: [item, ...get().items] }),
        update: (id, patch) =>
          set({
            items: get().items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
          }),
        remove: (id) => set({ items: get().items.filter((item) => item.id !== id) }),
      }),
      {
        name: storageKey,
        storage: createJSONStorage(() => localStorage),
        version: SCHEMA_VERSION,
        migrate: (persistedState) => {
          const candidate = persistedState as Partial<CollectionState<T>> | undefined;
          return { items: Array.isArray(candidate?.items) ? candidate.items : [] };
        },
        skipHydration: true,
        merge: (persistedState, currentState) => {
          const candidate = persistedState as Partial<CollectionState<T>> | undefined;
          const hasPersisted = Array.isArray(candidate?.items);
          return {
            ...currentState,
            items: hasPersisted ? (candidate!.items as T[]) : seed,
          };
        },
      }
    )
  );
}
