"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Pencil, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Field, SelectField } from "@/components/ui/field";
import { useClienteStore, useProdutoStore, useVendaStore } from "@/stores";
import { formatCentsBRL } from "@/lib/money";
import type { FormaPagamento, Venda } from "@/lib/types";

const PAGAMENTOS: FormaPagamento[] = ["Pix", "Cartão", "Dinheiro"];
const EMPTY_FORM = { produtoId: "", clienteNome: "", quantidade: "1", pagamento: "Pix" as FormaPagamento };

export default function VendasPage() {
  const produtos = useProdutoStore((s) => s.items);
  const clientes = useClienteStore((s) => s.items);
  const vendas = useVendaStore((s) => s.items);
  const addVenda = useVendaStore((s) => s.add);
  const updateVenda = useVendaStore((s) => s.update);
  const removeVenda = useVendaStore((s) => s.remove);
  const updateProduto = useProdutoStore((s) => s.update);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [query, setQuery] = useState("");

  const vendasFiltradas = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? vendas.filter(
          (v) => v.produtoNome.toLowerCase().includes(q) || v.clienteNome.toLowerCase().includes(q)
        )
      : vendas;
    return [...base].sort((a, b) => (a.dataISO < b.dataISO ? 1 : -1));
  }, [vendas, query]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  }

  function openEdit(venda: Venda) {
    setEditingId(venda.id);
    setForm({
      produtoId: venda.produtoId,
      clienteNome: venda.clienteNome === "Cliente avulso" ? "" : venda.clienteNome,
      quantidade: String(venda.quantidade),
      pagamento: venda.pagamento,
    });
    setOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const produto = produtos.find((p) => p.id === form.produtoId);
    if (!produto) return;

    const qtd = Math.max(1, Number(form.quantidade) || 1);
    const clienteNome = form.clienteNome || "Cliente avulso";

    if (editingId) {
      const oldVenda = vendas.find((v) => v.id === editingId);
      if (oldVenda) {
        const oldProduto = useProdutoStore.getState().items.find((p) => p.id === oldVenda.produtoId);
        if (oldProduto) {
          updateProduto(oldProduto.id, { estoque: oldProduto.estoque + oldVenda.quantidade });
        }
      }
      const freshProduto = useProdutoStore.getState().items.find((p) => p.id === produto.id);
      if (freshProduto) {
        updateProduto(produto.id, { estoque: Math.max(0, freshProduto.estoque - qtd) });
      }
      updateVenda(editingId, {
        produtoId: produto.id,
        produtoNome: produto.nome,
        clienteNome,
        quantidade: qtd,
        valorCents: produto.precoVendaCents * qtd,
        custoCents: produto.custoCents,
        pagamento: form.pagamento,
      });
    } else {
      addVenda({
        id: crypto.randomUUID(),
        produtoId: produto.id,
        produtoNome: produto.nome,
        clienteNome,
        quantidade: qtd,
        valorCents: produto.precoVendaCents * qtd,
        custoCents: produto.custoCents,
        pagamento: form.pagamento,
        dataISO: new Date().toISOString().slice(0, 10),
      });
      updateProduto(produto.id, { estoque: Math.max(0, produto.estoque - qtd) });
    }

    setForm(EMPTY_FORM);
    setEditingId(null);
    setOpen(false);
  }

  function handleRemove(venda: Venda) {
    const produto = produtos.find((p) => p.id === venda.produtoId);
    if (produto) {
      updateProduto(produto.id, { estoque: produto.estoque + venda.quantidade });
    }
    removeVenda(venda.id);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-medium">{vendas.length} vendas registradas</p>
        <div className="flex items-center gap-3">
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
          <Button onClick={openCreate} disabled={produtos.length === 0}>
            + Nova venda
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs font-medium tracking-wide text-gray-medium uppercase">
                <th className="px-5 py-3">Produto</th>
                <th className="px-5 py-3">Cliente</th>
                <th className="px-5 py-3">Qtd.</th>
                <th className="px-5 py-3">Valor</th>
                <th className="px-5 py-3">Pagamento</th>
                <th className="px-5 py-3">Data</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {vendasFiltradas.map((venda) => (
                <tr key={venda.id} className="border-t border-white/5 transition-colors hover:bg-white/5">
                  <td className="px-5 py-3 font-medium text-white">{venda.produtoNome}</td>
                  <td className="px-5 py-3 text-gray-medium">{venda.clienteNome}</td>
                  <td className="px-5 py-3 text-gray-medium">{venda.quantidade}</td>
                  <td className="px-5 py-3 text-[#E8EAEF]">{formatCentsBRL(venda.valorCents)}</td>
                  <td className="px-5 py-3 text-gray-medium">{venda.pagamento}</td>
                  <td className="px-5 py-3 text-gray-medium">
                    {new Date(`${venda.dataISO}T00:00:00`).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        aria-label="Editar venda"
                        onClick={() => openEdit(venda)}
                        className="text-gray-medium transition-colors hover:text-primary"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        aria-label="Remover venda"
                        onClick={() => handleRemove(venda)}
                        className="text-gray-medium transition-colors hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {vendasFiltradas.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-6 text-center text-gray-medium">
                    {vendas.length === 0
                      ? "Nenhuma venda registrada ainda."
                      : "Nenhuma venda encontrada para essa busca."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? "Editar venda" : "Nova venda"}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <SelectField
            label="Produto"
            required
            value={form.produtoId}
            onChange={(e) => setForm({ ...form, produtoId: e.target.value })}
          >
            <option value="" disabled>
              Selecione um produto
            </option>
            {produtos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} ({p.estoque} un. · {formatCentsBRL(p.precoVendaCents)})
              </option>
            ))}
          </SelectField>

          <SelectField
            label="Cliente"
            value={form.clienteNome}
            onChange={(e) => setForm({ ...form, clienteNome: e.target.value })}
          >
            <option value="">Cliente avulso</option>
            {clientes
              .filter((c) => c.tipo === "Cliente")
              .map((c) => (
                <option key={c.id} value={c.nome}>
                  {c.nome}
                </option>
              ))}
          </SelectField>

          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Quantidade"
              type="number"
              min={1}
              value={form.quantidade}
              onChange={(e) => setForm({ ...form, quantidade: e.target.value })}
            />
            <SelectField
              label="Pagamento"
              value={form.pagamento}
              onChange={(e) => setForm({ ...form, pagamento: e.target.value as FormaPagamento })}
            >
              {PAGAMENTOS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </SelectField>
          </div>

          <Button type="submit" className="mt-2 w-full" disabled={!form.produtoId}>
            {editingId ? "Salvar alterações" : "Registrar venda"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
