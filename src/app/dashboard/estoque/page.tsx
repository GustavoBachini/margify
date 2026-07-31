"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Pencil, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/ui/field";
import { useProdutoStore } from "@/stores";
import { centsToReaisInput, formatCentsBRL, reaisToCents } from "@/lib/money";
import type { Produto } from "@/lib/types";

const EMPTY_FORM = { nome: "", categoria: "", estoque: "", minimo: "", custo: "", precoVenda: "" };

function produtoToForm(produto: Produto) {
  return {
    nome: produto.nome,
    categoria: produto.categoria,
    estoque: String(produto.estoque),
    minimo: String(produto.minimo),
    custo: centsToReaisInput(produto.custoCents),
    precoVenda: centsToReaisInput(produto.precoVendaCents),
  };
}

export default function EstoquePage() {
  const produtos = useProdutoStore((s) => s.items);
  const add = useProdutoStore((s) => s.add);
  const update = useProdutoStore((s) => s.update);
  const remove = useProdutoStore((s) => s.remove);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [query, setQuery] = useState("");

  const comEstoqueBaixo = produtos.filter((p) => p.estoque <= p.minimo).length;

  const produtosFiltrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return produtos;
    return produtos.filter(
      (p) => p.nome.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q)
    );
  }, [produtos, query]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  }

  function openEdit(produto: Produto) {
    setEditingId(produto.id);
    setForm(produtoToForm(produto));
    setOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const patch = {
      nome: form.nome,
      categoria: form.categoria || "Geral",
      estoque: Number(form.estoque) || 0,
      minimo: Number(form.minimo) || 0,
      custoCents: reaisToCents(form.custo),
      precoVendaCents: reaisToCents(form.precoVenda),
    };

    if (editingId) {
      update(editingId, patch);
    } else {
      add({ id: crypto.randomUUID(), ...patch });
    }

    setForm(EMPTY_FORM);
    setEditingId(null);
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-medium">
          {produtos.length} produtos cadastrados · {comEstoqueBaixo} com estoque baixo
        </p>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-medium" />
            <input
              type="text"
              placeholder="Buscar produto ou categoria..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg border border-[rgba(232,234,239,0.2)] bg-[rgba(42,45,61,0.5)] py-2 pr-4 pl-9 text-sm text-white placeholder:text-gray-dark outline-none transition-all duration-300 focus:border-primary sm:w-64"
            />
          </div>
          <Button onClick={openCreate}>+ Novo produto</Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs font-medium tracking-wide text-gray-medium uppercase">
                <th className="px-5 py-3">Produto</th>
                <th className="px-5 py-3">Categoria</th>
                <th className="px-5 py-3">Estoque</th>
                <th className="px-5 py-3">Custo</th>
                <th className="px-5 py-3">Preço de venda</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {produtosFiltrados.map((produto) => {
                const estoqueBaixo = produto.estoque <= produto.minimo;
                return (
                  <tr key={produto.id} className="border-t border-white/5 transition-colors hover:bg-white/5">
                    <td className="px-5 py-3 font-medium text-white">{produto.nome}</td>
                    <td className="px-5 py-3 text-gray-medium">{produto.categoria}</td>
                    <td className="px-5 py-3">
                      <Badge tone={estoqueBaixo ? "error" : "success"}>{produto.estoque} un.</Badge>
                    </td>
                    <td className="px-5 py-3 text-[#E8EAEF]">{formatCentsBRL(produto.custoCents)}</td>
                    <td className="px-5 py-3 text-[#E8EAEF]">{formatCentsBRL(produto.precoVendaCents)}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          aria-label="Editar produto"
                          onClick={() => openEdit(produto)}
                          className="text-gray-medium transition-colors hover:text-primary"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          aria-label="Remover produto"
                          onClick={() => remove(produto.id)}
                          className="text-gray-medium transition-colors hover:text-error"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {produtosFiltrados.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-gray-medium">
                    {produtos.length === 0
                      ? "Nenhum produto cadastrado ainda."
                      : "Nenhum produto encontrado para essa busca."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? "Editar produto" : "Novo produto"}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field
            label="Nome do produto"
            required
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
          />
          <Field
            label="Categoria"
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Estoque inicial"
              type="number"
              min={0}
              value={form.estoque}
              onChange={(e) => setForm({ ...form, estoque: e.target.value })}
            />
            <Field
              label="Estoque mínimo"
              type="number"
              min={0}
              value={form.minimo}
              onChange={(e) => setForm({ ...form, minimo: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Custo (R$)"
              inputMode="decimal"
              placeholder="0,00"
              value={form.custo}
              onChange={(e) => setForm({ ...form, custo: e.target.value })}
            />
            <Field
              label="Preço de venda (R$)"
              inputMode="decimal"
              placeholder="0,00"
              value={form.precoVenda}
              onChange={(e) => setForm({ ...form, precoVenda: e.target.value })}
            />
          </div>
          <Button type="submit" className="mt-2 w-full">
            {editingId ? "Salvar alterações" : "Salvar produto"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
