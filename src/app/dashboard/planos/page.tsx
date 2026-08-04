"use client";

import { useState, type FormEvent } from "react";
import { BadgeCheck, Check, Crown, KeyRound, Sparkles } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Field } from "@/components/ui/field";
import { useLicenseStore } from "@/stores";
import { diasRestantes, licencaEstaValida } from "@/stores/license-store";
import { validateCode } from "@/lib/license/codes";
import { LIMITE_PRODUTOS_FREE } from "@/lib/license/plan";

const RECURSOS_PRO = [
  "Produtos ilimitados no estoque",
  "Relatórios completos de desempenho",
  "Inteligência de estoque e saúde do giro",
  "Controle de garantias e fornecedores",
  "Metas mensais e acompanhamento de lucro",
];

const PLANOS = [
  {
    id: "mensal",
    nome: "Pro Mensal",
    preco: "R$ 20,00",
    periodo: "por 30 dias",
    destaque: false,
  },
  {
    id: "vitalicia",
    nome: "Pro Vitalícia",
    preco: "R$ 50,00",
    periodo: "pagamento único",
    destaque: true,
  },
] as const;

export default function PlanosPage() {
  const licenca = useLicenseStore((s) => s.licenca);
  const ativar = useLicenseStore((s) => s.ativar);
  const desativar = useLicenseStore((s) => s.desativar);

  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);
  const [verificando, setVerificando] = useState(false);

  const isPro = licencaEstaValida(licenca);
  const restantes = diasRestantes(licenca);
  const expirada = licenca !== null && !isPro;

  async function handleAtivar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setSucesso(false);
    setVerificando(true);

    const resultado = await validateCode(codigo);
    setVerificando(false);

    if (!resultado.ok) {
      setErro(
        resultado.motivo === "formato"
          ? "O código deve ter 16 caracteres (ex: MGFY-XXXX-XXXX-XXXX-XXXX)."
          : "Código inválido. Confira se digitou corretamente."
      );
      return;
    }

    ativar(resultado.plano, resultado.codigo);
    setCodigo("");
    setSucesso(true);
  }

  return (
    <div className="flex flex-col gap-6">
      {isPro && licenca && (
        <Card className="border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.08)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[rgba(16,185,129,0.15)] text-success">
                <BadgeCheck className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-white">
                    Plano Pro {licenca.plano === "vitalicia" ? "Vitalício" : "Mensal"} ativo
                  </h2>
                  <Badge tone="success">Ativo</Badge>
                </div>
                <p className="mt-0.5 text-sm text-gray-medium">
                  {licenca.plano === "vitalicia"
                    ? "Acesso permanente, sem renovação."
                    : `Expira em ${new Date(licenca.expiraEmISO!).toLocaleDateString("pt-BR")} · ${restantes} dia(s) restante(s).`}
                </p>
                <p className="mt-1 font-mono text-xs text-gray-dark">{licenca.codigo}</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={desativar}>
              Desativar neste dispositivo
            </Button>
          </div>
        </Card>
      )}

      {expirada && (
        <Card className="border-[rgba(245,158,11,0.3)] bg-[rgba(245,158,11,0.08)] p-4">
          <p className="text-sm font-medium text-warning">
            Sua licença mensal expirou. Ative um novo código para voltar ao plano Pro.
          </p>
        </Card>
      )}

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className={`flex flex-col gap-4 p-6 ${isPro ? "" : "border-primary/40"}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Free</h3>
            {!isPro && <Badge tone="primary">Seu plano</Badge>}
          </div>
          <div>
            <span className="text-2xl font-bold text-white">R$ 0</span>
            <span className="ml-1 text-sm text-gray-medium">para sempre</span>
          </div>
          <ul className="flex flex-col gap-2 text-sm text-gray-medium">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-gray-medium" />
              Até {LIMITE_PRODUTOS_FREE} produtos no estoque
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-gray-medium" />
              Vendas, clientes e despesas
            </li>
          </ul>
        </Card>

        {PLANOS.map((plano) => (
          <Card
            key={plano.id}
            className={`relative flex flex-col gap-4 p-6 ${
              plano.destaque ? "border-primary/50 bg-[rgba(91,110,255,0.06)]" : ""
            }`}
          >
            {plano.destaque && (
              <span className="absolute -top-2.5 right-5 rounded-full bg-[linear-gradient(135deg,#5B6EFF_0%,#7B8FFF_100%)] px-3 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                Melhor custo
              </span>
            )}
            <div className="flex items-center gap-2">
              {plano.destaque ? (
                <Crown className="h-5 w-5 text-primary" />
              ) : (
                <Sparkles className="h-5 w-5 text-primary" />
              )}
              <h3 className="text-base font-bold text-white">{plano.nome}</h3>
            </div>
            <div>
              <span className="text-2xl font-bold text-white">{plano.preco}</span>
              <span className="ml-1 text-sm text-gray-medium">{plano.periodo}</span>
            </div>
            <ul className="flex flex-col gap-2 text-sm text-gray-medium">
              {RECURSOS_PRO.map((recurso) => (
                <li key={recurso} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  {recurso}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-white">Ativar código</h2>
          </div>
        </CardHeader>
        <form onSubmit={handleAtivar} className="flex flex-col gap-4 p-5">
          <p className="text-sm text-gray-medium">
            Já comprou um código? Digite abaixo para liberar o plano Pro neste dispositivo.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Field
                label="Código de ativação"
                placeholder="MGFY-XXXX-XXXX-XXXX-XXXX"
                value={codigo}
                onChange={(e) => {
                  setCodigo(e.target.value);
                  setErro(null);
                  setSucesso(false);
                }}
                className="font-mono tracking-wider"
              />
            </div>
            <Button type="submit" disabled={verificando || codigo.trim().length === 0}>
              {verificando ? "Verificando..." : "Ativar"}
            </Button>
          </div>

          {erro && (
            <p className="rounded-lg border border-[rgba(239,68,68,0.3)] bg-[rgba(239,68,68,0.1)] px-3 py-2 text-xs font-medium text-error">
              {erro}
            </p>
          )}
          {sucesso && (
            <p className="rounded-lg border border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.1)] px-3 py-2 text-xs font-medium text-success">
              Código ativado com sucesso! Plano Pro liberado.
            </p>
          )}
        </form>
      </Card>
    </div>
  );
}
