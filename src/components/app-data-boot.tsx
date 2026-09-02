"use client";

import { useEffect, useRef, useState } from "react";
import { ALL_STORES } from "@/stores";
import { useAnuncioStore, useClienteStore, useDespesaStore, useProdutoStore, useVendaStore } from "@/stores";
import { COLLECTION_NAMES, pullCloudCollections, pushCloudCollections } from "@/lib/supabase/cloud-sync";

/**
 * Dispara `persist.rehydrate()` de todas as stores uma única vez após o mount
 * no client (elas nascem com `skipHydration: true`). Enquanto a
 * reidratação não termina, renderiza `null` para não piscar o estado
 * seed antes do estado real do usuário chegar.
 */
export function AppDataBoot({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe: Array<() => void> = [];

    async function boot() {
      await Promise.all(ALL_STORES.map((store) => store.persist.rehydrate()));

      // Mostra os dados locais assim que estiverem disponíveis. A cópia em
      // nuvem é carregada depois, sem manter o dashboard em branco.
      if (active) {
        setHydrated(true);
        setSyncing(true);
      }

      try {
        const remote = await pullCloudCollections();
        if (remote?.hasData) {
          // Projetos criados antes de uma coleção existir (como anúncios)
          // não devem apagar o conteúdo já salvo no navegador.
          if (remote.loadedCollections.has("produtos")) useProdutoStore.getState().setItems(remote.data.produtos);
          if (remote.loadedCollections.has("vendas")) useVendaStore.getState().setItems(remote.data.vendas);
          if (remote.loadedCollections.has("clientes")) useClienteStore.getState().setItems(remote.data.clientes);
          if (remote.loadedCollections.has("despesas")) useDespesaStore.getState().setItems(remote.data.despesas);
          if (remote.loadedCollections.has("anuncios")) useAnuncioStore.getState().setItems(remote.data.anuncios);

          if (remote.loadedCollections.size < COLLECTION_NAMES.length) {
            await pushCloudCollections({
              produtos: useProdutoStore.getState().items,
              vendas: useVendaStore.getState().items,
              clientes: useClienteStore.getState().items,
              despesas: useDespesaStore.getState().items,
              anuncios: useAnuncioStore.getState().items,
            });
          }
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
      } finally {
        if (active) setSyncing(false);
      }

      if (!active) return;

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

    }

    void boot();

    return () => {
      active = false;
      unsubscribe.forEach((stop) => stop());
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  if (!hydrated) return null;

  return (
    <>
      {children}
      {syncing && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 rounded-lg border border-white/10 bg-[#211f1c]/95 px-3 py-2 text-xs font-medium text-gray-medium shadow-lg backdrop-blur"
        >
          Sincronizando dados...
        </div>
      )}
    </>
  );
}
