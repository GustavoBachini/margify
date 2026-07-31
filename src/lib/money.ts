const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** `8990` -> `"R$ 89,90"` */
export function formatCentsBRL(cents: number): string {
  return brlFormatter.format(cents / 100);
}

/**
 * Aceita entrada de formulário em reais (vírgula decimal, opcional separador
 * de milhar com ponto) e retorna o valor equivalente em centavos.
 */
export function reaisToCents(input: string): number {
  const normalized = input.trim().replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
}

/** `8990` -> `"89,90"` — para pré-preencher campos de formulário editáveis. */
export function centsToReaisInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}
