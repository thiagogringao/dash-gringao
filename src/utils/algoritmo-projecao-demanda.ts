import {
  VendaHistorica,
  DemandaProjetada,
  ProdutoEstoque,
  EstoqueExcedente,
  AnaliseEstoqueExcedente,
  ParametrosAnalise
} from '../types/estoque-excedente';
import { BrazilianTemporalAnalyzer, ProductAnalyzer, ProductData } from '../lib/ml-algorithms';

/**
 * Classe para análise e projeção de demanda usando algoritmos de machine learning
 */
export class AlgoritmoProjecaoDemanda {
  private readonly PESO_TENDENCIA = 0.3;
  private readonly PESO_SAZONALIDADE = 0.4;
  private readonly PESO_MEDIA_MOVEL = 0.3;
  private readonly temporalAnalyzer = new BrazilianTemporalAnalyzer();
  private readonly productAnalyzer = new ProductAnalyzer();
  
  /**
   * Calcula a média móvel ponderada para suavizar dados históricos
   */
  private calcularMediaMovelPonderada(vendas: number[], pesos: number[]): number {
    if (vendas.length !== pesos.length || vendas.length === 0) return 0;
    
    const somaVendasPonderadas = vendas.reduce((acc, venda, index) => 
      acc + (venda * pesos[index]), 0
    );
    const somaPesos = pesos.reduce((acc, peso) => acc + peso, 0);
    
    return somaPesos > 0 ? somaVendasPonderadas / somaPesos : 0;
  }

  /**
   * Detecta tendência nas vendas usando regressão linear simples
   */
  private detectarTendencia(vendas: number[]): 'crescente' | 'estavel' | 'decrescente' {
    if (vendas.length < 3) return 'estavel';
    
    const n = vendas.length;
    const x = Array.from({ length: n }, (_, i) => i + 1);
    const y = vendas;
    
    // Cálculo da regressão linear: y = ax + b
    const somaX = x.reduce((acc, val) => acc + val, 0);
    const somaY = y.reduce((acc, val) => acc + val, 0);
    const somaXY = x.reduce((acc, val, i) => acc + (val * y[i]), 0);
    const somaX2 = x.reduce((acc, val) => acc + (val * val), 0);
    
    const a = (n * somaXY - somaX * somaY) / (n * somaX2 - somaX * somaX);
    
    if (a > 0.1) return 'crescente';
    if (a < -0.1) return 'decrescente';
    return 'estavel';
  }

  /**
   * Calcula a sazonalidade baseada em padrões mensais
   */
  private calcularSazonalidade(vendasPorMes: Map<number, number[]>): Map<number, number> {
    const fatoresSazonais = new Map<number, number>();
    
    // Calcula média geral
    let totalVendas = 0;
    let totalMeses = 0;
    
    vendasPorMes.forEach((vendas) => {
      totalVendas += vendas.reduce((acc, val) => acc + val, 0);
      totalMeses += vendas.length;
    });
    
    const mediaGeral = totalMeses > 0 ? totalVendas / totalMeses : 0;
    
    // Calcula fator sazonal para cada mês
    for (let mes = 1; mes <= 12; mes++) {
      const vendasMes = vendasPorMes.get(mes) || [];
      if (vendasMes.length > 0) {
        const mediaMes = vendasMes.reduce((acc, val) => acc + val, 0) / vendasMes.length;
        fatoresSazonais.set(mes, mediaGeral > 0 ? mediaMes / mediaGeral : 1);
      } else {
        fatoresSazonais.set(mes, 1);
      }
    }
    
    return fatoresSazonais;
  }

