import { supabase } from "@/lib/supabase/client";
import type { Anuncio, Cliente, Despesa, Produto, Venda } from "@/lib/types";

export type CloudCollections = {
  produtos: Produto[];
  vendas: Venda[];
  clientes: Cliente[];
  despesas: Despesa[];
  anuncios: Anuncio[];
};

export const COLLECTION_NAMES = ["produtos", "vendas", "clientes", "despesas", "anuncios"] as const;
export type CloudCollectionName = (typeof COLLECTION_NAMES)[number];

/** Retorna `null` quando o Supabase ainda não foi configurado ou autenticado. */
export async function pullCloudCollections(): Promise<{
  data: CloudCollections;
  loadedCollections: Set<CloudCollectionName>;
  hasData: boolean;
} | null> {
  if (!supabase) return null;

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return null;

  const { data: rows, error } = await supabase.from("margify_collections").select("collection, payload");
  if (error) throw error;

  const collections: CloudCollections = { produtos: [], vendas: [], clientes: [], despesas: [], anuncios: [] };
  const loadedCollections = new Set<CloudCollectionName>();
  for (const row of rows ?? []) {
    if (!Array.isArray(row.payload)) continue;
    switch (row.collection) {
      case "produtos":
        collections.produtos = row.payload as Produto[];
        loadedCollections.add(row.collection);
        break;
      case "vendas":
        collections.vendas = row.payload as Venda[];
        loadedCollections.add(row.collection);
        break;
      case "clientes":
        collections.clientes = row.payload as Cliente[];
        loadedCollections.add(row.collection);
        break;
      case "despesas":
        collections.despesas = row.payload as Despesa[];
        loadedCollections.add(row.collection);
        break;
      case "anuncios":
        collections.anuncios = row.payload as Anuncio[];
        loadedCollections.add(row.collection);
        break;
    }
  }

  return { data: collections, loadedCollections, hasData: loadedCollections.size > 0 };
}

/** Salva um snapshot completo das coleções. O estado local continua disponível se a rede falhar. */
export async function pushCloudCollections(collections: CloudCollections): Promise<void> {
  if (!supabase) return;

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(`Sessão do Supabase inválida: ${authError.message}`);
  if (!authData.user) throw new Error("Não há uma sessão autenticada no Supabase.");

  const updatedAt = new Date().toISOString();
  const rows = COLLECTION_NAMES.map((collection) => ({
    owner_id: authData.user.id,
    collection,
    payload: collections[collection],
    updated_at: updatedAt,
  }));
  const { error } = await supabase.from("margify_collections").upsert(rows, { onConflict: "owner_id,collection" });
  if (error) {
    const context = [error.message, error.details, error.hint, error.code].filter(Boolean).join(" — ");
    throw new Error(context || "O Supabase recusou a gravação dos dados.");
  }
}
