import type { EstadoProduto } from "@/lib/types";

export const CATEGORIAS_PRODUTO = [
  "Eletrônicos",
  "Celulares",
  "Roupas",
  "Calçados",
  "Semijoias",
  "Relógios",
  "Brinquedos",
  "Móveis",
  "Outros",
] as const;

export const ESTADOS_PRODUTO: EstadoProduto[] = ["Novo", "Seminovo", "Usado"];