  /**
   * Projeta a demanda futura baseada no histórico de vendas com análises temporais e de produtos
   */
  public projetarDemanda(
    vendasHistoricas: VendaHistorica[],
    mesesProjecao: number = 3
  ): DemandaProjetada[] {
    const demandaProjetada: DemandaProjetada[] = [];
    
    // Agrupa vendas por produto
    const vendasPorProduto = new Map<string, VendaHistorica[]>();
    vendasHistoricas.forEach(venda => {
      if (!vendasPorProduto.has(venda.codigoProduto)) {
        vendasPorProduto.set(venda.codigoProduto, []);
      }
      vendasPorProduto.get(venda.codigoProduto)!.push(venda);
    });
    
    vendasPorProduto.forEach((vendas, codigoProduto) => {
      // Ordena vendas por data
      vendas.sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
      
      // Agrupa vendas por mês
      const vendasMensais = new Map<string, number>();
      const vendasPorMes = new Map<number, number[]>();
      
      vendas.forEach(venda => {
        const chaveAnoMes = `${venda.ano}-${venda.mes.toString().padStart(2, '0')}`;
        vendasMensais.set(chaveAnoMes, (vendasMensais.get(chaveAnoMes) || 0) + venda.quantidade);
        
        if (!vendasPorMes.has(venda.mes)) {
          vendasPorMes.set(venda.mes, []);
        }
        vendasPorMes.get(venda.mes)!.push(venda.quantidade);
      });
      
      // Converte para array ordenado
      const vendasArray = Array.from(vendasMensais.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([, quantidade]) => quantidade);
      
      if (vendasArray.length === 0) {
        demandaProjetada.push({
          codigoProduto,
          demandaMensal: 0,
          demandaTrimestral: 0,
          tendencia: 'estavel',
          confiabilidade: 0
        });
        return;
      }
      
      // Calcula sazonalidade
      const fatoresSazonais = this.calcularSazonalidade(vendasPorMes);
      
      // Detecta tendência
      const tendencia = this.detectarTendencia(vendasArray);
      
      // Calcula demanda base usando média móvel ponderada
      const pesos = vendasArray.map((_, index) => Math.pow(0.9, vendasArray.length - index - 1));
      const demandaBase = this.calcularMediaMovelPonderada(vendasArray, pesos);
      
      // Aplica fator de tendência
      let fatorTendencia = 1;
      if (tendencia === 'crescente') fatorTendencia = 1.1;
      if (tendencia === 'decrescente') fatorTendencia = 0.9;
      
      // Calcula demanda mensal projetada
      const demandaMensal = demandaBase * fatorTendencia;
      
      // Aplica sazonalidade para projeção trimestral
      const mesAtual = new Date().getMonth() + 1;
      let demandaTrimestral = 0;
      
      for (let i = 0; i < mesesProjecao; i++) {
        const mesProjecao = ((mesAtual + i - 1) % 12) + 1;
        const fatorSazonal = fatoresSazonais.get(mesProjecao) || 1;
        demandaTrimestral += demandaMensal * fatorSazonal;
      }
      
      // Calcula confiabilidade baseada na quantidade de dados
      const confiabilidade = Math.min(vendasArray.length / 12, 1); // Máximo 1 ano de dados
      
      demandaProjetada.push({
        codigoProduto,
        demandaMensal,
        demandaTrimestral,
        tendencia,
        confiabilidade
      });
    });
    
    return demandaProjetada;
  }

  /**
   * Análise temporal avançada com feriados e padrões cíclicos brasileiros
   */
  public analisarPadroesTemporais(vendasHistoricas: VendaHistorica[]) {
    const dataPoints = vendasHistoricas.map(venda => ({
      date: new Date(venda.data),
      value: venda.quantidade * (venda.valorUnitario || 0),
      category: 'Geral'
    }));

    // Converter dataPoints para o formato esperado
    const convertedDataPoints = dataPoints.map(point => ({
      x: point.date.getTime(),
      y: point.value
    }));

    // Análise de impacto de feriados
    const holidayImpact = BrazilianTemporalAnalyzer.analyzeHolidayImpact(convertedDataPoints);

    // Análise de padrões cíclicos
    const cyclicalPatterns = BrazilianTemporalAnalyzer.analyzeCyclicalPatterns(convertedDataPoints);
    
    // Recomendações temporais
    const temporalRecommendations = holidayImpact.recommendations.concat(
      cyclicalPatterns.recommendations
    );

    return {
      holidayImpact,
      cyclicalPatterns,
      recommendations: temporalRecommendations
    };
  }

