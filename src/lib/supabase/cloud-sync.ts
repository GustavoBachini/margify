import { supabase } from "@/lib/supabase/client";
import type { Anuncio, Cliente, Despesa, Produto, Venda } from "@/lib/types";

export type CloudCollections = {
  produtos: Produto[];
  vendas: Venda[];
  clientes: Cliente[];
  despesas: Despesa[];
  anuncios: Anuncio[];
};

const COLLECTION_NAMES = ["produtos", "vendas", "clientes", "despesas", "anuncios"] as const;

/** Retorna `null` quando o Supabase ainda não foi configurado ou autenticado. */
export async function pullCloudCollections(): Promise<{ data: CloudCollections; hasData: boolean } | null> {
  if (!supabase) return null;

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return null;

  const { data: rows, error } = await supabase.from("margify_collections").select("collection, payload");
  if (error) throw error;

  const collections: CloudCollections = { produtos: [], vendas: [], clientes: [], despesas: [], anuncios: [] };
  for (const row of rows ?? []) {
    if (!Array.isArray(row.payload)) continue;
    switch (row.collection) {
      case "produtos":
        collections.produtos = row.payload as Produto[];
        break;
      case "vendas":
        collections.vendas = row.payload as Venda[];
        break;
      case "clientes":
        collections.clientes = row.payload as Cliente[];
        break;
      case "despesas":
        collections.despesas = row.payload as Despesa[];
        break;
      case "anuncios":
        collections.anuncios = row.payload as Anuncio[];
        break;
    }
  }

  return { data: collections, hasData: (rows?.length ?? 0) > 0 };
}

/** Salva um snapshot completo das coleções. O estado local continua disponível se a rede falhar. */
export async function pushCloudCollections(collections: CloudCollections): Promise<void> {
  if (!supabase) return;

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return;

  const updatedAt = new Date().toISOString();
  const rows = COLLECTION_NAMES.map((collection) => ({
    collection,
    payload: collections[collection],
    updated_at: updatedAt,
  }));
  const { error } = await supabase.from("margify_collections").upsert(rows, { onConflict: "owner_id,collection" });
  if (error) throw error;
}
