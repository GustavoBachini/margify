import type { Produto, Venda } from "@/lib/types";

const PARADO_THRESHOLD_DIAS = 30;
const MS_PER_DAY = 86_400_000;

export type ProdutoGiro = {
  produto: Produto;
  ultimaVendaISO: string | null;
  diasParado: number | null;
  parado: boolean;
};

export type SaudeGiroTone = "success" | "warning" | "error";

/**
 * Um produto é considerado "parado" quando tem estoque e não vende há mais
 * de `PARADO_THRESHOLD_DIAS` dias (ou nunca vendeu). É a base de toda a
 * seção "Inteligência de Estoque" do dashboard.
 */
export function computeStockIntelligence(produtos: Produto[], vendas: Venda[]) {
  const hoje = new Date();
  const ultimaVendaPorProduto = new Map<string, string>();
  for (const v of vendas) {
    const atual = ultimaVendaPorProduto.get(v.produtoId);
    if (!atual || v.dataISO > atual) ultimaVendaPorProduto.set(v.produtoId, v.dataISO);
  }

  const statuses: ProdutoGiro[] = produtos.map((produto) => {
    const ultimaVendaISO = ultimaVendaPorProduto.get(produto.id) ?? null;
    const diasParado = ultimaVendaISO
      ? Math.floor((hoje.getTime() - new Date(`${ultimaVendaISO}T00:00:00`).getTime()) / MS_PER_DAY)
      : null;
    const parado = produto.estoque > 0 && (diasParado === null || diasParado > PARADO_THRESHOLD_DIAS);
    return { produto, ultimaVendaISO, diasParado, parado };
  });

  const patrimonioImobilizadoCents = produtos.reduce((sum, p) => sum + p.custoCents * p.estoque, 0);

  const parados = statuses.filter((s) => s.parado);
  const capitalParadoCents = parados.reduce((sum, s) => sum + s.produto.custoCents * s.produto.estoque, 0);
  const lucroPotencialParadoCents = parados.reduce(
    (sum, s) => sum + (s.produto.precoVendaCents - s.produto.custoCents) * s.produto.estoque,
    0
  );

  const comHistorico = statuses.filter((s) => s.diasParado !== null);
  const tempoMedioGiroDias =
    comHistorico.length > 0
      ? Math.round(comHistorico.reduce((sum, s) => sum + (s.diasParado ?? 0), 0) / comHistorico.length)
      : 0;

  const saudeGiroPercent =
    patrimonioImobilizadoCents > 0
      ? Math.round(((patrimonioImobilizadoCents - capitalParadoCents) / patrimonioImobilizadoCents) * 100)
      : 100;

  return {
    statuses,
    parados,
    patrimonioImobilizadoCents,
    capitalParadoCents,
    lucroPotencialParadoCents,
    tempoMedioGiroDias,
    saudeGiroPercent,
  };
}

export function saudeGiroLabel(percent: number): { label: string; tone: SaudeGiroTone } {
  if (percent >= 90) return { label: "Excelente", tone: "success" };
  if (percent >= 70) return { label: "Bom", tone: "success" };
  if (percent >= 40) return { label: "Atenção", tone: "warning" };
  return { label: "Crítico", tone: "error" };
}
