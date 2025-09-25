export interface Produto {
  CODIGO_INTERNO: string
  DESCRICAO: string | null
  VALOR_VAREJO: number | null
  VALOR_ATACADO: number | null
  VALOR_REVENDA: number | null
  CUSTO: number | null
  SALDO_ATUAL: number | null
  ESTOQUE_MINIMO: number | null
  FORNECEDOR: string | null
  CODIGO_GRUPO: string | null
  categoria_nome: string | null
  img: string | null
  vendas_mes_atual?: number
}

export interface ProdutoFilters {
  busca?: string
  categoria?: string
  fornecedor?: string
  estoqueMinimo?: boolean
  precoMin?: number
  precoMax?: number
  search?: string // Para compatibilidade com API
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}