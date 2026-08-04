import type { Cliente, Despesa, Produto, Venda } from "@/lib/types";

export const SEED_PRODUTOS: Produto[] = [
  { id: "p1", nome: "Tênis Esportivo P42", categoria: "Calçados", estoque: 14, minimo: 5, custoCents: 9000, precoVendaCents: 18990 },
  { id: "p2", nome: "Semijoia Colar Dourado", categoria: "Semijoias", estoque: 22, minimo: 8, custoCents: 3200, precoVendaCents: 7900 },
  { id: "p3", nome: "Relógio Digital", categoria: "Relógios", estoque: 6, minimo: 8, custoCents: 6500, precoVendaCents: 14990 },
  { id: "p4", nome: "Camiseta Básica M", categoria: "Roupas", estoque: 40, minimo: 10, custoCents: 1800, precoVendaCents: 4990 },
  { id: "p5", nome: "iPhone 12 (seminovo)", categoria: "Celulares", estoque: 2, minimo: 2, custoCents: 145000, precoVendaCents: 189900 },
];

export const SEED_CLIENTES: Cliente[] = [
  { id: "c1", nome: "Ana Souza", tipo: "Cliente", contato: "(11) 98888-1234" },
  { id: "c2", nome: "João Pedro", tipo: "Cliente", contato: "(11) 97777-5678" },
  { id: "c3", nome: "Distribuidora ABC", tipo: "Fornecedor", contato: "contato@abc.com.br" },
  { id: "c4", nome: "Marcos Lima", tipo: "Cliente", contato: "(11) 96666-4321" },
];

// `custoCents` é sempre o custo POR UNIDADE (o mesmo valor de
// `produto.custoCents`) — igual a `valorCents`, que é o total da linha
// (preço unitário × quantidade). `computeStats` multiplica `custoCents`
// por `quantidade` para achar o custo total da venda.
export const SEED_VENDAS: Venda[] = [
  { id: "v1", produtoId: "p1", produtoNome: "Tênis Esportivo P42", clienteNome: "Ana Souza", quantidade: 1, valorCents: 18990, custoCents: 9000, pagamento: "Pix", status: "Finalizada", dataISO: "2026-07-29" },
  { id: "v2", produtoId: "p2", produtoNome: "Semijoia Colar Dourado", clienteNome: "João Pedro", quantidade: 2, valorCents: 15800, custoCents: 3200, pagamento: "Cartão", status: "Finalizada", dataISO: "2026-07-29" },
  { id: "v3", produtoId: "p3", produtoNome: "Relógio Digital", clienteNome: "Marcos Lima", quantidade: 1, valorCents: 14990, custoCents: 6500, pagamento: "Pix", status: "Finalizada", dataISO: "2026-07-28" },
  { id: "v4", produtoId: "p4", produtoNome: "Camiseta Básica M", clienteNome: "Fernanda Reis", quantidade: 3, valorCents: 14970, custoCents: 1800, pagamento: "Dinheiro", status: "Finalizada", dataISO: "2026-07-28" },
  { id: "v5", produtoId: "p1", produtoNome: "Tênis Esportivo P42", clienteNome: "Rafael Costa", quantidade: 1, valorCents: 18990, custoCents: 9000, pagamento: "Pix", status: "Finalizada", dataISO: "2026-07-26" },
  { id: "v6", produtoId: "p4", produtoNome: "Camiseta Básica M", clienteNome: "Bruno Dias", quantidade: 2, valorCents: 9980, custoCents: 1800, pagamento: "Dinheiro", status: "Finalizada", dataISO: "2026-07-24" },
  { id: "v7", produtoId: "p2", produtoNome: "Semijoia Colar Dourado", clienteNome: "Camila Alves", quantidade: 2, valorCents: 15800, custoCents: 3200, pagamento: "Pix", status: "Finalizada", dataISO: "2026-07-21" },
  { id: "v8", produtoId: "p3", produtoNome: "Relógio Digital", clienteNome: "Patrícia Nunes", quantidade: 1, valorCents: 14990, custoCents: 6500, pagamento: "Cartão", status: "Finalizada", dataISO: "2026-07-18" },
  { id: "v9", produtoId: "p4", produtoNome: "Camiseta Básica M", clienteNome: "Juliana Prado", quantidade: 1, valorCents: 4990, custoCents: 1800, pagamento: "Fiado", status: "Em andamento", dataISO: "2026-07-30" },
];

export const SEED_DESPESAS: Despesa[] = [
  { id: "d1", descricao: "Aluguel da loja", categoria: "Fixo", valorCents: 45000 },
  { id: "d2", descricao: "Frete de fornecedores", categoria: "Variável", valorCents: 12000 },
  { id: "d3", descricao: "Embalagens", categoria: "Variável", valorCents: 3500 },
  { id: "d4", descricao: "Internet e telefone", categoria: "Fixo", valorCents: 6000 },
];
