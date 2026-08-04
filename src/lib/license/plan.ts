import { licencaEstaValida, useLicenseStore } from "@/stores/license-store";

/** Limite de produtos do plano gratuito — no Pro é ilimitado. */
export const LIMITE_PRODUTOS_FREE = 5;

export type PlanoAtual = "free" | "pro";

/** Hook de leitura do plano vigente, já considerando expiração da licença mensal. */
export function usePlano(): {
  plano: PlanoAtual;
  isPro: boolean;
  limiteProdutos: number | null;
} {
  const licenca = useLicenseStore((s) => s.licenca);
  const isPro = licencaEstaValida(licenca);

  return {
    plano: isPro ? "pro" : "free",
    isPro,
    limiteProdutos: isPro ? null : LIMITE_PRODUTOS_FREE,
  };
}
