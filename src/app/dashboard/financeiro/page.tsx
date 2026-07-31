"use client";

import { useState, type FormEvent } from "react";
import { ArrowDownCircle, Pencil, Percent, TrendingUp, Trash2, Wallet } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, SelectField } from "@/components/ui/field";
import { useDespesaStore, useProdutoStore, useVendaStore } from "@/stores";
import { centsToReaisInput, formatCentsBRL, reaisToCents } from "@/lib/money";
import { computeStats, formatPercent } from "@/lib/stats";
import type { CategoriaDespesa, Despesa } from "@/lib/types";

const CATEGORIAS: CategoriaDespesa[] = ["Fixo", "Variável"];
const EMPTY_FORM = { descricao: "", categoria: "Variável" as CategoriaDespesa, valor: "" };

export default function FinanceiroPage() {
  const produtos = useProdutoStore((s) => s.items);
  const vendas = useVendaStore((s) => s.items);
  const despesas = useDespesaStore((s) => s.items);
  const addDespesa = useDespesaStore((s) => s.add);
  const updateDespesa = useDespesaStore((s) => s.update);
  const removeDespesa = useDespesaStore((s) => s.remove);

  const stats = computeStats(produtos, vendas, despesas);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  }

  function openEdit(despesa: Despesa) {
    setEditingId(despesa.id);
    setForm({
      descricao: despesa.descricao,
      categoria: despesa.categoria,
      valor: centsToReaisInput(despesa.valorCents),
    });
    setOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const patch = {
      descricao: form.descricao,
      categoria: form.categoria,
      valorCents: reaisToCents(form.valor),
    };

    if (editingId) {
      updateDespesa(editingId, patch);
    } else {
      addDespesa({ id: crypto.randomUUID(), ...patch });
    }

    setForm(EMPTY_FORM);
    setEditingId(null);
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={TrendingUp}
          label="Lucro bruto (mês)"
          value={formatCentsBRL(stats.lucroBrutoMesCents)}
          hint={`Margem de ${formatPercent(stats.margemBruta)}`}
          trend="up"
        />
        <StatCard
          icon={Wallet}
          label="Lucro líquido (mês)"
          value={formatCentsBRL(stats.lucroLiquidoMesCents)}
          hint="Após custos fixos"
          trend={stats.lucroLiquidoMesCents >= 0 ? "up" : "down"}
        />
        <StatCard
          icon={Percent}
          label="Markup médio"
          value={`${stats.markupMedio.toFixed(2)}x`}
          hint="Sobre o custo"
          trend="neutral"
        />
        <StatCard
          icon={ArrowDownCircle}
          label="Despesas (mês)"
          value={formatCentsBRL(stats.despesasMesCents)}
          hint={`${despesas.length} lançamentos`}
          trend="down"
        />
      </section>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-white">Despesas do mês</h2>
          <Button size="sm" onClick={openCreate}>
            + Nova despesa
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs font-medium tracking-wide text-gray-medium uppercase">
                <th className="px-5 py-3">Descrição</th>
                <th className="px-5 py-3">Categoria</th>
                <th className="px-5 py-3">Valor</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {despesas.map((despesa) => (
                <tr key={despesa.id} className="border-t border-white/5 transition-colors hover:bg-white/5">
                  <td className="px-5 py-3 font-medium text-white">{despesa.descricao}</td>
                  <td className="px-5 py-3 text-gray-medium">{despesa.categoria}</td>
                  <td className="px-5 py-3 text-[#E8EAEF]">{formatCentsBRL(despesa.valorCents)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        aria-label="Editar despesa"
                        onClick={() => openEdit(despesa)}
                        className="text-gray-medium transition-colors hover:text-primary"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        aria-label="Remover despesa"
                        onClick={() => removeDespesa(despesa.id)}
                        className="text-gray-medium transition-colors hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {despesas.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-6 text-center text-gray-medium">
                    Nenhuma despesa lançada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? "Editar despesa" : "Nova despesa"}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field
            label="Descrição"
            required
            value={form.descricao}
            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
          />
          <SelectField
            label="Categoria"
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value as CategoriaDespesa })}
          >
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectField>
          <Field
            label="Valor (R$)"
            inputMode="decimal"
            placeholder="0,00"
            required
            value={form.valor}
            onChange={(e) => setForm({ ...form, valor: e.target.value })}
          />
          <Button type="submit" className="mt-2 w-full">
            {editingId ? "Salvar alterações" : "Salvar despesa"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
