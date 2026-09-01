"use client";

import { usePathname } from "next/navigation";

const TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Visão geral",
    subtitle: "Acompanhe faturamento, lucro e vendas do seu negócio.",
  },
  "/dashboard/estoque": {
    title: "Estoque",
    subtitle: "Cadastre produtos e controle entrada e saída sem depender de planilha.",
  },
  "/dashboard/anuncios": {
    title: "Anúncios",
    subtitle: "Salve criativos e compare o desempenho de cada variação.",
  },
  "/dashboard/vendas": {
    title: "Vendas",
    subtitle: "Registre vendas e acompanhe o histórico de pedidos.",
  },
  "/dashboard/clientes": {
    title: "Clientes",
    subtitle: "Gerencie os clientes do seu negócio.",
  },
  "/dashboard/fornecedores": {
    title: "Fornecedores",
    subtitle: "Gerencie os fornecedores que abastecem seu estoque.",
  },
  "/dashboard/garantias": {
    title: "Garantias",
    subtitle: "Acompanhe o prazo de garantia dos produtos vendidos.",
  },
  "/dashboard/documentos": {
    title: "Documentos",
    subtitle: "Notas fiscais, contratos e comprovantes do seu negócio.",
  },
  "/dashboard/financeiro": {
    title: "Meu Capital",
    subtitle: "Lucro bruto, líquido, markup e despesas do período.",
  },
  "/dashboard/relatorios": {
    title: "Relatórios",
    subtitle: "Desempenho de vendas por produto e forma de pagamento.",
  },
  "/dashboard/marketplace": {
    title: "Marketplace",
    subtitle: "Divulgue e venda seus produtos para outros lojistas.",
  },
  "/dashboard/comunidade": {
    title: "Comunidade Pro",
    subtitle: "Troque experiências com outros donos de negócio.",
  },
  "/dashboard/premiacoes": {
    title: "Premiações",
    subtitle: "Conquistas e recompensas pelo seu desempenho no Margify.",
  },
  "/dashboard/precificacao": {
    title: "Calculadora",
    subtitle: "Calcule o preço de venda ideal considerando custos e margem.",
  },
  "/dashboard/planos": {
    title: "Planos",
    subtitle: "Ative seu código e libere os recursos do Margify Pro.",
  },
};

export function PageTitle() {
  const pathname = usePathname();
  const entry = TITLES[pathname] ?? TITLES["/dashboard"];

  return (
    <div className="border-b border-white/10 pb-6 md:flex md:items-end md:justify-between md:gap-10">
      <div>
        <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">Margify / Workspace</p>
        <h1 className="text-2xl font-semibold tracking-[-0.035em] text-white sm:text-3xl">{entry.title}</h1>
      </div>
      <p className="mt-3 max-w-xl text-sm leading-6 text-gray-medium md:mt-0 md:text-right">{entry.subtitle}</p>
    </div>
  );
}
