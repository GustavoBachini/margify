import type { Despesa, Produto, Venda } from "@/lib/types";

export type StatsPeriod = "month" | "all";

function isSameMonth(dataISO: string, reference: Date): boolean {
  const d = new Date(`${dataISO}T00:00:00`);
  return d.getFullYear() === reference.getFullYear() && d.getMonth() === reference.getMonth();
}

export function computeStats(
  produtos: Produto[],
  vendas: Venda[],
  despesas: Despesa[],
  period: StatsPeriod = "month"
) {
  const now = new Date();
  const noPeriodo = period === "month" ? vendas.filter((v) => isSameMonth(v.dataISO, now)) : vendas;

  // Só vendas "Finalizada" contam como faturamento/lucro realizado — vendas
  // "Em andamento" (fiado) ainda não viraram caixa, ficam em `aReceberCents`.
  const vendasPeriodo = noPeriodo.filter((v) => v.status === "Finalizada");
  const vendasAndamento = vendas.filter((v) => v.status === "Em andamento");

  const faturamentoMesCents = vendasPeriodo.reduce((sum, v) => sum + v.valorCents, 0);
  const custoVendidoMesCents = vendasPeriodo.reduce((sum, v) => sum + v.custoCents * v.quantidade, 0);
  const lucroBrutoMesCents = faturamentoMesCents - custoVendidoMesCents;
  const despesasMesCents = despesas.reduce((sum, d) => sum + d.valorCents, 0);
  const lucroLiquidoMesCents = lucroBrutoMesCents - despesasMesCents;

  const margemBruta = faturamentoMesCents > 0 ? lucroBrutoMesCents / faturamentoMesCents : 0;
  const margemLiquida = faturamentoMesCents > 0 ? lucroLiquidoMesCents / faturamentoMesCents : 0;
  const markupMedio =
    custoVendidoMesCents > 0 ? faturamentoMesCents / custoVendidoMesCents : 0;

  const produtosEstoqueBaixo = produtos.filter((p) => p.estoque <= p.minimo).length;
  const totalUnidadesEstoque = produtos.reduce((sum, p) => sum + p.estoque, 0);

  // Lucro que seria realizado se todo o estoque atual fosse vendido ao preço de venda cadastrado.
  const lucroPrevistoCents = produtos.reduce(
    (sum, p) => sum + (p.precoVendaCents - p.custoCents) * p.estoque,
    0
  );

  // Vendas fiado em aberto — não depende do período selecionado, é uma
  // exposição corrente (quanto ainda falta receber agora).
  const aReceberCents = vendasAndamento.reduce((sum, v) => sum + v.valorCents, 0);

  return {
    faturamentoMesCents,
    lucroBrutoMesCents,
    lucroLiquidoMesCents,
    despesasMesCents,
    margemBruta,
    margemLiquida,
    markupMedio,
    vendasDoMesCount: vendasPeriodo.length,
    produtosEstoqueBaixo,
    totalUnidadesEstoque,
    lucroPrevistoCents,
    aReceberCents,
    vendasAbertasCount: vendasAndamento.length,
  };
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(0)}%`;
}

/** Totais de vendas finalizadas por dia do mês atual, em centavos — índice 0 = dia 1. */
export function buildDailySeries(vendas: Venda[]): number[] {
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const totals = new Array<number>(daysInMonth).fill(0);

  for (const v of vendas) {
    if (v.status !== "Finalizada") continue;
    const d = new Date(`${v.dataISO}T00:00:00`);
    if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()) {
      totals[d.getDate() - 1] += v.valorCents;
    }
  }

  return totals;
}
