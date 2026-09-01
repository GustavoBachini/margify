"use client";

import { useEffect, useRef, useState } from "react";
import { ALL_STORES } from "@/stores";
import { useAnuncioStore, useClienteStore, useDespesaStore, useProdutoStore, useVendaStore } from "@/stores";
import { pullCloudCollections, pushCloudCollections } from "@/lib/supabase/cloud-sync";

/**
 * Dispara `persist.rehydrate()` de todas as stores uma única vez após o mount
 * no client (elas nascem com `skipHydration: true`). Enquanto a
 * reidratação não termina, renderiza `null` para não piscar o estado
 * seed antes do estado real do usuário chegar.
 */
export function AppDataBoot({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe: Array<() => void> = [];

    async function boot() {
      await Promise.all(ALL_STORES.map((store) => store.persist.rehydrate()));

      try {
        const remote = await pullCloudCollections();
        if (remote?.hasData) {
          useProdutoStore.getState().setItems(remote.data.produtos);
          useVendaStore.getState().setItems(remote.data.vendas);
          useClienteStore.getState().setItems(remote.data.clientes);
          useDespesaStore.getState().setItems(remote.data.despesas);
          useAnuncioStore.getState().setItems(remote.data.anuncios);
        } else if (remote) {
          await pushCloudCollections({
            produtos: useProdutoStore.getState().items,
            vendas: useVendaStore.getState().items,
            clientes: useClienteStore.getState().items,
            despesas: useDespesaStore.getState().items,
            anuncios: useAnuncioStore.getState().items,
          });
        }
      } catch (error) {
        console.error("Não foi possível sincronizar os dados com o Supabase.", error);
      }

      const scheduleCloudSave = () => {
        if (saveTimer.current) clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
          void pushCloudCollections({
            produtos: useProdutoStore.getState().items,
            vendas: useVendaStore.getState().items,
            clientes: useClienteStore.getState().items,
            despesas: useDespesaStore.getState().items,
            anuncios: useAnuncioStore.getState().items,
          }).catch((error) => console.error("Não foi possível salvar os dados no Supabase.", error));
        }, 700);
      };

      unsubscribe.push(
        useProdutoStore.subscribe(scheduleCloudSave),
        useVendaStore.subscribe(scheduleCloudSave),
        useClienteStore.subscribe(scheduleCloudSave),
        useDespesaStore.subscribe(scheduleCloudSave),
        useAnuncioStore.subscribe(scheduleCloudSave)
      );

      if (active) setHydrated(true);
    }

    void boot();

    return () => {
      active = false;
      unsubscribe.forEach((stop) => stop());
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  if (!hydrated) return null;

  return <>{children}</>;
}
