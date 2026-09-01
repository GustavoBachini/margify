export type EstadoProduto = "Novo" | "Seminovo" | "Usado";

export type Produto = {
  id: string;
  nome: string;
  categoria: string;
  subcategoria?: string;
  marca?: string;
  modelo?: string;
  estadoProduto?: EstadoProduto;
  observacoes?: string;
  /** Foto do produto como data URL (base64) — sem backend, fica só no localStorage. */
  fotoDataUrl?: string;
  /** Galeria de fotos do produto como data URLs (base64). */
  fotosDataUrl?: string[];
  estoque: number;
  minimo: number;
  custoCents: number;
  precoVendaCents: number;
};

export type FormaPagamento = "Pix" | "Cartão" | "Dinheiro" | "Fiado";

export type StatusVenda = "Finalizada" | "Em andamento";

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
  /** Vendas "Fiado" nascem "Em andamento" até serem marcadas como recebidas. */
  status: StatusVenda;
  dataISO: string;
};

export type TipoContato = "Cliente" | "Fornecedor";

export type Cliente = {
  id: string;
  nome: string;
  tipo: TipoContato;
  contato: string;
  /** Dados de compra usados somente quando o contato e um fornecedor. */
  plataformaCompra?: string;
  linkCompra?: string;
  /** Valor do frete em centavos. */
  freteCents?: number;
  freteDetalhes?: string;
};

export type CategoriaDespesa = "Fixo" | "Variável";

export type Despesa = {
  id: string;
  descricao: string;
  categoria: CategoriaDespesa;
  valorCents: number;
};

export type StatusAnuncio = "Ativo" | "Pausado" | "Encerrado";

/** Um criativo publicado e as métricas que permitem compará-lo aos demais. */
export type Anuncio = {
  id: string;
  nome: string;
  canal: string;
  descricao: string;
  fotosDataUrl: string[];
  fotoCapaIndex: number;
  status: StatusAnuncio;
  investimentoCents: number;
  receitaCents: number;
  impressoes: number;
  cliques: number;
  conversoes: number;
  criadoEmISO: string;
};
