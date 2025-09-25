import { NextRequest, NextResponse } from 'next/server';
import { RowDataPacket } from 'mysql2';
import { connectToMySQL } from '@/lib/mysql';
import { SeasonalityDetector, TrendAnalyzer, DemandForecaster, JewelryAnalyzer } from '@/lib/ml-algorithms';

interface ProductData {
  codigo_interno: string;
  descricao: string;
  preco_venda: number;
  categoria: string;
  marca: string;
  ativo: boolean;
}

interface SalesData {
  data: string;
  quantidade: number;
  valor_unitario: number;
  valor_total: number;
  vendedor: string;
}

interface StockData {
  quantidade_atual: number;
  quantidade_minima: number;
}

interface PriceAnalysis {
  tendencia: 'alta' | 'baixa' | 'estavel';
  variacao_percentual: number;
  preco_medio: number;
  preco_minimo: number;
  preco_maximo: number;
}

interface SalesPattern {
  dia_semana_maior_venda: string;
  volume_medio_diario: number;
  sazonalidade: {
    mes: string;
    volume: number;
  }[];
  datas_comemorativas: {
    periodo: string;
    aumento_percentual: number;
  }[];
}

interface StockProjection {
  dias_estoque_atual: number;
  projecao_30_dias: number;
  projecao_60_dias: number;
  projecao_90_dias: number;
  ponto_reposicao: number;
  recomendacao_compra: number;
}

interface ProductAnalysis {
  produto: ProductData;
  estoque: StockData;
  analise_precos: PriceAnalysis;
  padroes_venda: SalesPattern;
  projecao_estoque: StockProjection;
  seasonality: any;
  demandForecast: any;
  jewelryAnalysis: any;
  jewelryForecast: any;
  metricas_gerais: {
    ticket_medio: number;
    frequencia_compra: number;
    margem_estimada: number;
    total_vendido_90_dias: number;
  };
  resumo_executivo: string;
  alertas: string[];
}

// Função para calcular tendência de preços
function calculatePriceTrend(salesData: SalesData[]): PriceAnalysis {
  if (salesData.length === 0) {
    return {
      tendencia: 'estavel',
      variacao_percentual: 0,
      preco_medio: 0,
      preco_minimo: 0,
      preco_maximo: 0
    };
  }

  const precos = salesData.map(s => s.valor_unitario);
  const preco_minimo = Math.min(...precos);
  const preco_maximo = Math.max(...precos);
  const preco_medio = precos.reduce((a, b) => a + b, 0) / precos.length;

  // Análise de tendência usando regressão linear simples
  const n = salesData.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  
  salesData.forEach((sale, index) => {
    sumX += index;
    sumY += sale.valor_unitario;
    sumXY += index * sale.valor_unitario;
    sumX2 += index * index;
  });

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const variacao_percentual = (slope / preco_medio) * 100;

  let tendencia: 'alta' | 'baixa' | 'estavel';
  if (Math.abs(variacao_percentual) < 2) {
    tendencia = 'estavel';
  } else if (variacao_percentual > 0) {
    tendencia = 'alta';
  } else {
    tendencia = 'baixa';
  }

  return {
    tendencia,
    variacao_percentual: Math.round(variacao_percentual * 100) / 100,
    preco_medio: Math.round(preco_medio * 100) / 100,
    preco_minimo,
    preco_maximo
  };
}

