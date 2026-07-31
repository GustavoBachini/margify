"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";

function parseNumber(value: string): number {
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function PrecificacaoPage() {
  const [custoProduto, setCustoProduto] = useState("50");
  const [custoFixo, setCustoFixo] = useState("15");
  const [taxasCartao, setTaxasCartao] = useState("5");
  const [margemDesejada, setMargemDesejada] = useState("40");

  const resultado = useMemo(() => {
    const custo = parseNumber(custoProduto);
    const fixo = parseNumber(custoFixo);
    const taxa = parseNumber(taxasCartao) / 100;
    const margem = parseNumber(margemDesejada) / 100;

    const custoTotal = custo + fixo;
    // preço tal que: preço - (preço * taxa) - custoTotal = preço * margem
    const precoVenda = margem + taxa >= 1 ? 0 : custoTotal / (1 - taxa - margem);
    const lucroLiquido = precoVenda - precoVenda * taxa - custoTotal;
    const markup = custoTotal > 0 ? precoVenda / custoTotal : 0;

    return { custoTotal, precoVenda, lucroLiquido, markup };
  }, [custoProduto, custoFixo, taxasCartao, margemDesejada]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <h2 className="mb-5 text-sm font-semibold text-white">Calculadora de preço de venda</h2>

        <div className="flex flex-col gap-4">
          <Field
            label="Custo do produto (R$)"
            inputMode="decimal"
            value={custoProduto}
            onChange={(e) => setCustoProduto(e.target.value)}
          />
          <Field
            label="Custo fixo por unidade (R$)"
            inputMode="decimal"
            value={custoFixo}
            onChange={(e) => setCustoFixo(e.target.value)}
          />
          <Field
            label="Taxas de cartão/plataforma (%)"
            inputMode="decimal"
            value={taxasCartao}
            onChange={(e) => setTaxasCartao(e.target.value)}
          />
          <Field
            label="Margem de lucro desejada (%)"
            inputMode="decimal"
            value={margemDesejada}
            onChange={(e) => setMargemDesejada(e.target.value)}
          />
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-5 text-sm font-semibold text-white">Resultado</h2>

        <div className="flex flex-col gap-4">
          <ResultRow label="Custo total" value={formatCurrency(resultado.custoTotal)} />
          <ResultRow
            label="Preço de venda sugerido"
            value={formatCurrency(resultado.precoVenda)}
            highlight
          />
          <ResultRow label="Lucro líquido por unidade" value={formatCurrency(resultado.lucroLiquido)} />
          <ResultRow label="Markup" value={`${resultado.markup.toFixed(2)}x`} />
        </div>

        {resultado.precoVenda === 0 && (
          <p className="mt-4 rounded-lg border border-[rgba(239,68,68,0.3)] bg-[rgba(239,68,68,0.1)] px-3 py-2 text-xs font-medium text-error">
            A margem desejada + taxas ultrapassam 100%. Ajuste os valores.
          </p>
        )}
      </Card>
    </div>
  );
}

function ResultRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0">
      <span className="text-sm text-gray-medium">{label}</span>
      <span className={`font-semibold ${highlight ? "text-lg text-success" : "text-sm text-white"}`}>
        {value}
      </span>
    </div>
  );
}
