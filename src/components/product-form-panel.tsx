"use client";

import { useRef, type FormEvent } from "react";
import { Camera, ImageIcon, Minus, Plus, X } from "lucide-react";
import { SidePanel } from "@/components/ui/side-panel";
import { Field, SelectField } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { CATEGORIAS_PRODUTO, ESTADOS_PRODUTO } from "@/lib/product-categories";
import { centsToReaisInput, formatCentsBRL, reaisToCents } from "@/lib/money";
import type { EstadoProduto, Produto } from "@/lib/types";

export type ProductFormValues = {
  nome: string;
  categoria: string;
  subcategoria: string;
  marca: string;
  modelo: string;
  estadoProduto: EstadoProduto;
  custo: string;
  precoVenda: string;
  quantidade: number;
  minimo: string;
  observacoes: string;
  fotoDataUrl: string;
};

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  nome: "",
  categoria: CATEGORIAS_PRODUTO[0],
  subcategoria: "",
  marca: "",
  modelo: "",
  estadoProduto: "Novo",
  custo: "",
  precoVenda: "",
  quantidade: 1,
  minimo: "",
  observacoes: "",
  fotoDataUrl: "",
};

export function produtoToFormValues(produto: Produto): ProductFormValues {
  return {
    nome: produto.nome,
    categoria: produto.categoria,
    subcategoria: produto.subcategoria ?? "",
    marca: produto.marca ?? "",
    modelo: produto.modelo ?? "",
    estadoProduto: produto.estadoProduto ?? "Novo",
    custo: centsToReaisInput(produto.custoCents),
    precoVenda: centsToReaisInput(produto.precoVendaCents),
    quantidade: produto.estoque,
    minimo: String(produto.minimo),
    observacoes: produto.observacoes ?? "",
    fotoDataUrl: produto.fotoDataUrl ?? "",
  };
}

type ProductFormPanelProps = {
  open: boolean;
  editing: boolean;
  values: ProductFormValues;
  onChange: (values: ProductFormValues) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
};

export function ProductFormPanel({ open, editing, values, onChange, onClose, onSubmit }: ProductFormPanelProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    onChange({ ...values, [key]: value });
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => set("fotoDataUrl", String(reader.result));
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  const custoCents = reaisToCents(values.custo);
  const totalInvestidoCents = custoCents * values.quantidade;

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={editing ? "Editar Produto" : "Novo Produto"}
      footer={
        <Button type="submit" form="product-form" className="w-full">
          {editing ? "Salvar alterações" : "Salvar produto"}
        </Button>
      }
    >
      <form id="product-form" onSubmit={onSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium tracking-wide text-[#E8EAEF] uppercase">
            O que você comprou?
          </span>
          <p className="text-xs text-gray-medium">Descreva o produto que você está cadastrando.</p>

          {values.fotoDataUrl ? (
            <div className="relative h-40 w-full overflow-hidden rounded-lg border border-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={values.fotoDataUrl} alt="Foto do produto" className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label="Remover foto"
                onClick={() => set("fotoDataUrl", "")}
                className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[rgba(26,29,46,0.8)] text-white hover:bg-error"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/15 bg-[rgba(42,45,61,0.4)] py-6 text-gray-medium transition-colors hover:border-primary hover:text-primary"
              >
                <Camera className="h-5 w-5" />
                <span className="text-xs font-medium">Câmera</span>
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/15 bg-[rgba(42,45,61,0.4)] py-6 text-gray-medium transition-colors hover:border-primary hover:text-primary"
              >
                <ImageIcon className="h-5 w-5" />
                <span className="text-xs font-medium">Galeria</span>
              </button>
            </div>
          )}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFile}
          />
          <input ref={galleryInputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </div>

        <Field
          label="Nome do produto"
          required
          value={values.nome}
          onChange={(e) => set("nome", e.target.value)}
        />

        <SelectField label="Categoria" value={values.categoria} onChange={(e) => set("categoria", e.target.value)}>
          {CATEGORIAS_PRODUTO.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </SelectField>

        <div className="flex flex-col gap-4 rounded-lg border border-white/10 bg-[rgba(42,45,61,0.3)] p-4">
          <span className="text-xs font-semibold tracking-wide text-gray-medium uppercase">
            Informações do {values.categoria}
          </span>
          <Field
            label="Subcategoria"
            value={values.subcategoria}
            onChange={(e) => set("subcategoria", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Marca"
              placeholder="JBL, Sony, DJI..."
              value={values.marca}
              onChange={(e) => set("marca", e.target.value)}
            />
            <Field
              label="Modelo"
              placeholder="WH-1000XM5, Flip 6..."
              value={values.modelo}
              onChange={(e) => set("modelo", e.target.value)}
            />
          </div>
        </div>

        <SelectField
          label="Estado do produto"
          required
          value={values.estadoProduto}
          onChange={(e) => set("estadoProduto", e.target.value as EstadoProduto)}
        >
          {ESTADOS_PRODUTO.map((estado) => (
            <option key={estado} value={estado}>
              {estado}
            </option>
          ))}
        </SelectField>

        <Field
          label="Custo unitário por peça (R$)"
          required
          inputMode="decimal"
          placeholder="0,00"
          value={values.custo}
          onChange={(e) => set("custo", e.target.value)}
        />

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium tracking-wide text-[#E8EAEF] uppercase">
            Quantidade adquirida
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Diminuir quantidade"
              onClick={() => set("quantidade", Math.max(1, values.quantidade - 1))}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[rgba(42,45,61,0.5)] text-white transition-colors hover:border-primary hover:text-primary"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-12 text-center text-sm font-semibold text-white">{values.quantidade}</span>
            <button
              type="button"
              aria-label="Aumentar quantidade"
              onClick={() => set("quantidade", values.quantidade + 1)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[rgba(42,45,61,0.5)] text-white transition-colors hover:border-primary hover:text-primary"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {custoCents > 0 && (
          <div className="rounded-lg bg-[rgba(91,110,255,0.1)] p-4">
            <p className="text-[10px] font-semibold tracking-wide text-gray-medium uppercase">
              Resumo do investimento
            </p>
            <p className="mt-1 text-xs text-gray-medium">
              {values.quantidade} peça(s) × {formatCentsBRL(custoCents)}
            </p>
            <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
              <span className="text-xs text-gray-medium">Valor total investido</span>
              <span className="text-sm font-bold text-primary">{formatCentsBRL(totalInvestidoCents)}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Preço de venda (R$)"
            required
            inputMode="decimal"
            placeholder="0,00"
            value={values.precoVenda}
            onChange={(e) => set("precoVenda", e.target.value)}
          />
          <Field
            label="Estoque mínimo"
            type="number"
            min={0}
            value={values.minimo}
            onChange={(e) => set("minimo", e.target.value)}
          />
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-xs font-medium tracking-wide text-[#E8EAEF] uppercase">
            Observações (opcional)
          </span>
          <textarea
            rows={3}
            value={values.observacoes}
            onChange={(e) => set("observacoes", e.target.value)}
            className="resize-none rounded-lg border border-[rgba(232,234,239,0.2)] bg-[rgba(42,45,61,0.5)] px-4 py-3 text-sm text-white placeholder:text-gray-dark outline-none transition-all duration-300 focus:border-primary focus:bg-[rgba(42,45,61,0.8)] focus:shadow-[0_0_0_3px_rgba(91,110,255,0.1)]"
          />
        </label>
      </form>
    </SidePanel>
  );
}