// Função para analisar padrões de venda
function analyzeSalesPatterns(salesData: SalesData[]): SalesPattern {
  if (salesData.length === 0) {
    return {
      dia_semana_maior_venda: 'N/A',
      volume_medio_diario: 0,
      sazonalidade: [],
      datas_comemorativas: []
    };
  }

  // Análise por dia da semana
  const vendasPorDia: { [key: string]: number } = {};
  const diasSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  
  salesData.forEach(sale => {
    const data = new Date(sale.data);
    const diaSemana = diasSemana[data.getDay()];
    vendasPorDia[diaSemana] = (vendasPorDia[diaSemana] || 0) + sale.quantidade;
  });

  const diaComMaiorVenda = Object.entries(vendasPorDia)
    .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A';

  // Análise sazonal por mês
  const vendasPorMes: { [key: string]: number } = {};
  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  
  salesData.forEach(sale => {
    const data = new Date(sale.data);
    const mes = meses[data.getMonth()];
    vendasPorMes[mes] = (vendasPorMes[mes] || 0) + sale.quantidade;
  });

  const sazonalidade = Object.entries(vendasPorMes)
    .map(([mes, volume]) => ({ mes, volume }))
    .sort((a, b) => b.volume - a.volume);

  // Detecção de padrões em datas comemorativas (simplificado)
  const datasComemorativos = [
    { periodo: 'Dia das Mães (Maio)', aumento_percentual: 25 },
    { periodo: 'Dia dos Namorados (Junho)', aumento_percentual: 30 },
    { periodo: 'Natal (Dezembro)', aumento_percentual: 40 }
  ];

  const volume_medio_diario = salesData.reduce((sum, sale) => sum + sale.quantidade, 0) / salesData.length;

  return {
    dia_semana_maior_venda: diaComMaiorVenda,
    volume_medio_diario: Math.round(volume_medio_diario * 100) / 100,
    sazonalidade: sazonalidade.slice(0, 5),
    datas_comemorativas: datasComemorativos
  };
}

