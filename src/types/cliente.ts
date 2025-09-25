export interface Cliente {
  CODIGO_CLIENTE: string
  NOME: string
  NOME_FANTASIA?: string
  CPF_CNPJ?: string
  RG_IE?: string
  ENDERECO?: string
  NUMERO?: string
  BAIRRO?: string
  CIDADE?: string
  UF?: string
  CEP?: string
  TELEFONE?: string
  CELULAR?: string
  EMAIL?: string
  DATA_NASCIMENTO?: string
  DATA_CADASTRO?: string
  OBSERVACOES?: string
  ATIVO?: boolean
  TOTAL_COMPRADO?: number
  DESCONTO_PADRAO?: number
  CATEGORIA?: 'VIP' | 'REGULAR' | 'OCASIONAL'
}

export interface ClienteDetalhado extends Cliente {
  estatisticas: {
    totalCompras: number
    valorTotalComprado: number
    quantidadeTotalComprada: number
    ultimaCompra?: string
    primeiraCompra?: string
    diasDesdeUltimaCompra?: number
    frequenciaCompras: number
    ticketMedio: number
  }
  produtosMaisComprados: {
    codigoProduto: string
    descricaoProduto: string
    quantidade: number
    valorTotal: number
    frequencia: number
  }[]
  historicoTransacoes: {
    numeroNF: string
    data: string
    valor: number
    quantidade: number
    itens: number
  }[]
  evolucaoCompras: {
    mes: string
    ano: number
    totalCompras: number
    valorTotal: number
  }[]
}

export interface FiltrosCliente {
  nome?: string
  cidade?: string
  uf?: string
  ativo?: boolean | null
  categoria?: Cliente['CATEGORIA'] | null
  valorMinimo?: number
  valorMaximo?: number
  dataInicioUltimaCompra?: string
  dataFimUltimaCompra?: string
  temContato?: boolean | null
  temEmail?: boolean | null
}

export interface ClienteListaResponse {
  clientes: Cliente[]
  total: number
  totalPages: number
  currentPage: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface ClienteStats {
  totalClientes: number
  clientesAtivos: number
  clientesInativos: number
  clientesVIP: number
  clientesRegulares: number
  clientesOcasionais: number
  valorTotalCompras: number
  ticketMedioGeral: number
  cidadesMaisCompradores: {
    cidade: string
    uf: string
    quantidade: number
  }[]
}