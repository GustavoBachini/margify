"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Package, Pencil, Search, Trash2 } from "lucide-react";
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

  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ProductFormValues>(EMPTY_PRODUCT_FORM);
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

    const patch = {
      nome: form.nome,
      categoria: form.categoria || "Outros",
      subcategoria: form.subcategoria || undefined,
      marca: form.marca || undefined,
      modelo: form.modelo || undefined,
      estadoProduto: form.estadoProduto,
      observacoes: form.observacoes || undefined,
      fotoDataUrl: form.fotosDataUrl[form.fotoCapaIndex] || undefined,
      fotosDataUrl: form.fotosDataUrl,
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
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-medium">
          {produtos.length} produtos cadastrados · {comEstoqueBaixo} com estoque baixo
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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

      {produtosFiltrados.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {produtosFiltrados.map((produto) => {
            const estoqueBaixo = produto.estoque <= produto.minimo;

            return (
              <Card key={produto.id} className="group flex min-h-[300px] flex-col overflow-hidden p-4 hover:border-white/20">
                <div className="relative mb-4 flex h-32 items-center justify-center overflow-hidden rounded-lg bg-white/5">
                  {produto.fotoDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={produto.fotoDataUrl} alt={produto.nome} className="h-full w-full object-cover" />
                  ) : (
                    <Package className="h-10 w-10 text-gray-medium" strokeWidth={1.5} />
                  )}

                  <div className="absolute top-2 right-2">
                    <Badge tone={estoqueBaixo ? "error" : "success"}>{produto.estoque} un.</Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-white">{produto.nome}</h2>
                      {(produto.marca || produto.modelo) && (
                        <p className="mt-0.5 truncate text-xs text-gray-medium">
                          {[produto.marca, produto.modelo].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                    {produto.estadoProduto && <Badge tone={ESTADO_TONE[produto.estadoProduto]}>{produto.estadoProduto}</Badge>}
                  </div>

                  <p className="text-xs text-gray-medium">
                    {produto.categoria}
                    {produto.subcategoria ? ` · ${produto.subcategoria}` : ""}
                  </p>

                  <div className="mt-auto grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-sm">
                    <div>
                      <p className="text-xs text-gray-dark">Custo</p>
                      <p className="mt-1 font-medium text-white">{formatCentsBRL(produto.custoCents)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-dark">Preço de venda</p>
                      <p className="mt-1 font-medium text-primary">{formatCentsBRL(produto.precoVendaCents)}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-white/10 pt-3">
                  <button
                    aria-label={`Editar ${produto.nome}`}
                    onClick={() => openEdit(produto)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-medium transition-colors hover:bg-[rgba(91,110,255,0.1)] hover:text-primary"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    aria-label={`Remover ${produto.nome}`}
                    onClick={() => remove(produto.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-medium transition-colors hover:bg-[rgba(239,68,68,0.1)] hover:text-error"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="px-5 py-10 text-center text-sm text-gray-medium">
          {produtos.length === 0 ? "Nenhum produto cadastrado ainda." : "Nenhum produto encontrado para essa busca."}
        </Card>
      )}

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