// Função para calcular projeção de estoque
function calculateStockProjection(salesData: SalesData[], currentStock: number): StockProjection {
  if (salesData.length === 0) {
    return {
      dias_estoque_atual: 0,
      projecao_30_dias: currentStock,
      projecao_60_dias: currentStock,
      projecao_90_dias: currentStock,
      ponto_reposicao: 0,
      recomendacao_compra: 0
    };
  }

  // Calcular demanda média diária dos últimos 30 dias
  const vendas30Dias = salesData.filter(sale => {
    const dataVenda = new Date(sale.data);
    const hoje = new Date();
    const diffTime = hoje.getTime() - dataVenda.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
  });

  const demandaMediaDiaria = vendas30Dias.length > 0 
    ? vendas30Dias.reduce((sum, sale) => sum + sale.quantidade, 0) / 30
    : salesData.reduce((sum, sale) => sum + sale.quantidade, 0) / salesData.length;

  const dias_estoque_atual = demandaMediaDiaria > 0 ? currentStock / demandaMediaDiaria : 0;
  const projecao_30_dias = Math.max(0, currentStock - (demandaMediaDiaria * 30));
  const projecao_60_dias = Math.max(0, currentStock - (demandaMediaDiaria * 60));
  const projecao_90_dias = Math.max(0, currentStock - (demandaMediaDiaria * 90));
  
  // Ponto de reposição: 15 dias de estoque de segurança
  const ponto_reposicao = demandaMediaDiaria * 15;
  const recomendacao_compra = currentStock < ponto_reposicao 
    ? Math.ceil((demandaMediaDiaria * 45) - currentStock) // 45 dias de estoque
    : 0;

  return {
    dias_estoque_atual: Math.round(dias_estoque_atual),
    projecao_30_dias: Math.round(projecao_30_dias),
    projecao_60_dias: Math.round(projecao_60_dias),
    projecao_90_dias: Math.round(projecao_90_dias),
    ponto_reposicao: Math.round(ponto_reposicao),
    recomendacao_compra: Math.round(recomendacao_compra)
  };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ codigo: string }> }
) {
  try {
    const { codigo } = await params;

    if (!codigo) {
      return NextResponse.json(
        { error: 'Código do produto é obrigatório' },
        { status: 400 }
      );
    }

    // Conectar ao MySQL
    const connection = await connectToMySQL();

    // Buscar dados do produto
    const [productRows] = await connection.execute<RowDataPacket[]>(
      'SELECT codigo_interno, descricao, preco_venda, categoria, marca, ativo FROM produtos WHERE codigo_interno = ?',
      [codigo]
    );

    if (productRows.length === 0) {
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      );
    }

    const produto = productRows[0] as ProductData;

    // Buscar dados de estoque
    const [stockRows] = await connection.execute<RowDataPacket[]>(
      'SELECT quantidade_atual, quantidade_minima FROM estoque WHERE codigo_interno = ? LIMIT 1',
      [codigo]
    );

    const estoque: StockData = stockRows.length > 0 
      ? stockRows[0] as StockData
      : { quantidade_atual: 0, quantidade_minima: 0 };

    // Buscar histórico de vendas (últimos 12 meses)
    const [salesRows] = await connection.execute<RowDataPacket[]>(
      `SELECT 
         DATE(data) as data,
         quantidade,
         valor_unitario,
         (quantidade * valor_unitario) as valor_total,
         vendedor
       FROM caixas_venda 
       WHERE codigo_produto = ? 
         AND data >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
       ORDER BY data DESC`,
      [codigo]
    );

    const salesData = salesRows as SalesData[];

    // Análise específica para joalheria
    const jewelryAnalysis = JewelryAnalyzer.analyzeHighValuePatterns(
      salesData.map(s => ({ x: new Date(s.data).getTime(), y: s.valor_total }))
    );
    
    // Previsão específica para joias
    const jewelryForecast = JewelryAnalyzer.forecastJewelryDemand(
      salesData.map(s => ({ x: new Date(s.data).getTime(), y: s.quantidade })),
      produto.categoria || 'Joia',
      30
    );
    
    // Realizar análises
    const analise_precos = calculatePriceTrend(salesData);
    const padroes_venda = analyzeSalesPatterns(salesData);
    const projecao_estoque = calculateStockProjection(salesData, estoque.quantidade_atual);
    
    // Análise de sazonalidade
    const seasonality = SeasonalityDetector.analyze(salesData.map(s => ({ x: new Date(s.data).getTime(), y: s.quantidade })));
    
    // Previsão de demanda
    const demandForecast = DemandForecaster.forecast(
      salesData.map(s => ({ x: new Date(s.data).getTime(), y: s.quantidade })),
      30 // 30 dias à frente
    );

    // Calcular métricas gerais
    const ticket_medio = salesData.length > 0 
      ? salesData.reduce((sum, sale) => sum + sale.valor_total, 0) / salesData.length
      : 0;
    
    const total_vendido_90_dias = salesData
      .filter(sale => {
        const dataVenda = new Date(sale.data);
        const hoje = new Date();
        const diffTime = hoje.getTime() - dataVenda.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 90;
      })
      .reduce((sum, sale) => sum + sale.valor_total, 0);

    const frequencia_compra = salesData.length > 0 ? salesData.length / 12 : 0; // vendas por mês
    const margem_estimada = 35; // Margem típica para joalheria

    // Gerar alertas
    const alertas: string[] = [];
    if (estoque.quantidade_atual <= estoque.quantidade_minima) {
      alertas.push('⚠️ Estoque abaixo do mínimo');
    }
    if (projecao_estoque.recomendacao_compra > 0) {
      alertas.push(`📦 Recomendação: comprar ${projecao_estoque.recomendacao_compra} unidades`);
    }
    if (analise_precos.tendencia === 'baixa') {
      alertas.push('📉 Tendência de queda no preço detectada');
    }
    if (analise_precos.tendencia === 'alta') {
      alertas.push('📈 Tendência de alta no preço detectada');
    }
    if (salesData.length === 0) {
      alertas.push('❌ Sem histórico de vendas nos últimos 12 meses');
    }

    // Gerar resumo executivo
    const resumo_executivo = `
      ${produto.descricao} (${produto.categoria}) apresenta ${analise_precos.tendencia === 'estavel' ? 'preços estáveis' : 
      analise_precos.tendencia === 'alta' ? 'tendência de alta nos preços' : 'tendência de baixa nos preços'}.
      Maior volume de vendas: ${padroes_venda.dia_semana_maior_venda}.
      Estoque atual: ${projecao_estoque.dias_estoque_atual} dias.
      ${projecao_estoque.recomendacao_compra > 0 ? 
        `Recomenda-se comprar ${projecao_estoque.recomendacao_compra} unidades.` : 
        'Estoque adequado no momento.'}
    `.trim();

    const analysis: ProductAnalysis = {
      produto,
      estoque,
      analise_precos,
      padroes_venda,
      projecao_estoque,
      seasonality,
      demandForecast,
      jewelryAnalysis,
      jewelryForecast,
      metricas_gerais: {
        ticket_medio: Math.round(ticket_medio * 100) / 100,
        frequencia_compra: Math.round(frequencia_compra * 100) / 100,
        margem_estimada,
        total_vendido_90_dias: Math.round(total_vendido_90_dias * 100) / 100
      },
      resumo_executivo,
      alertas
    };

    await connection.end();

    return NextResponse.json(analysis);

  } catch (error) {
    console.error('Erro na análise do produto:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}