"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Bell,
  Boxes,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  EyeOff,
  Package,
  Pencil,
  QrCode,
  Settings,
  TrendingUp,
} from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { DonutAllocation } from "@/components/charts/donut-allocation";
import { MonthlyPerformanceChart } from "@/components/charts/monthly-performance-chart";
import { useDespesaStore, useMetaStore, useProdutoStore, useVendaStore } from "@/stores";
import { centsToReaisInput, formatCentsBRL, reaisToCents } from "@/lib/money";
import { buildDailySeries, computeStats, formatPercent, type StatsPeriod } from "@/lib/stats";
import { computeStockIntelligence, saudeGiroLabel } from "@/lib/stock-intelligence";

export default function DashboardPage() {
  const produtos = useProdutoStore((s) => s.items);
  const vendas = useVendaStore((s) => s.items);
  const despesas = useDespesaStore((s) => s.items);
  const metaCents = useMetaStore((s) => s.metaCents);
  const setMetaCents = useMetaStore((s) => s.setMetaCents);

  const [period, setPeriod] = useState<StatsPeriod>("month");
  const [hideValues, setHideValues] = useState(false);
  const [metaModalOpen, setMetaModalOpen] = useState(false);
  const [metaInput, setMetaInput] = useState("");

  const stats = computeStats(produtos, vendas, despesas, period);
  const statsMonth = computeStats(produtos, vendas, despesas, "month");
  const isAllPeriod = period === "all";
  const dailySeries = useMemo(() => buildDailySeries(vendas), [vendas]);
  const stockIntel = useMemo(() => computeStockIntelligence(produtos, vendas), [produtos, vendas]);
  const saude = saudeGiroLabel(stockIntel.saudeGiroPercent);

  const vendasRecentes = useMemo(
    () => [...vendas].sort((a, b) => (a.dataISO < b.dataISO ? 1 : -1)).slice(0, 5),
    [vendas]
  );

  const metaProgress =
    metaCents > 0 ? Math.min(100, Math.round((statsMonth.faturamentoMesCents / metaCents) * 100)) : 0;

  function mask(value: string) {
    return hideValues ? "••••••" : value;
  }

  function openMetaModal() {
    setMetaInput(centsToReaisInput(metaCents));
    setMetaModalOpen(true);
  }

  function handleSaveMeta(e: FormEvent) {
    e.preventDefault();
    setMetaCents(reaisToCents(metaInput));
    setMetaModalOpen(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Período dos indicadores"
          className="inline-flex rounded-lg border border-white/10 bg-white/5 p-1 text-xs font-medium"
        >
          <button
            type="button"
            aria-pressed={!isAllPeriod}
            onClick={() => setPeriod("month")}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              !isAllPeriod ? "bg-primary text-[#1a1715]" : "text-gray-medium hover:text-white"
            }`}
          >
            Este mês
          </button>
          <button
            type="button"
            aria-pressed={isAllPeriod}
            onClick={() => setPeriod("all")}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              isAllPeriod ? "bg-primary text-[#1a1715]" : "text-gray-medium hover:text-white"
            }`}
          >
            Todo o período
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/estoque"
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-[#1a1715] shadow-[0_4px_14px_rgba(217,119,87,0.2)] transition-all hover:bg-primary-hover"
          >
            + Novo Produto
          </Link>
          <button
            aria-label={hideValues ? "Mostrar valores" : "Ocultar valores"}
            onClick={() => setHideValues((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-medium transition-colors hover:bg-white/10 hover:text-white"
          >
            {hideValues ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button
            aria-label="Cobrar via Pix"
            title="Em breve"
            className="flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-dark"
          >
            <QrCode className="h-4 w-4" />
          </button>
          <button
            aria-label="Notificações"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-medium transition-colors hover:bg-white/10 hover:text-white"
          >
            <Bell className="h-4 w-4" />
          </button>
          <button
            aria-label="Configurações"
            title="Em breve"
            className="flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-dark"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          icon={DollarSign}
          label={isAllPeriod ? "Total Vendido (todo o período)" : "Total Vendido (mês)"}
          value={mask(formatCentsBRL(stats.faturamentoMesCents))}
          hint={`${stats.vendasDoMesCount} venda(s) no período`}
        />
        <StatCard
          icon={TrendingUp}
          label={isAllPeriod ? "Lucro Bruto (todo o período)" : "Lucro Bruto Realizado (mês)"}
          value={mask(formatCentsBRL(stats.lucroBrutoMesCents))}
          hint={stats.faturamentoMesCents > 0 ? `Margem de ${formatPercent(stats.margemBruta)}` : undefined}
          trend={stats.lucroBrutoMesCents >= 0 ? "up" : "down"}
        />
        <StatCard
          icon={Package}
          label="Lucro Previsto"
          value={mask(formatCentsBRL(stats.lucroPrevistoCents))}
          hint="Lucro em estoque"
          trend="up"
        />
        <StatCard
          icon={Clock}
          label="A Receber (Prazo)"
          value={mask(formatCentsBRL(stats.aReceberCents))}
          valueClassName="text-warning"
          hint={stats.vendasAbertasCount > 0 ? `${stats.vendasAbertasCount} venda(s) em aberto` : "Nenhuma venda a prazo"}
        />
        <StatCard icon={Boxes} label="Ativos" value={`${produtos.length} Itens`} />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-white">Distribuição Ativa</h2>
          </CardHeader>
          <div className="p-5">
            <DonutAllocation
              totalLabel="Total Geral"
              segments={[
                {
                  label: isAllPeriod ? "Vendas no período" : "Vendas no mês",
                  valueCents: stats.faturamentoMesCents,
                  color: "#D97757",
                },
                { label: "Em Estoque", valueCents: stockIntel.patrimonioImobilizadoCents, color: "#E8AE9A" },
              ]}
            />
          </div>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-white">Performance Mensal</h2>
            <div className="text-right">
              <p className="text-[10px] font-semibold tracking-wide text-gray-medium uppercase">Caixa Recebido</p>
              <p className="text-sm font-bold text-success">{mask(formatCentsBRL(statsMonth.faturamentoMesCents))}</p>
            </div>
          </CardHeader>
          <div className="p-5">
            <MonthlyPerformanceChart dailyTotalsCents={dailySeries} />
          </div>
        </Card>
      </section>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-white">Meta Mensal</span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white">{metaProgress}%</span>
            <button
              aria-label="Editar meta"
              onClick={openMetaModal}
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-medium transition-colors hover:bg-white/10 hover:text-primary"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#D97757_0%,#E8AE9A_100%)] transition-all"
            style={{ width: `${metaProgress}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-gray-medium">
          <span>{mask(formatCentsBRL(statsMonth.faturamentoMesCents))}</span>
          <span>Meta: {mask(formatCentsBRL(metaCents))}</span>
        </div>
      </Card>

      <div className="flex flex-col gap-4">
        <h2 className="text-base font-bold text-white">Inteligência de Estoque</h2>

        <div
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            stockIntel.parados.length === 0
              ? "border-white/15 bg-transparent text-success"
              : "border-white/15 bg-transparent text-warning"
          }`}
        >
          {stockIntel.parados.length === 0
            ? "Parabéns! Todo seu estoque está dentro do prazo esperado."
            : `Atenção: ${stockIntel.parados.length} produto(s) parado(s) há mais de 30 dias.`}
        </div>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Saúde do Giro</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">{stockIntel.saudeGiroPercent}%</span>
              <Badge tone={saude.tone}>{saude.label}</Badge>
            </div>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
            <div
              className={`h-full rounded-full ${
                saude.tone === "success"
                  ? "bg-[linear-gradient(90deg,#10B981_0%,#34D399_100%)]"
                  : saude.tone === "warning"
                    ? "bg-[linear-gradient(90deg,#F59E0B_0%,#FBBF24_100%)]"
                    : "bg-[linear-gradient(90deg,#EF4444_0%,#F87171_100%)]"
              }`}
              style={{ width: `${stockIntel.saudeGiroPercent}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Metric label="Capital Parado" value={mask(formatCentsBRL(stockIntel.capitalParadoCents))} />
            <Metric label="Tempo Médio de Giro" value={`${stockIntel.tempoMedioGiroDias} dias`} />
            <Metric
              label="Lucro Potencial Parado"
              value={mask(formatCentsBRL(stockIntel.lucroPotencialParadoCents))}
            />
            <Metric
              label="Patrimônio Imobilizado"
              value={mask(formatCentsBRL(stockIntel.patrimonioImobilizadoCents))}
            />
          </div>
        </Card>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Produtos Parados</h3>
          {stockIntel.parados.length === 0 ? (
            <Card className="flex flex-col items-center gap-2 py-10 text-center">
              <CheckCircle2 className="h-8 w-8 text-success" />
              <p className="text-sm font-semibold text-white">Tudo em ordem! 🎉</p>
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs font-medium tracking-wide text-gray-medium uppercase">
                      <th className="px-5 py-3">Produto</th>
                      <th className="px-5 py-3">Parado há</th>
                      <th className="px-5 py-3">Capital parado</th>
                      <th className="px-5 py-3">Lucro potencial</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stockIntel.parados.map(({ produto, diasParado }) => (
                      <tr key={produto.id} className="border-t border-white/5">
                        <td className="px-5 py-3 font-medium text-white">{produto.nome}</td>
                        <td className="px-5 py-3 text-gray-medium">
                          {diasParado === null ? "Nunca vendido" : `${diasParado} dias`}
                        </td>
                        <td className="px-5 py-3 text-white">
                          {mask(formatCentsBRL(produto.custoCents * produto.estoque))}
                        </td>
                        <td className="px-5 py-3 text-white">
                          {mask(formatCentsBRL((produto.precoVendaCents - produto.custoCents) * produto.estoque))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-white">Vendas recentes</h2>
          <span className="text-xs text-gray-medium">Últimos {vendasRecentes.length} registros</span>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs font-medium tracking-wide text-gray-medium uppercase">
                <th className="px-5 py-3">Produto</th>
                <th className="px-5 py-3">Cliente</th>
                <th className="px-5 py-3">Valor</th>
                <th className="px-5 py-3">Data</th>
              </tr>
            </thead>
            <tbody>
              {vendasRecentes.map((sale) => (
                <tr key={sale.id} className="border-t border-white/5 transition-colors hover:bg-white/5">
                  <td className="px-5 py-3 font-medium text-white">{sale.produtoNome}</td>
                  <td className="px-5 py-3 text-gray-medium">{sale.clienteNome}</td>
                  <td className="px-5 py-3 text-white">{mask(formatCentsBRL(sale.valorCents))}</td>
                  <td className="px-5 py-3 text-gray-medium">
                    {new Date(`${sale.dataISO}T00:00:00`).toLocaleDateString("pt-BR")}
                  </td>
                </tr>
              ))}
              {vendasRecentes.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-6 text-center text-gray-medium">
                    Nenhuma venda registrada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={metaModalOpen} onClose={() => setMetaModalOpen(false)} title="Meta mensal">
        <form onSubmit={handleSaveMeta} className="flex flex-col gap-4">
          <Field
            label="Meta de faturamento (R$)"
            inputMode="decimal"
            placeholder="0,00"
            value={metaInput}
            onChange={(e) => setMetaInput(e.target.value)}
          />
          <Button type="submit" className="mt-2 w-full">
            Salvar meta
          </Button>
        </form>
      </Modal>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-semibold tracking-wide text-gray-medium uppercase">{label}</span>
      <span className="text-sm font-bold text-white">{value}</span>
    </div>
  );
}
