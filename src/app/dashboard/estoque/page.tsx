"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { Crown, Package, Pencil, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  EMPTY_PRODUCT_FORM,
  ProductFormPanel,
  produtoToFormValues,
  type ProductFormValues,
} from "@/components/product-form-panel";
import { useProdutoStore } from "@/stores";
import { usePlano } from "@/lib/license/plan";
import { formatCentsBRL, reaisToCents } from "@/lib/money";
import type { Produto } from "@/lib/types";

const ESTADO_TONE = {
  Novo: "success",
  Seminovo: "info",
  Usado: "warning",
} as const;

export default function EstoquePage() {
  const produtos = useProdutoStore((s) => s.items);
  const add = useProdutoStore((s) => s.add);
  const update = useProdutoStore((s) => s.update);
  const remove = useProdutoStore((s) => s.remove);

  const { isPro, limiteProdutos } = usePlano();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ProductFormValues>(EMPTY_PRODUCT_FORM);
  const [query, setQuery] = useState("");

  const comEstoqueBaixo = produtos.filter((p) => p.estoque <= p.minimo).length;
  const limiteAtingido = limiteProdutos !== null && produtos.length >= limiteProdutos;

  const produtosFiltrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return produtos;
    return produtos.filter(
      (p) => p.nome.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q)
    );
  }, [produtos, query]);

  function openCreate() {
    if (limiteAtingido) return;
    setEditingId(null);
    setForm(EMPTY_PRODUCT_FORM);
    setOpen(true);
  }

  function openEdit(produto: Produto) {
    setEditingId(produto.id);
    setForm(produtoToFormValues(produto));
    setOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // Trava também no submit: o painel pode estar aberto de antes de o limite estourar.
    if (!editingId && limiteAtingido) return;

    const patch = {
      nome: form.nome,
      categoria: form.categoria || "Outros",
      subcategoria: form.subcategoria || undefined,
      marca: form.marca || undefined,
      modelo: form.modelo || undefined,
      estadoProduto: form.estadoProduto,
      observacoes: form.observacoes || undefined,
      fotoDataUrl: form.fotoDataUrl || undefined,
      estoque: form.quantidade,
      minimo: Number(form.minimo) || 0,
      custoCents: reaisToCents(form.custo),
      precoVendaCents: reaisToCents(form.precoVenda),
    };

    if (editingId) {
      update(editingId, patch);
    } else {
      add({ id: crypto.randomUUID(), ...patch });
    }

    setForm(EMPTY_PRODUCT_FORM);
    setEditingId(null);
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-6">
      {limiteAtingido && (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-[rgba(245,158,11,0.3)] bg-[rgba(245,158,11,0.08)] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgba(245,158,11,0.15)] text-warning">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Limite de {limiteProdutos} produtos atingido
              </p>
              <p className="text-xs text-gray-medium">
                Assine o plano Pro para cadastrar produtos ilimitados.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/planos"
            className="rounded-lg bg-[linear-gradient(135deg,#5B6EFF_0%,#7B8FFF_100%)] px-4 py-2 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(91,110,255,0.3)] transition-all hover:-translate-y-0.5"
          >
            Ver planos
          </Link>
        </Card>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-medium">
          {produtos.length}
          {limiteProdutos !== null ? `/${limiteProdutos}` : ""} produtos cadastrados ·{" "}
          {comEstoqueBaixo} com estoque baixo
          {isPro && <span className="ml-2 text-primary">· Pro</span>}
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
          <Button onClick={openCreate} disabled={limiteAtingido}>
            + Novo produto
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs font-medium tracking-wide text-gray-medium uppercase">
                <th className="px-5 py-3">Produto</th>
                <th className="px-5 py-3">Categoria</th>
                <th className="px-5 py-3">Estado</th>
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
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {produto.fotoDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={produto.fotoDataUrl}
                            alt=""
                            className="h-9 w-9 shrink-0 rounded-md object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/5 text-gray-medium">
                            <Package className="h-4 w-4" />
                          </div>
                        )}
                        <div className="flex flex-col">
                          <span className="font-medium text-white">{produto.nome}</span>
                          {(produto.marca || produto.modelo) && (
                            <span className="text-xs text-gray-medium">
                              {[produto.marca, produto.modelo].filter(Boolean).join(" · ")}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-medium">
                      {produto.categoria}
                      {produto.subcategoria ? ` · ${produto.subcategoria}` : ""}
                    </td>
                    <td className="px-5 py-3">
                      {produto.estadoProduto && (
                        <Badge tone={ESTADO_TONE[produto.estadoProduto]}>{produto.estadoProduto}</Badge>
                      )}
                    </td>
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
                  <td colSpan={7} className="px-5 py-6 text-center text-gray-medium">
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

      <ProductFormPanel
        open={open}
        editing={Boolean(editingId)}
        values={form}
        onChange={setForm}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
