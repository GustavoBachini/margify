export type Produto = {
  id: string;
  nome: string;
  categoria: string;
  estoque: number;
  minimo: number;
  custoCents: number;
  precoVendaCents: number;
};

export type FormaPagamento = "Pix" | "Cartão" | "Dinheiro";

export type Venda = {
  id: string;
  produtoId: string;
  produtoNome: string;
  clienteNome: string;
  quantidade: number;
  /** Total da linha (preço unitário × quantidade), não o preço unitário. */
  valorCents: number;
  /** Custo POR UNIDADE (igual a `produto.custoCents`) — multiplicar por `quantidade` para o custo total. */
  custoCents: number;
  pagamento: FormaPagamento;
  dataISO: string;
};

export type TipoContato = "Cliente" | "Fornecedor";

export type Cliente = {
  id: string;
  nome: string;
  tipo: TipoContato;
  contato: string;
};

export type CategoriaDespesa = "Fixo" | "Variável";

export type Despesa = {
  id: string;
  descricao: string;
  categoria: CategoriaDespesa;
  valorCents: number;
};