  /**
   * Análise de desempenho e correlação de produtos
   */
  public analisarDesempenhoProdutos(produtos: ProdutoEstoque[], vendasHistoricas: VendaHistorica[]) {
    // Converter dados para formato ProductData
    const productData: ProductData[] = produtos.map(produto => {
      const vendasProduto = vendasHistoricas.filter(v => v.codigoProduto === produto.codigoProduto);
      
      return {
        codigo: produto.codigoProduto,
        descricao: produto.descricao,
        categoria: 'Geral',
        precoVenda: produto.precoVenda,
        vendas: vendasProduto.map(v => ({
          data: new Date(v.ano, v.mes - 1, 1),
          quantidade: v.quantidade,
          valor: v.valorUnitario || produto.precoVenda
        })),
        estoque: produto.estoqueAtual,
        custoUnitario: produto.precoVenda * 0.7 // Estimativa
      };
    });

    // Análise de desempenho
    const performanceAnalysis = ProductAnalyzer.categorizeProductPerformance(productData);
    
    // Criar dados de vendas simulados para análise de correlação
    const salesData = vendasHistoricas.map(venda => ({
      produtosCodigos: [venda.codigoProduto],
      data: new Date(venda.ano, venda.mes - 1, 1),
      valor: venda.valorUnitario || 0
    }));

    // Análise de correlação
    const correlationAnalysis = ProductAnalyzer.analyzeProductCorrelations(salesData, productData);

    return {
      performance: performanceAnalysis,
      correlations: correlationAnalysis
    };
  }

  /**
   * Calcula estoque excedente baseado na demanda projetada
   */
  public calcularEstoqueExcedente(
    produtos: ProdutoEstoque[],
    demandaProjetada: DemandaProjetada[],
    parametros: ParametrosAnalise = { mesesProjecao: 3, considerarTendencia: true }
  ): AnaliseEstoqueExcedente {
    const itensExcedentes: EstoqueExcedente[] = [];
    const resumoPorCategoria = new Map<string, { valorExcedente: number; quantidadeItens: number }>();
    
    produtos.forEach(produto => {
      // Filtra apenas produtos com estoque positivo
      if (produto.estoqueAtual <= 0) return;
      
      // Encontra demanda projetada para o produto
      const demanda = demandaProjetada.find(d => d.codigoProduto === produto.codigoProduto);
      if (!demanda) return;
      
      // Calcula demanda para o período especificado
      const demandaPeriodo = parametros.mesesProjecao === 3 
        ? demanda.demandaTrimestral 
        : demanda.demandaMensal * parametros.mesesProjecao;
      
      // Considera estoque de segurança (mínimo)
      const estoqueNecessario = Math.max(demandaPeriodo, produto.estoqueMinimo);
      
      // Calcula excedente
      const quantidadeExcedente = Math.max(0, produto.estoqueAtual - estoqueNecessario);
      
      if (quantidadeExcedente > 0) {
        const valorExcedente = quantidadeExcedente * produto.precoVenda;
        const diasCobertura = demanda.demandaMensal > 0 
          ? (produto.estoqueAtual / demanda.demandaMensal) * 30 
          : 999;
        
        itensExcedentes.push({
          codigoProduto: produto.codigoProduto,
          descricao: produto.descricao,
          estoqueAtual: produto.estoqueAtual,
          demandaProjetada3Meses: demandaPeriodo,
          quantidadeExcedente,
          valorExcedente,
          precoUnitario: produto.precoVenda,
          categoria: produto.categoria,
          diasCobertura
        });
        
        // Atualiza resumo por categoria
        const resumoCategoria = resumoPorCategoria.get(produto.categoria) || 
          { valorExcedente: 0, quantidadeItens: 0 };
        resumoCategoria.valorExcedente += valorExcedente;
        resumoCategoria.quantidadeItens += 1;
        resumoPorCategoria.set(produto.categoria, resumoCategoria);
      }
    });
    
    // Ordena por valor excedente (maior primeiro)
    itensExcedentes.sort((a, b) => b.valorExcedente - a.valorExcedente);
    
    const totalValorExcedente = itensExcedentes.reduce((acc, item) => acc + item.valorExcedente, 0);
    
    const dataAtual = new Date();
    const dataFim = new Date(dataAtual);
    dataFim.setMonth(dataFim.getMonth() + parametros.mesesProjecao);
    
    return {
      totalItens: itensExcedentes.length,
      totalValorExcedente,
      itensExcedentes,
      resumoPorCategoria: Array.from(resumoPorCategoria.entries()).map(([categoria, dados]) => ({
        categoria,
        valorExcedente: dados.valorExcedente,
        quantidadeItens: dados.quantidadeItens
      })),
      dataAnalise: dataAtual.toISOString(),
      periodoAnalise: {
        inicio: dataAtual.toISOString().split('T')[0],
        fim: dataFim.toISOString().split('T')[0]
      }
    };
  }

