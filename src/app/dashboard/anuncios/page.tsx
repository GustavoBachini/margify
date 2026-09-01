"use client";

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { BarChart3, ImageIcon, Pencil, Plus, Star, Target, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, SelectField } from "@/components/ui/field";
import { SidePanel } from "@/components/ui/side-panel";
import { formatCentsBRL, reaisToCents } from "@/lib/money";
import type { Anuncio, StatusAnuncio } from "@/lib/types";
import { useAnuncioStore } from "@/stores";

type AnuncioForm = {
  nome: string;
  canal: string;
  descricao: string;
  fotosDataUrl: string[];
  fotoCapaIndex: number;
  status: StatusAnuncio;
  investimento: string;
  receita: string;
  impressoes: string;
  cliques: string;
  conversoes: string;
};

const EMPTY_FORM: AnuncioForm = {
  nome: "",
  canal: "Facebook Marketplace",
  descricao: "",
  fotosDataUrl: [],
  fotoCapaIndex: 0,
  status: "Ativo",
  investimento: "",
  receita: "",
  impressoes: "",
  cliques: "",
  conversoes: "",
};

const STATUS_TONE = { Ativo: "success", Pausado: "warning", Encerrado: "info" } as const;

function toNumber(value: string) {
  return Math.max(0, Number(value.replace(/\D/g, "")) || 0);
}

function ctr(anuncio: Anuncio) {
  return anuncio.impressoes > 0 ? (anuncio.cliques / anuncio.impressoes) * 100 : 0;
}

function roas(anuncio: Anuncio) {
  return anuncio.investimentoCents > 0 ? anuncio.receitaCents / anuncio.investimentoCents : 0;
}

function anuncioToForm(anuncio: Anuncio): AnuncioForm {
  return {
    nome: anuncio.nome,
    canal: anuncio.canal,
    descricao: anuncio.descricao,
    fotosDataUrl: anuncio.fotosDataUrl,
    fotoCapaIndex: anuncio.fotoCapaIndex,
    status: anuncio.status,
    investimento: (anuncio.investimentoCents / 100).toFixed(2).replace(".", ","),
    receita: (anuncio.receitaCents / 100).toFixed(2).replace(".", ","),
    impressoes: String(anuncio.impressoes),
    cliques: String(anuncio.cliques),
    conversoes: String(anuncio.conversoes),
  };
}

