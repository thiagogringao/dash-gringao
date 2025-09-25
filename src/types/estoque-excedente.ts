// Tipos para análise de estoque excedente

export interface ProdutoEstoque {
  codigoProduto: string;
  descricao: string;
  categoria: string;
  marca: string;
  precoVenda: number;
  estoqueAtual: number;
  estoqueMinimo: number;
}

export interface VendaHistorica {
  codigoProduto: string;
  quantidade: number;
  valorUnitario: number;
  data: string;
  mes: number;
  ano: number;
}

export interface DemandaProjetada {
  codigoProduto: string;
  demandaMensal: number;
  demandaTrimestral: number;
  tendencia: 'crescente' | 'estavel' | 'decrescente';
  confiabilidade: number; // 0-1
}

export interface EstoqueExcedente {
  codigoProduto: string;
  descricao: string;
  estoqueAtual: number;
  demandaProjetada3Meses: number;
  quantidadeExcedente: number;
  valorExcedente: number;
  precoUnitario: number;
  categoria: string;
  diasCobertura: number;
}

export interface AnaliseEstoqueExcedente {
  totalItens: number;
  totalValorExcedente: number;
  itensExcedentes: EstoqueExcedente[];
  resumoPorCategoria: {
    categoria: string;
    valorExcedente: number;
    quantidadeItens: number;
  }[];
  dataAnalise: string;
  periodoAnalise: {
    inicio: string;
    fim: string;
  };
}

export interface ParametrosAnalise {
  mesesProjecao: number;
  considerarTendencia: boolean;
  filtrarCategoria?: string;
  estoqueMinimo?: number;
}

export interface ResultadoIA {
  sucesso: boolean;
  dados?: AnaliseEstoqueExcedente;
  erro?: string;
  tempoProcessamento: number;
}

// Tipos para algoritmos de machine learning
export interface DadosTreinamento {
  features: number[][];
  targets: number[];
  labels: string[];
}

export interface ModeloPredicao {
  tipo: 'linear' | 'polynomial' | 'exponential';
  acuracia: number;
  parametros: Record<string, unknown>;
}

export interface PredicaoVendas {
  codigoProduto: string;
  vendasPrevistas: number[];
  intervalosConfianca: {
    inferior: number[];
    superior: number[];
  };
  modelo: ModeloPredicao;
}