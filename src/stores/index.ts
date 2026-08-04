import { createCollectionStore } from "@/lib/storage/create-collection-store";
import { SEED_CLIENTES, SEED_DESPESAS, SEED_PRODUTOS, SEED_VENDAS } from "@/lib/seed-data";
import { useMetaStore } from "@/stores/meta-store";
import { useLicenseStore } from "@/stores/license-store";
import type { Cliente, Despesa, Produto, Venda } from "@/lib/types";

export const useProdutoStore = createCollectionStore<Produto>("margify:produtos", SEED_PRODUTOS);
export const useVendaStore = createCollectionStore<Venda>("margify:vendas", SEED_VENDAS);
export const useClienteStore = createCollectionStore<Cliente>("margify:clientes", SEED_CLIENTES);
export const useDespesaStore = createCollectionStore<Despesa>("margify:despesas", SEED_DESPESAS);

export { useMetaStore, useLicenseStore };

export const ALL_STORES = [
  useProdutoStore,
  useVendaStore,
  useClienteStore,
  useDespesaStore,
  useMetaStore,
  useLicenseStore,
] as const;