export default function AnunciosPage() {
  const anuncios = useAnuncioStore((state) => state.items);
  const add = useAnuncioStore((state) => state.add);
  const update = useAnuncioStore((state) => state.update);
  const remove = useAnuncioStore((state) => state.remove);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AnuncioForm>(EMPTY_FORM);
  const isFacebookMarketplace = form.canal === "Facebook Marketplace";

  const ranking = useMemo(
    () =>
      [...anuncios].sort((a, b) => {
        const byRoas = roas(b) - roas(a);
        if (byRoas !== 0) return byRoas;
        const byConversions = b.conversoes - a.conversoes;
        return byConversions !== 0 ? byConversions : ctr(b) - ctr(a);
      }),
    [anuncios]
  );
  const investimentoTotal = anuncios.reduce((total, anuncio) => total + anuncio.investimentoCents, 0);
  const receitaTotal = anuncios.reduce((total, anuncio) => total + anuncio.receitaCents, 0);
  const conversoesTotal = anuncios.reduce((total, anuncio) => total + anuncio.conversoes, 0);

  function set<K extends keyof AnuncioForm>(key: K, value: AnuncioForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setFotos(fotosDataUrl: string[], fotoCapaIndex = form.fotoCapaIndex) {
    setForm((current) => ({
      ...current,
      fotosDataUrl,
      fotoCapaIndex: fotosDataUrl.length === 0 ? 0 : Math.min(fotoCapaIndex, fotosDataUrl.length - 1),
    }));
  }

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).filter((file) => file.type.startsWith("image/"));
    const remaining = Math.max(0, 8 - form.fotosDataUrl.length);
    if (!files.length || !remaining) return;
    Promise.all(
      files.slice(0, remaining).map(
        (file) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(file);
          })
      )
    ).then((fotos) => setFotos([...form.fotosDataUrl, ...fotos]));
    event.target.value = "";
  }

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  }

  function openEdit(anuncio: Anuncio) {
    setEditingId(anuncio.id);
    setForm(anuncioToForm(anuncio));
    setOpen(true);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const patch = {
      nome: form.nome.trim(),
      canal: form.canal.trim() || "Outro",
      descricao: form.descricao.trim(),
      fotosDataUrl: form.fotosDataUrl,
      fotoCapaIndex: form.fotoCapaIndex,
      status: form.status,
      investimentoCents: isFacebookMarketplace ? 0 : reaisToCents(form.investimento),
      receitaCents: isFacebookMarketplace ? 0 : reaisToCents(form.receita),
      impressoes: toNumber(form.impressoes),
      cliques: toNumber(form.cliques),
      conversoes: toNumber(form.conversoes),
    };
    if (editingId) update(editingId, patch);
    else add({ id: crypto.randomUUID(), ...patch, criadoEmISO: new Date().toISOString() });
    setOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-medium">{anuncios.length} criativos cadastrados · ranking por ROAS, conversões e CTR.</p>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Novo anúncio</Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4"><p className="text-xs text-gray-medium">Investimento</p><p className="mt-1 text-lg font-bold text-white">{formatCentsBRL(investimentoTotal)}</p></Card>
        <Card className="p-4"><p className="text-xs text-gray-medium">Receita atribuída</p><p className="mt-1 text-lg font-bold text-primary">{formatCentsBRL(receitaTotal)}</p></Card>
        <Card className="p-4"><p className="text-xs text-gray-medium">Conversões</p><p className="mt-1 text-lg font-bold text-white">{conversoesTotal}</p></Card>
      </div>

      {ranking.length ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {ranking.map((anuncio, index) => {
            const cover = anuncio.fotosDataUrl[anuncio.fotoCapaIndex] ?? anuncio.fotosDataUrl[0];
            const cpc = anuncio.cliques ? anuncio.investimentoCents / anuncio.cliques : 0;
            return (
              <Card key={anuncio.id} className="overflow-hidden p-0">
                <div className="flex gap-4 p-4">
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-white/5">
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={cover} alt={anuncio.nome} className="h-full w-full object-cover" />
                    ) : <ImageIcon className="m-auto h-full w-8 text-gray-medium" />}
                    <span className="absolute top-1 left-1 rounded-md bg-[rgba(26,29,46,0.9)] px-2 py-1 text-xs font-bold text-primary">#{index + 1}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0"><h2 className="truncate font-semibold text-white">{anuncio.nome}</h2><p className="mt-0.5 text-xs text-gray-medium">{anuncio.canal}</p></div>
                      <Badge tone={STATUS_TONE[anuncio.status]}>{anuncio.status}</Badge>
                    </div>
                    {anuncio.descricao && <p className="mt-2 line-clamp-2 text-xs text-gray-medium">{anuncio.descricao}</p>}
                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                      {anuncio.canal === "Facebook Marketplace" ? (
                        <Metric label="Impressoes" value={anuncio.impressoes.toLocaleString("pt-BR")} />
                      ) : (
                        <Metric label="ROAS" value={`${roas(anuncio).toFixed(2)}x`} highlight />
                      )}
                      <Metric label="CTR" value={`${ctr(anuncio).toFixed(2)}%`} />
                      <Metric label="Conversões" value={String(anuncio.conversoes)} />
                    </div>
                  </div>
                </div>
                <div
                  data-marketplace={anuncio.canal === "Facebook Marketplace" || undefined}
                  className="flex items-center justify-between border-t border-white/10 px-4 py-3"
                >
                  {anuncio.canal === "Facebook Marketplace" && (
                    <span className="marketplace-clicks text-xs text-gray-medium">
                      {anuncio.cliques.toLocaleString("pt-BR")} cliques
                    </span>
                  )}
                  <span className="text-xs text-gray-medium">{anuncio.cliques.toLocaleString("pt-BR")} cliques · CPC {formatCentsBRL(cpc)}</span>
                  <div className="flex gap-1"><button aria-label={`Editar ${anuncio.nome}`} onClick={() => openEdit(anuncio)} className="rounded-lg p-2 text-gray-medium hover:bg-white/5 hover:text-primary"><Pencil className="h-4 w-4" /></button><button aria-label={`Remover ${anuncio.nome}`} onClick={() => { if (window.confirm(`Remover o anúncio “${anuncio.nome}”?`)) remove(anuncio.id); }} className="rounded-lg p-2 text-gray-medium hover:bg-red-500/10 hover:text-error"><Trash2 className="h-4 w-4" /></button></div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="flex flex-col items-center gap-3 px-5 py-12 text-center"><Target className="h-9 w-9 text-primary" /><div><p className="font-semibold text-white">Nenhum anúncio cadastrado</p><p className="mt-1 text-sm text-gray-medium">Adicione cada variação de criativo e atualize suas métricas para formar o ranking.</p></div><Button onClick={openCreate}>Cadastrar primeiro anúncio</Button></Card>
      )}

      <SidePanel open={open} onClose={() => setOpen(false)} title={editingId ? "Editar anúncio" : "Novo anúncio"} footer={<Button type="submit" form="anuncio-form" className="w-full">{editingId ? "Salvar alterações" : "Salvar anúncio"}</Button>}>
        <form id="anuncio-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Field label="Nome da variação" required placeholder="Ex.: Vídeo UGC - gancho 01" value={form.nome} onChange={(event) => set("nome", event.target.value)} />
          <SelectField label="Canal" value={form.canal} onChange={(event) => set("canal", event.target.value)}><option>Facebook Marketplace</option><option>Meta Ads</option><option>Google Ads</option><option>TikTok Ads</option><option>Instagram orgânico</option><option>Outro</option></SelectField>
          <label className="flex flex-col gap-2"><span className="text-xs font-medium tracking-wide text-white uppercase">Descrição / hipótese</span><textarea rows={4} value={form.descricao} onChange={(event) => set("descricao", event.target.value)} placeholder="O que muda neste criativo? Qual público ou mensagem ele testa?" className="resize-none rounded-lg border border-[rgba(232,234,239,0.2)] bg-[rgba(42,45,61,0.5)] px-4 py-3 text-sm text-white placeholder:text-gray-dark outline-none focus:border-primary" /></label>
          <div className="flex flex-col gap-2"><span className="text-xs font-medium tracking-wide text-white uppercase">Fotos e criativos</span><div className="grid grid-cols-3 gap-3">{form.fotosDataUrl.map((foto, index) => <div key={`${foto}-${index}`} className={`relative aspect-square overflow-hidden rounded-lg border ${index === form.fotoCapaIndex ? "border-primary ring-2 ring-primary/30" : "border-white/10"}`}><Image src={foto} alt={`Criativo ${index + 1}`} fill unoptimized className="object-cover" /><button type="button" aria-label="Definir como capa" onClick={() => setFotos(form.fotosDataUrl, index)} className="absolute right-1 bottom-1 rounded-full bg-[rgba(26,29,46,0.85)] p-1.5 text-white"><Star className="h-3.5 w-3.5" fill={index === form.fotoCapaIndex ? "currentColor" : "none"} /></button><button type="button" aria-label="Remover foto" onClick={() => { const fotos = form.fotosDataUrl.filter((_, fotoIndex) => fotoIndex !== index); setFotos(fotos, index < form.fotoCapaIndex ? form.fotoCapaIndex - 1 : form.fotoCapaIndex); }} className="absolute top-1 right-1 rounded-full bg-[rgba(26,29,46,0.85)] p-1 text-white"><X className="h-3 w-3" /></button></div>)}{form.fotosDataUrl.length < 8 && <button type="button" onClick={() => inputRef.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-white/20 text-gray-medium hover:border-primary hover:text-primary"><ImageIcon className="h-5 w-5" /><span className="text-[11px]">Adicionar</span></button>}</div><p className="text-xs text-gray-medium">Até 8 imagens. Use a estrela para escolher a capa.</p><input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} /></div>
          <SelectField label="Status" value={form.status} onChange={(event) => set("status", event.target.value as StatusAnuncio)}><option>Ativo</option><option>Pausado</option><option>Encerrado</option></SelectField>
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4"><div className="mb-3 flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" /><span className="text-xs font-semibold tracking-wide text-white uppercase">{isFacebookMarketplace ? "Métricas de alcance" : "Métricas acumuladas"}</span></div><div className="grid grid-cols-2 gap-4">{!isFacebookMarketplace && <><Field label="Investimento (R$)" inputMode="decimal" placeholder="0,00" value={form.investimento} onChange={(event) => set("investimento", event.target.value)} /><Field label="Receita (R$)" inputMode="decimal" placeholder="0,00" value={form.receita} onChange={(event) => set("receita", event.target.value)} /></>}<Field label="Impressões" inputMode="numeric" placeholder="0" value={form.impressoes} onChange={(event) => set("impressoes", event.target.value)} /><Field label="Cliques" inputMode="numeric" placeholder="0" value={form.cliques} onChange={(event) => set("cliques", event.target.value)} /><Field label="Conversões" inputMode="numeric" placeholder="0" value={form.conversoes} onChange={(event) => set("conversoes", event.target.value)} /></div></div>
        </form>
      </SidePanel>
    </div>
  );
}

function Metric({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return <div><p className="text-[10px] text-gray-dark">{label}</p><p className={`mt-0.5 font-semibold ${highlight ? "text-primary" : "text-white"}`}>{value}</p></div>;
}
