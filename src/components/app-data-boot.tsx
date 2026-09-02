"use client";

import { useEffect, useState } from "react";
import { ALL_STORES, useAnuncioStore, useClienteStore, useDespesaStore, useProdutoStore, useVendaStore } from "@/stores";
import {
  COLLECTION_NAMES,
  pullCloudCollections,
  pushCloudCollections,
  type CloudCollectionName,
} from "@/lib/supabase/cloud-sync";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Carrega a cópia local primeiro e mantém a nuvem atualizada em seguida.
 * Cada alteração começa a ser enviada imediatamente; se houver mudanças
 * enquanto um envio está em curso, a fila manda um novo snapshot ao final.
 */
export function AppDataBoot({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    let active = true;
    let applyingRemote = false;
    let loadingRemote = true;
    let saving = false;
    let saveQueued = false;
    const changedDuringLoad = new Set<CloudCollectionName>();
    const unsubscribe: Array<() => void> = [];

    function snapshot() {
      return {
        produtos: useProdutoStore.getState().items,
        vendas: useVendaStore.getState().items,
        clientes: useClienteStore.getState().items,
        despesas: useDespesaStore.getState().items,
        anuncios: useAnuncioStore.getState().items,
      };
    }

    async function flushCloudSave() {
      if (saving) return;

      saving = true;
      if (active) setSyncing(true);

      try {
        while (saveQueued) {
          saveQueued = false;
          await pushCloudCollections(snapshot());
        }
      } catch (error) {
        console.error(`Não foi possível salvar os dados no Supabase: ${errorMessage(error)}`);
      } finally {
        saving = false;
        if (active && !loadingRemote && !saveQueued) setSyncing(false);
      }
    }

    function queueCloudSave(collection?: CloudCollectionName) {
      if (applyingRemote) return;
      if (loadingRemote && collection) changedDuringLoad.add(collection);

      saveQueued = true;
      void flushCloudSave();
    }

    async function boot() {
      await Promise.all(ALL_STORES.map((store) => store.persist.rehydrate()));

      unsubscribe.push(
        useProdutoStore.subscribe(() => queueCloudSave("produtos")),
        useVendaStore.subscribe(() => queueCloudSave("vendas")),
        useClienteStore.subscribe(() => queueCloudSave("clientes")),
        useDespesaStore.subscribe(() => queueCloudSave("despesas")),
        useAnuncioStore.subscribe(() => queueCloudSave("anuncios"))
      );

      if (active) {
        setHydrated(true);
        setSyncing(true);
      }

      try {
        const remote = await pullCloudCollections();
        if (remote?.hasData) {
          applyingRemote = true;
          if (remote.loadedCollections.has("produtos") && !changedDuringLoad.has("produtos")) {
            useProdutoStore.getState().setItems(remote.data.produtos);
          }
          if (remote.loadedCollections.has("vendas") && !changedDuringLoad.has("vendas")) {
            useVendaStore.getState().setItems(remote.data.vendas);
          }
          if (remote.loadedCollections.has("clientes") && !changedDuringLoad.has("clientes")) {
            useClienteStore.getState().setItems(remote.data.clientes);
          }
          if (remote.loadedCollections.has("despesas") && !changedDuringLoad.has("despesas")) {
            useDespesaStore.getState().setItems(remote.data.despesas);
          }
          if (remote.loadedCollections.has("anuncios") && !changedDuringLoad.has("anuncios")) {
            useAnuncioStore.getState().setItems(remote.data.anuncios);
          }
          applyingRemote = false;

          if (remote.loadedCollections.size < COLLECTION_NAMES.length || changedDuringLoad.size > 0) {
            queueCloudSave();
          }
        } else if (remote) {
          queueCloudSave();
        }
      } catch (error) {
        console.error(`Não foi possível sincronizar os dados com o Supabase: ${errorMessage(error)}`);
      } finally {
        applyingRemote = false;
        loadingRemote = false;
        if (active && !saving && !saveQueued) setSyncing(false);
      }
    }

    void boot();

    return () => {
      active = false;
      unsubscribe.forEach((stop) => stop());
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