  /**
   * Análise preditiva completa com temporal e produtos
   */
  public executarAnalisePredicaoCompleta(
    produtos: ProdutoEstoque[],
    vendasHistoricas: VendaHistorica[],
    parametros: ParametrosAnalise = { mesesProjecao: 3, considerarTendencia: true }
  ) {
    // Análise temporal
    const analiseTemporalResult = this.analisarPadroesTemporais(vendasHistoricas);
    
    // Análise de produtos
    const analiseProdutosResult = this.analisarDesempenhoProdutos(produtos, vendasHistoricas);
    
    // Projeção de demanda tradicional
    const demandaProjetada = this.projetarDemanda(vendasHistoricas, parametros.mesesProjecao);
    
    // Análise de estoque excedente
    const analiseEstoque = this.calcularEstoqueExcedente(produtos, demandaProjetada, parametros);

    return {
      analiseEstoque,
      analiseTemporal: analiseTemporalResult,
      analiseProdutos: analiseProdutosResult,
      demandaProjetada
    };
  }

  /**
   * Função principal que executa toda a análise de estoque excedente
   */
  public async executarAnaliseCompleta(
    produtos: ProdutoEstoque[],
    vendasHistoricas: VendaHistorica[],
    parametros: ParametrosAnalise = { mesesProjecao: 3, considerarTendencia: true }
  ): Promise<AnaliseEstoqueExcedente> {
    // Validações de entrada
    this.validarEntradas(produtos, vendasHistoricas, parametros.mesesProjecao)
    try {
      // Projeta demanda baseada em dados históricos
      const demandaProjetada = this.projetarDemanda(vendasHistoricas, parametros.mesesProjecao);
      
      // Calcula estoque excedente
      const analise = this.calcularEstoqueExcedente(produtos, demandaProjetada, parametros);
      
      // Validação final dos resultados
      this.validarResultados(analise.itensExcedentes, analise.totalValorExcedente)
      
      return analise;
    } catch (error) {
      throw new Error(`Erro na análise de estoque excedente: ${error}`);
    }
  }
  
