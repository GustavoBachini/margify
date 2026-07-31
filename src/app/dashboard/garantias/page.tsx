"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useVendaStore } from "@/stores";

const WARRANTY_DAYS = 90;

function addDays(dataISO: string, days: number): Date {
  const d = new Date(`${dataISO}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d;
}

export default function GarantiasPage() {
  const vendas = useVendaStore((s) => s.items);
  const [query, setQuery] = useState("");

  const garantias = useMemo(() => {
    const today = new Date();
    return [...vendas]
      .map((venda) => {
        const validaAte = addDays(venda.dataISO, WARRANTY_DAYS);
        return { venda, validaAte, ativa: validaAte >= today };
      })
      .sort((a, b) => (a.venda.dataISO < b.venda.dataISO ? 1 : -1));
  }, [vendas]);

  const garantiasFiltradas = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return garantias;
    return garantias.filter(
      (g) =>
        g.venda.produtoNome.toLowerCase().includes(q) ||
        g.venda.clienteNome.toLowerCase().includes(q)
    );
  }, [garantias, query]);

  const ativas = garantias.filter((g) => g.ativa).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-medium">
          {garantias.length} vendas com garantia · {ativas} em garantia ativa
        </p>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-medium" />
          <input
            type="text"
            placeholder="Buscar produto ou cliente..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-lg border border-[rgba(232,234,239,0.2)] bg-[rgba(42,45,61,0.5)] py-2 pr-4 pl-9 text-sm text-white placeholder:text-gray-dark outline-none transition-all duration-300 focus:border-primary sm:w-64"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs font-medium tracking-wide text-gray-medium uppercase">
                <th className="px-5 py-3">Produto</th>
                <th className="px-5 py-3">Cliente</th>
                <th className="px-5 py-3">Venda</th>
                <th className="px-5 py-3">Válida até</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {garantiasFiltradas.map(({ venda, validaAte, ativa }) => (
                <tr key={venda.id} className="border-t border-white/5 transition-colors hover:bg-white/5">
                  <td className="px-5 py-3 font-medium text-white">{venda.produtoNome}</td>
                  <td className="px-5 py-3 text-gray-medium">{venda.clienteNome}</td>
                  <td className="px-5 py-3 text-gray-medium">
                    {new Date(`${venda.dataISO}T00:00:00`).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-5 py-3 text-[#E8EAEF]">{validaAte.toLocaleDateString("pt-BR")}</td>
                  <td className="px-5 py-3">
                    <Badge tone={ativa ? "success" : "error"}>{ativa ? "Em garantia" : "Expirada"}</Badge>
                  </td>
                </tr>
              ))}
              {garantiasFiltradas.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-gray-medium">
                    {vendas.length === 0
                      ? "Nenhuma venda registrada ainda — garantias aparecem aqui automaticamente."
                      : "Nada encontrado para essa busca."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="text-xs text-gray-medium">
        Garantia padrão de {WARRANTY_DAYS} dias a partir da data da venda. Em breve: prazos configuráveis por
        produto e emissão de termo de garantia.
      </p>
    </div>
  );
}
