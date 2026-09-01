"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ExternalLink, Minus, Pencil, Plus, Search, ShoppingBag, Trash2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Field, SelectField } from "@/components/ui/field";
import { useClienteStore, useProdutoStore, useVendaStore } from "@/stores";
import { centsToReaisInput, formatCentsBRL, reaisToCents } from "@/lib/money";
import type { Cliente, FormaPagamento, TipoContato } from "@/lib/types";

type ContactsPageProps = {
  tipo: TipoContato;
  noun: string;
  addLabel: string;
  searchPlaceholder: string;
  emptyLabel: string;
};

type CompraPendente = {
  produtoId: string;
  quantidade: number;
};

const EMPTY_FORM = {
  nome: "",
  contato: "",
  plataformaCompra: "",
  linkCompra: "",
  frete: "",
  freteDetalhes: "",
};
const PAGAMENTOS: FormaPagamento[] = ["Pix", "Cartão", "Dinheiro", "Fiado"];

export function ContactsPage({ tipo, noun, addLabel, searchPlaceholder, emptyLabel }: ContactsPageProps) {
  const items = useClienteStore((s) => s.items);
  const add = useClienteStore((s) => s.add);
  const update = useClienteStore((s) => s.update);
  const remove = useClienteStore((s) => s.remove);
  const produtos = useProdutoStore((s) => s.items);
  const updateProduto = useProdutoStore((s) => s.update);
  const vendas = useVendaStore((s) => s.items);
  const addVenda = useVendaStore((s) => s.add);
  const updateVenda = useVendaStore((s) => s.update);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [query, setQuery] = useState("");
  const [produtoSelecionado, setProdutoSelecionado] = useState("");
  const [quantidadeSelecionada, setQuantidadeSelecionada] = useState("1");
  const [pagamento, setPagamento] = useState<FormaPagamento>("Pix");
  const [comprasPendentes, setComprasPendentes] = useState<CompraPendente[]>([]);

  const isCliente = tipo === "Cliente";
  const isFornecedor = tipo === "Fornecedor";
  const contatos = useMemo(() => items.filter((c) => c.tipo === tipo), [items, tipo]);
  const contatoEmEdicao = useMemo(() => items.find((c) => c.id === editingId) ?? null, [editingId, items]);

  const totalPorCliente = useMemo(() => {
    const map = new Map<string, number>();
    for (const venda of vendas) {
      map.set(venda.clienteNome, (map.get(venda.clienteNome) ?? 0) + venda.valorCents);
    }
    return map;
  }, [vendas]);

  const comprasAnteriores = useMemo(() => {
    if (!isCliente || !contatoEmEdicao) return [];
    return vendas
      .filter((venda) => venda.clienteNome === contatoEmEdicao.nome)
      .sort((a, b) => (a.dataISO < b.dataISO ? 1 : -1));
  }, [contatoEmEdicao, isCliente, vendas]);

  const totalPendenteCents = useMemo(
    () =>
      comprasPendentes.reduce((total, compra) => {
        const produto = produtos.find((item) => item.id === compra.produtoId);
        return total + (produto?.precoVendaCents ?? 0) * compra.quantidade;
      }, 0),
    [comprasPendentes, produtos]
  );

  const contatosFiltrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return contatos;
    return contatos.filter(
      (c) =>
        c.nome.toLowerCase().includes(q) ||
        c.contato.toLowerCase().includes(q) ||
        c.plataformaCompra?.toLowerCase().includes(q)
    );
  }, [contatos, query]);

  function resetForm() {
    setForm(EMPTY_FORM);
    setProdutoSelecionado("");
    setQuantidadeSelecionada("1");
    setPagamento("Pix");
    setComprasPendentes([]);
  }

  function openCreate() {
    setEditingId(null);
    resetForm();
    setOpen(true);
  }

  function openEdit(contato: Cliente) {
    setEditingId(contato.id);
    setForm({
      nome: contato.nome,
      contato: contato.contato,
      plataformaCompra: contato.plataformaCompra ?? "",
      linkCompra: contato.linkCompra ?? "",
      frete: contato.freteCents ? centsToReaisInput(contato.freteCents) : "",
      freteDetalhes: contato.freteDetalhes ?? "",
    });
    setProdutoSelecionado("");
    setQuantidadeSelecionada("1");
    setPagamento("Pix");
    setComprasPendentes([]);
    setOpen(true);
  }

  function addCompraPendente() {
    const produto = produtos.find((item) => item.id === produtoSelecionado);
    if (!produto || produto.estoque < 1) return;

    const quantidade = Math.max(1, Number(quantidadeSelecionada) || 1);
    const jaSelecionado = comprasPendentes.find((compra) => compra.produtoId === produto.id)?.quantidade ?? 0;
    const quantidadeDisponivel = produto.estoque - jaSelecionado;
    if (quantidadeDisponivel < 1) return;

    const quantidadeFinal = Math.min(quantidade, quantidadeDisponivel);
    setComprasPendentes((atual) => {
      const existente = atual.find((compra) => compra.produtoId === produto.id);
      if (!existente) return [...atual, { produtoId: produto.id, quantidade: quantidadeFinal }];
      return atual.map((compra) =>
        compra.produtoId === produto.id ? { ...compra, quantidade: compra.quantidade + quantidadeFinal } : compra
      );
    });
    setProdutoSelecionado("");
    setQuantidadeSelecionada("1");
  }

  function removeCompraPendente(produtoId: string) {
    setComprasPendentes((atual) => atual.filter((compra) => compra.produtoId !== produtoId));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nomeAnterior = contatoEmEdicao?.nome;
    const dadosContato = {
      nome: form.nome.trim(),
      contato: form.contato.trim(),
      ...(isFornecedor
        ? {
            plataformaCompra: form.plataformaCompra.trim(),
            linkCompra: form.linkCompra.trim(),
            freteCents: reaisToCents(form.frete),
            freteDetalhes: form.freteDetalhes.trim(),
          }
        : {}),
    };

    if (editingId) {
      update(editingId, dadosContato);
      if (isCliente && nomeAnterior && nomeAnterior !== dadosContato.nome) {
        vendas
          .filter((venda) => venda.clienteNome === nomeAnterior)
          .forEach((venda) => updateVenda(venda.id, { clienteNome: dadosContato.nome }));
      }
    } else {
      add({ id: crypto.randomUUID(), tipo, ...dadosContato });
    }

    if (isCliente) {
      const status = pagamento === "Fiado" ? "Em andamento" : "Finalizada";
      const dataISO = new Date().toISOString().slice(0, 10);

      comprasPendentes.forEach((compra) => {
        const produto = useProdutoStore.getState().items.find((item) => item.id === compra.produtoId);
        if (!produto || produto.estoque < 1) return;

        const quantidade = Math.min(compra.quantidade, produto.estoque);
        addVenda({
          id: crypto.randomUUID(),
          produtoId: produto.id,
          produtoNome: produto.nome,
          clienteNome: dadosContato.nome,
          quantidade,
          valorCents: produto.precoVendaCents * quantidade,
          custoCents: produto.custoCents,
          pagamento,
          status,
          dataISO,
        });
        updateProduto(produto.id, { estoque: produto.estoque - quantidade });
      });
    }

    resetForm();
    setEditingId(null);
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-medium">
          {contatos.length} {noun}
          {contatos.length === 1 ? "" : "s"} cadastrado{contatos.length === 1 ? "" : "s"}
        </p>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-medium" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/[0.045] py-2 pr-4 pl-9 text-sm text-white placeholder:text-gray-dark outline-none transition-all duration-200 focus:border-primary/70 sm:w-64"
            />
          </div>
          <Button onClick={openCreate}>{addLabel}</Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs font-medium tracking-wide text-gray-medium uppercase">
                <th className="px-5 py-3">Nome</th>
                <th className="px-5 py-3">Contato</th>
                {isCliente && <th className="px-5 py-3">Total comprado</th>}
                {isFornecedor && <th className="px-5 py-3">Plataforma</th>}
                {isFornecedor && <th className="px-5 py-3">Frete</th>}
                {isFornecedor && <th className="px-5 py-3">Compra</th>}
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {contatosFiltrados.map((contato) => {
                const total = totalPorCliente.get(contato.nome);
                return (
                  <tr key={contato.id} className="border-t border-white/5 transition-colors hover:bg-white/5">
                    <td className="px-5 py-3 font-medium text-white">{contato.nome}</td>
                    <td className="px-5 py-3 text-gray-medium">{contato.contato}</td>
                    {isFornecedor && <td className="px-5 py-3 text-gray-medium">{contato.plataformaCompra || "-"}</td>}
                    {isFornecedor && (
                      <td className="px-5 py-3 text-white">
                        {contato.freteCents ? formatCentsBRL(contato.freteCents) : "Sem custo informado"}
                      </td>
                    )}
                    {isFornecedor && (
                      <td className="px-5 py-3">
                        {contato.linkCompra ? (
                          <a
                            href={contato.linkCompra}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-primary transition-colors hover:text-white"
                          >
                            Abrir <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <span className="text-gray-medium">-</span>
                        )}
                      </td>
                    )}
                    {isCliente && <td className="px-5 py-3 text-white">{total ? formatCentsBRL(total) : "—"}</td>}
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          aria-label={`Editar ${contato.nome}`}
                          onClick={() => openEdit(contato)}
                          className="text-gray-medium transition-colors hover:text-primary"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          aria-label={`Remover ${contato.nome}`}
                          onClick={() => remove(contato.id)}
                          className="text-gray-medium transition-colors hover:text-error"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {contatosFiltrados.length === 0 && (
                <tr>
                  <td colSpan={isCliente ? 4 : isFornecedor ? 6 : 3} className="px-5 py-6 text-center text-gray-medium">
                    {contatos.length === 0 ? emptyLabel : "Nada encontrado para essa busca."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? `Editar ${noun}` : addLabel.replace("+ ", "")}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome" required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
            <Field
              label="Contato (telefone ou e-mail)"
              required
              value={form.contato}
              onChange={(e) => setForm({ ...form, contato: e.target.value })}
            />
          </div>

          {isFornecedor && (
            <section className="rounded-xl border border-white/10 bg-white/[0.035] p-4">
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-primary">
                  <Truck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Origem da compra</h3>
                  <p className="mt-0.5 text-xs text-gray-medium">Guarde a loja e o custo de envio para consultar quando for repor o estoque.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Plataforma de compra"
                  list="plataformas-de-compra"
                  placeholder="Ex.: Shopee, Mercado Livre"
                  value={form.plataformaCompra}
                  onChange={(e) => setForm({ ...form, plataformaCompra: e.target.value })}
                />
                <datalist id="plataformas-de-compra">
                  <option value="Mercado Livre" />
                  <option value="Shopee" />
                  <option value="Amazon" />
                  <option value="AliExpress" />
                  <option value="Fornecedor direto" />
                </datalist>
                <Field
                  label="Link da compra"
                  type="url"
                  placeholder="https://..."
                  value={form.linkCompra}
                  onChange={(e) => setForm({ ...form, linkCompra: e.target.value })}
                />
                <Field
                  label="Frete (R$)"
                  inputMode="decimal"
                  placeholder="0,00"
                  value={form.frete}
                  onChange={(e) => setForm({ ...form, frete: e.target.value })}
                />
                <Field
                  label="Prazo ou detalhes do frete"
                  placeholder="Ex.: Gratis, entrega em ate 7 dias"
                  value={form.freteDetalhes}
                  onChange={(e) => setForm({ ...form, freteDetalhes: e.target.value })}
                />
              </div>
            </section>
          )}

          {isCliente && (
            <section className="rounded-xl border border-white/10 bg-white/[0.035] p-4">
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-primary">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Compras deste cliente</h3>
                  <p className="mt-0.5 text-xs text-gray-medium">Adicione os produtos comprados para registrar as vendas e atualizar o estoque.</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_96px_auto]">
                <SelectField
                  label="Produto"
                  value={produtoSelecionado}
                  onChange={(e) => setProdutoSelecionado(e.target.value)}
                >
                  <option value="">Selecione um produto</option>
                  {produtos.map((produto) => (
                    <option key={produto.id} value={produto.id} disabled={produto.estoque === 0}>
                      {produto.nome} · {produto.estoque} un. · {formatCentsBRL(produto.precoVendaCents)}
                    </option>
                  ))}
                </SelectField>
                <Field
                  label="Qtd."
                  type="number"
                  min={1}
                  value={quantidadeSelecionada}
                  onChange={(e) => setQuantidadeSelecionada(e.target.value)}
                />
                <Button type="button" variant="secondary" className="self-end" onClick={addCompraPendente} disabled={!produtoSelecionado}>
                  <Plus className="h-4 w-4" /> Adicionar
                </Button>
              </div>

              {comprasPendentes.length > 0 && (
                <div className="mt-4 divide-y divide-white/10 rounded-lg border border-white/10 bg-white/[0.035] px-3">
                  {comprasPendentes.map((compra) => {
                    const produto = produtos.find((item) => item.id === compra.produtoId);
                    if (!produto) return null;
                    return (
                      <div key={compra.produtoId} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">{produto.nome}</p>
                          <p className="text-xs text-gray-medium">
                            {compra.quantidade} un. · {formatCentsBRL(produto.precoVendaCents * compra.quantidade)}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remover ${produto.nome}`}
                          onClick={() => removeCompraPendente(produto.id)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-gray-medium transition-colors hover:bg-white/5 hover:text-error"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                  <div className="flex items-center justify-between py-3 text-sm">
                    <span className="font-medium text-gray-medium">Total desta compra</span>
                    <span className="font-semibold text-primary">{formatCentsBRL(totalPendenteCents)}</span>
                  </div>
                </div>
              )}

              <div className="mt-4 max-w-xs">
                <SelectField label="Forma de pagamento" value={pagamento} onChange={(e) => setPagamento(e.target.value as FormaPagamento)}>
                  {PAGAMENTOS.map((opcao) => (
                    <option key={opcao} value={opcao}>
                      {opcao}
                    </option>
                  ))}
                </SelectField>
              </div>

              {comprasAnteriores.length > 0 && (
                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="mb-2 text-xs font-semibold tracking-wide text-gray-medium uppercase">Histórico de compras</p>
                  <div className="flex flex-col gap-2">
                    {comprasAnteriores.slice(0, 4).map((venda) => (
                      <div key={venda.id} className="flex items-center justify-between gap-3 text-xs">
                        <span className="min-w-0 truncate text-gray-medium">
                          {venda.produtoNome} · {venda.quantidade} un.
                        </span>
                        <span className="shrink-0 font-medium text-white">{formatCentsBRL(venda.valorCents)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          <Button type="submit" className="w-full">
            {editingId ? "Salvar alterações" : isCliente && comprasPendentes.length > 0 ? "Cadastrar e registrar compra" : "Salvar"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