  private validarEntradas(
    produtos: ProdutoEstoque[],
    vendasHistoricas: VendaHistorica[],
    mesesProjecao: number
  ): void {
    if (!produtos || !Array.isArray(produtos)) {
      throw new Error('Lista de produtos inválida ou não fornecida')
    }
    
    if (produtos.length === 0) {
      throw new Error('Nenhum produto fornecido para análise')
    }
    
    if (!vendasHistoricas || !Array.isArray(vendasHistoricas)) {
      throw new Error('Histórico de vendas inválido ou não fornecido')
    }
    
    if (vendasHistoricas.length === 0) {
      throw new Error('Nenhum histórico de vendas fornecido para análise')
    }
    
    if (!Number.isInteger(mesesProjecao) || mesesProjecao < 1 || mesesProjecao > 12) {
      throw new Error('Período de projeção deve ser um número inteiro entre 1 e 12 meses')
    }
    
    // Validar estrutura dos produtos
    produtos.forEach((produto, index) => {
      if (!produto.codigoProduto || typeof produto.codigoProduto !== 'string') {
        throw new Error(`Produto ${index + 1}: código inválido`)
      }
      
      if (!produto.descricao || typeof produto.descricao !== 'string') {
        throw new Error(`Produto ${produto.codigoProduto}: descrição inválida`)
      }
      
      if (typeof produto.estoqueAtual !== 'number' || produto.estoqueAtual < 0) {
        throw new Error(`Produto ${produto.codigoProduto}: estoque atual inválido`)
      }
      
      if (typeof produto.precoVenda !== 'number' || produto.precoVenda <= 0) {
        throw new Error(`Produto ${produto.codigoProduto}: preço unitário inválido`)
      }
    })
    
    // Validar estrutura das vendas
    vendasHistoricas.forEach((venda, index) => {
      if (!venda.codigoProduto || typeof venda.codigoProduto !== 'string') {
        throw new Error(`Venda ${index + 1}: código do produto inválido`)
      }
      
      if (typeof venda.quantidade !== 'number' || venda.quantidade <= 0) {
        throw new Error(`Venda ${index + 1}: quantidade inválida`)
      }
      
      if (!venda.data || (typeof venda.data !== 'string' && typeof venda.data !== 'object')) {
        throw new Error(`Venda ${index + 1}: data inválida`)
      }
    })
  }
  
  private validarResultados(
    itensExcedentes: EstoqueExcedente[],
    valorTotalExcedente: number
  ): void {
    if (!Array.isArray(itensExcedentes)) {
      throw new Error('Erro interno: resultado de itens excedentes inválido')
    }
    
    if (typeof valorTotalExcedente !== 'number' || valorTotalExcedente < 0) {
      throw new Error('Erro interno: valor total excedente inválido')
    }
    
    // Verificar consistência dos dados
    const valorCalculado = itensExcedentes.reduce((total, item) => total + item.valorExcedente, 0)
    const diferenca = Math.abs(valorCalculado - valorTotalExcedente)
    
    if (diferenca > 0.01) { // Tolerância para arredondamentos
      throw new Error('Erro interno: inconsistência nos cálculos de valor excedente')
    }
  }

  /**
   * Método público para análise de estoque excedente (compatibilidade com API)
   */
  public analisarEstoqueExcedente(
    produtos: ProdutoEstoque[],
    vendasHistoricas: VendaHistorica[],
    mesesProjecao: number = 3,
    configuracoes?: { considerarTendencia?: boolean }
  ): AnaliseEstoqueExcedente {
    try {
      // Validações de entrada
      this.validarEntradas(produtos, vendasHistoricas, mesesProjecao);
      
      // Projeta demanda baseada em dados históricos
      const demandaProjetada = this.projetarDemanda(vendasHistoricas, mesesProjecao);
      
      // Calcula estoque excedente
      const parametros: ParametrosAnalise = {
        mesesProjecao,
        considerarTendencia: configuracoes?.considerarTendencia ?? true
      };
      
      const analise = this.calcularEstoqueExcedente(produtos, demandaProjetada, parametros);
      
      // Validação final dos resultados
      this.validarResultados(analise.itensExcedentes, analise.totalValorExcedente);
      
      return analise;
    } catch (error) {
      console.error('Erro na análise de estoque excedente:', error);
      throw new Error(`Erro na análise de estoque excedente: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }
}

// Instância singleton para uso global
export const algoritmoProjecao = new AlgoritmoProjecaoDemanda();