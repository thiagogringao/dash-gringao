export interface VendaItem {
  SEQUENCIA: number
  BOLETA: string | null
  CODIGO_PRODUTO: string | null
  DESCRICAO: string | null
  QUANTIDADE: number | null
  VALOR_SUBT: number | null
  VALOR_CUSTO_SUBT: number | null
  VALOR_UNITARIO: number | null
  VALOR_DESCONTO: number | null
  LOJA: string | null
  CAIXA: string | null
  VENDEDOR: string | null
  OPERADOR: string | null
  DATA: string | null
  HORA: string | null
  CODIGO_CLIENTE: string | null
  COMISSAO_PRODUTO: number | null
  TIPO_VENDA: string | null
}

export interface VendasMetricas {
  totalVendas: number
  ticketMedio: number
  quantidadeVendas: number
  margemLucro: number
  crescimentoDiario: number
  crescimentoMensal: number
  totalDescontos?: number
  comparativoAnoAnterior: {
    mesmodia: number
    crescimento: number
  }
  _debug?: Record<string, unknown> // Dados de debug opcionais
}

export interface VendasPorPeriodo {
  data: string
  vendas: number
  quantidade: number
  ticketMedio: number
}

export interface ComparativoVendas {
  atual: VendasPorPeriodo[]
  anterior: VendasPorPeriodo[]
  crescimento: number
}

export interface TopProdutos {
  codigo: string
  descricao: string
  quantidade: number
  valorTotal: number
  participacao: number
}

export interface VendasPorVendedor {
  vendedor: string
  nome?: string
  vendas: number
  quantidade: number
  comissao: number
  ticketMedio: number
}