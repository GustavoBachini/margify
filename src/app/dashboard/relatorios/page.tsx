"use client";

import { useMemo } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { useDespesaStore, useProdutoStore, useVendaStore } from "@/stores";
import { formatCentsBRL } from "@/lib/money";
import { computeStats } from "@/lib/stats";
import type { FormaPagamento } from "@/lib/types";

function useRelatorios() {
  const produtos = useProdutoStore((s) => s.items);
  const vendas = useVendaStore((s) => s.items);
  const despesas = useDespesaStore((s) => s.items);

  return useMemo(() => {
    const stats = computeStats(produtos, vendas, despesas);

    const porProduto = new Map<string, { quantidade: number; totalCents: number }>();
    for (const v of vendas) {
      const atual = porProduto.get(v.produtoNome) ?? { quantidade: 0, totalCents: 0 };
      atual.quantidade += v.quantidade;
      atual.totalCents += v.valorCents;
      porProduto.set(v.produtoNome, atual);
    }
    const topProdutos = [...porProduto.entries()]
      .sort((a, b) => b[1].totalCents - a[1].totalCents)
      .slice(0, 5);

    const porPagamento = new Map<FormaPagamento, number>();
    for (const v of vendas) {
      porPagamento.set(v.pagamento, (porPagamento.get(v.pagamento) ?? 0) + v.valorCents);
    }
    const totalVendasCents = vendas.reduce((sum, v) => sum + v.valorCents, 0);

    return { stats, topProdutos, porPagamento, totalVendasCents };
  }, [produtos, vendas, despesas]);
}

export default function RelatoriosPage() {
  const { topProdutos, porPagamento, totalVendasCents } = useRelatorios();
  const maiorTotal = topProdutos[0]?.[1].totalCents ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-white">Top produtos por faturamento</h2>
          <span className="text-xs text-gray-medium">Todo o período</span>
        </CardHeader>
        <div className="flex flex-col gap-4 p-5">
          {topProdutos.map(([nome, dado]) => (
            <div key={nome} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-white">{nome}</span>
                <span className="text-gray-medium">
                  {formatCentsBRL(dado.totalCents)} · {dado.quantidade} un.
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,#D97757_0%,#E8AE9A_100%)]"
                  style={{ width: `${maiorTotal > 0 ? (dado.totalCents / maiorTotal) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
          {topProdutos.length === 0 && (
            <p className="py-4 text-center text-sm text-gray-medium">
              Nenhuma venda registrada ainda.
            </p>
          )}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-white">Vendas por forma de pagamento</h2>
        </CardHeader>
        <div className="flex flex-col gap-4 p-5">
          {[...porPagamento.entries()].map(([forma, totalCents]) => (
            <div key={forma} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-white">{forma}</span>
                <span className="text-gray-medium">
                  {formatCentsBRL(totalCents)} ·{" "}
                  {totalVendasCents > 0 ? ((totalCents / totalVendasCents) * 100).toFixed(0) : 0}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,#D97757_0%,#E8AE9A_100%)]"
                  style={{ width: `${totalVendasCents > 0 ? (totalCents / totalVendasCents) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
          {porPagamento.size === 0 && (
            <p className="py-4 text-center text-sm text-gray-medium">
              Nenhuma venda registrada ainda.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
