"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Pencil, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/ui/field";
import { useClienteStore, useVendaStore } from "@/stores";
import { formatCentsBRL } from "@/lib/money";
import type { Cliente, TipoContato } from "@/lib/types";

type ContactsPageProps = {
  tipo: TipoContato;
  noun: string;
  addLabel: string;
  searchPlaceholder: string;
  emptyLabel: string;
};

const EMPTY_FORM = { nome: "", contato: "" };

/**
 * Clientes e Fornecedores vivem na mesma coleção (`useClienteStore`),
 * diferenciados pelo campo `tipo`. Esta página é compartilhada pelas
 * duas rotas (`/dashboard/clientes` e `/dashboard/fornecedores`), cada
 * uma filtrando e criando registros só do seu `tipo`.
 */
export function ContactsPage({ tipo, noun, addLabel, searchPlaceholder, emptyLabel }: ContactsPageProps) {
  const items = useClienteStore((s) => s.items);
  const add = useClienteStore((s) => s.add);
  const update = useClienteStore((s) => s.update);
  const remove = useClienteStore((s) => s.remove);
  const vendas = useVendaStore((s) => s.items);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [query, setQuery] = useState("");

  const contatos = useMemo(() => items.filter((c) => c.tipo === tipo), [items, tipo]);

  const totalPorCliente = useMemo(() => {
    const map = new Map<string, number>();
    for (const venda of vendas) {
      map.set(venda.clienteNome, (map.get(venda.clienteNome) ?? 0) + venda.valorCents);
    }
    return map;
  }, [vendas]);

  const contatosFiltrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return contatos;
    return contatos.filter(
      (c) => c.nome.toLowerCase().includes(q) || c.contato.toLowerCase().includes(q)
    );
  }, [contatos, query]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  }

  function openEdit(contato: Cliente) {
    setEditingId(contato.id);
    setForm({ nome: contato.nome, contato: contato.contato });
    setOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (editingId) {
      update(editingId, form);
    } else {
      add({ id: crypto.randomUUID(), tipo, ...form });
    }
    setForm(EMPTY_FORM);
    setEditingId(null);
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
              className="w-full rounded-lg border border-[rgba(232,234,239,0.2)] bg-[rgba(42,45,61,0.5)] py-2 pr-4 pl-9 text-sm text-white placeholder:text-gray-dark outline-none transition-all duration-300 focus:border-primary sm:w-64"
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
                {tipo === "Cliente" && <th className="px-5 py-3">Total comprado</th>}
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {contatosFiltrados.map((c) => {
                const total = totalPorCliente.get(c.nome);
                return (
                  <tr key={c.id} className="border-t border-white/5 transition-colors hover:bg-white/5">
                    <td className="px-5 py-3 font-medium text-white">{c.nome}</td>
                    <td className="px-5 py-3 text-gray-medium">{c.contato}</td>
                    {tipo === "Cliente" && (
                      <td className="px-5 py-3 text-[#E8EAEF]">{total ? formatCentsBRL(total) : "—"}</td>
                    )}
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          aria-label="Editar contato"
                          onClick={() => openEdit(c)}
                          className="text-gray-medium transition-colors hover:text-primary"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          aria-label="Remover contato"
                          onClick={() => remove(c.id)}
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
                  <td colSpan={tipo === "Cliente" ? 4 : 3} className="px-5 py-6 text-center text-gray-medium">
                    {contatos.length === 0 ? emptyLabel : "Nada encontrado para essa busca."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? "Editar" : addLabel.replace("+ ", "")}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Nome" required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
          <Field
            label="Contato (telefone ou e-mail)"
            required
            value={form.contato}
            onChange={(e) => setForm({ ...form, contato: e.target.value })}
          />
          <Button type="submit" className="mt-2 w-full">
            {editingId ? "Salvar alterações" : "Salvar"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
