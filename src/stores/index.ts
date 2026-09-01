import { createCollectionStore } from "@/lib/storage/create-collection-store";
import { SEED_CLIENTES, SEED_DESPESAS, SEED_PRODUTOS, SEED_VENDAS } from "@/lib/seed-data";
import { useMetaStore } from "@/stores/meta-store";
import type { Anuncio, Cliente, Despesa, Produto, Venda } from "@/lib/types";

export const useProdutoStore = createCollectionStore<Produto>("margify:produtos", SEED_PRODUTOS);
export const useVendaStore = createCollectionStore<Venda>("margify:vendas", SEED_VENDAS);
export const useClienteStore = createCollectionStore<Cliente>("margify:clientes", SEED_CLIENTES);
export const useDespesaStore = createCollectionStore<Despesa>("margify:despesas", SEED_DESPESAS);
export const useAnuncioStore = createCollectionStore<Anuncio>("margify:anuncios", []);

export { useMetaStore };

export const ALL_STORES = [
  useProdutoStore,
  useVendaStore,
  useClienteStore,
  useDespesaStore,
  useAnuncioStore,
  useMetaStore,
] as const;
