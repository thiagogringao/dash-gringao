import { NextRequest, NextResponse } from 'next/server'
import { AlgoritmoProjecaoDemanda } from '@/utils/algoritmo-projecao-demanda'
import { prisma } from '@/lib/prisma'
import { processMysqlResult } from '@/lib/serialization'
import type { ProdutoEstoque, VendaHistorica, AnaliseEstoqueExcedente } from '@/types/estoque-excedente'

// Função para buscar produtos de joias com estoque do banco de dados
async function buscarProdutosComEstoque(): Promise<ProdutoEstoque[]> {
  try {
    const produtos = await prisma.$queryRaw`
      SELECT 
        p.CODIGO_INTERNO as codigo,
        p.DESCRICAO as descricao,
        'Joias' as categoria,
        COALESCE(e.SALDO_ATUAL, 0) as estoqueAtual,
        COALESCE(e.ESTOQUE_MINIMO, 0) as estoqueMinimo,
        COALESCE(e.VALOR_VENDA, 0) as valorUnitario,
        COALESCE(e.CUSTO, 0) as custoUnitario
      FROM produtos p
      LEFT JOIN estoque e ON p.CODIGO_INTERNO = e.CODIGO_INTERNO AND e.COD_LOCAL = '001'
      WHERE e.SALDO_ATUAL > 0
        AND (
          p.DESCRICAO LIKE '%anel%' OR
          p.DESCRICAO LIKE '%colar%' OR
          p.DESCRICAO LIKE '%brinco%' OR
          p.DESCRICAO LIKE '%pulseira%' OR
          p.DESCRICAO LIKE '%corrente%' OR
          p.DESCRICAO LIKE '%ouro%' OR
          p.DESCRICAO LIKE '%prata%' OR
          p.DESCRICAO LIKE '%joia%' OR
          p.DESCRICAO LIKE '%aliança%' OR
          p.DESCRICAO LIKE '%pingente%' OR
          p.DESCRICAO LIKE '%bracelete%' OR
          p.DESCRICAO LIKE '%tornozeleira%'
        )
      ORDER BY e.SALDO_ATUAL DESC
      LIMIT 100
    `
    
    return processMysqlResult(produtos as unknown[]).map((produto: any) => ({
      codigoProduto: String(produto.codigo), // Converter para string
      descricao: produto.descricao || 'Produto sem descrição',
      categoria: produto.categoria || 'Joias',
      marca: 'Joias', // Marca padrão para joias
      precoVenda: Number(produto.valorUnitario) || 0,
      estoqueAtual: Number(produto.estoqueAtual) || 0,
      estoqueMinimo: Number(produto.estoqueMinimo) || 0
    }))
  } catch (error) {
    console.error('Erro ao buscar produtos:', error)
    return []
  }
}

// Função para buscar histórico de vendas de joias do banco de dados
async function buscarHistoricoVendas(mesesAtras: number = 6): Promise<VendaHistorica[]> {
  try {
    const dataInicio = new Date()
    dataInicio.setMonth(dataInicio.getMonth() - mesesAtras)
    
    const vendas = await prisma.$queryRaw`
      SELECT 
        v.CODIGO_PRODUTO as codigo,
        DATE(v.DATA) as data,
        SUM(v.QUANTIDADE) as quantidade,
        SUM(v.VALOR_SUBT) as valor
      FROM caixas_venda v
      INNER JOIN produtos p ON v.CODIGO_PRODUTO = p.CODIGO_INTERNO
      WHERE v.DATA >= ${dataInicio.toISOString().split('T')[0]}
        AND v.CODIGO_PRODUTO IS NOT NULL
        AND v.QUANTIDADE > 0
        AND (
          p.DESCRICAO LIKE '%anel%' OR
          p.DESCRICAO LIKE '%colar%' OR
          p.DESCRICAO LIKE '%brinco%' OR
          p.DESCRICAO LIKE '%pulseira%' OR
          p.DESCRICAO LIKE '%corrente%' OR
          p.DESCRICAO LIKE '%ouro%' OR
          p.DESCRICAO LIKE '%prata%' OR
          p.DESCRICAO LIKE '%joia%' OR
          p.DESCRICAO LIKE '%aliança%' OR
          p.DESCRICAO LIKE '%pingente%' OR
          p.DESCRICAO LIKE '%bracelete%' OR
          p.DESCRICAO LIKE '%tornozeleira%'
        )
      GROUP BY v.CODIGO_PRODUTO, DATE(v.DATA)
      ORDER BY v.DATA DESC
    `
    
    return processMysqlResult(vendas as unknown[]).map((venda: any) => {
      const dataVenda = new Date(venda.data);
      return {
        codigoProduto: String(venda.codigo), // Converter para string
        data: venda.data,
        quantidade: Number(venda.quantidade) || 0,
        valorUnitario: Number(venda.valor) || 0,
        mes: dataVenda.getMonth() + 1,
        ano: dataVenda.getFullYear()
      };
    })
  } catch (error) {
    console.error('Erro ao buscar histórico de vendas:', error)
    return []
  }
}



export async function GET(request: NextRequest) {
  const inicioProcessamento = Date.now();
  
  try {
    const { searchParams } = new URL(request.url)
    const meses = Number(searchParams.get('meses')) || 3
    const considerarTendencia = searchParams.get('tendencia') === 'true'

    console.log('Iniciando análise de estoque excedente...', { meses, considerarTendencia })

    // Validar parâmetros
    if (meses < 1 || meses > 12) {
      return NextResponse.json({
        sucesso: false,
        erro: 'Parâmetro meses deve estar entre 1 e 12',
        dados: null
      }, { status: 400 })
    }

    // Buscar dados dos produtos com estoque
    let produtos;
    try {
      produtos = await buscarProdutosComEstoque()
      console.log(`Produtos encontrados: ${produtos.length}`)
    } catch (error) {
      console.error('Erro ao buscar produtos:', error)
      return NextResponse.json({
        sucesso: false,
        erro: 'Erro ao acessar dados de produtos',
        dados: null
      }, { status: 500 })
    }

    if (!produtos || produtos.length === 0) {
      return NextResponse.json({
        sucesso: false,
        erro: 'Nenhum produto encontrado com estoque',
        dados: null
      }, { status: 404 })
    }

    // Buscar histórico de vendas
    let vendasHistoricas;
    try {
      vendasHistoricas = await buscarHistoricoVendas(meses)
      console.log(`Vendas históricas encontradas: ${vendasHistoricas.length}`)
    } catch (error) {
      console.error('Erro ao buscar vendas:', error)
      return NextResponse.json({
        sucesso: false,
        erro: 'Erro ao acessar histórico de vendas',
        dados: null
      }, { status: 500 })
    }

    // Se não há vendas históricas, retornar erro
    if (!vendasHistoricas || vendasHistoricas.length === 0) {
      return NextResponse.json({
        sucesso: false,
        erro: 'Não há dados históricos de vendas suficientes para análise',
        dados: null
      }, { status: 404 })
    }

    // Executar análise usando o algoritmo
    let resultado;
    try {
      const algoritmo = new AlgoritmoProjecaoDemanda()
      resultado = algoritmo.analisarEstoqueExcedente(
        produtos,
        vendasHistoricas,
        meses,
        { considerarTendencia }
      )
    } catch (error) {
      console.error('Erro no algoritmo de análise:', error)
      return NextResponse.json({
        sucesso: false,
        erro: `Erro na análise: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        dados: null
      }, { status: 500 })
    }

    const tempoProcessamento = Date.now() - inicioProcessamento;
    
    console.log('Análise concluída:', {
      totalItens: resultado.totalItens,
      valorExcedente: resultado.totalValorExcedente,
      tempoProcessamento
    })

    return NextResponse.json({
      sucesso: true,
      dados: resultado,
      tempoProcessamento
    })

  } catch (error) {
    const tempoProcessamento = Date.now() - inicioProcessamento;
    console.error('Erro geral na análise de estoque excedente:', error)
    return NextResponse.json({
      sucesso: false,
      erro: error instanceof Error ? error.message : 'Erro interno do servidor',
      dados: null,
      tempoProcessamento
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  
  try {
    const body = await request.json()
    const { 
      periodoMeses = 3, 
      categoria, 
      incluirProdutosEspecificos,
      configuracoes 
    } = body
    
    // Buscar dados reais do banco
    const [produtos, vendasHistoricas] = await Promise.all([
      buscarProdutosComEstoque(),
      buscarHistoricoVendas(Math.max(6, periodoMeses * 2)) // Buscar histórico suficiente
    ])
    
    if (produtos.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Nenhum produto com estoque encontrado',
        data: null
      })
    }
    
    // Filtrar produtos
    let produtosFiltrados = produtos
    
    if (categoria && categoria !== 'todas') {
      produtosFiltrados = produtosFiltrados.filter(p => 
        p.categoria.toLowerCase().includes(categoria.toLowerCase())
      )
    }
    
    if (incluirProdutosEspecificos && incluirProdutosEspecificos.length > 0) {
      produtosFiltrados = produtosFiltrados.filter(p => 
        incluirProdutosEspecificos.includes(p.codigoProduto)
      )
    }
    
    // Executar análise com configurações personalizadas
    const algoritmo = new AlgoritmoProjecaoDemanda()
    const resultado = algoritmo.analisarEstoqueExcedente(
      produtosFiltrados,
      vendasHistoricas,
      periodoMeses,
      configuracoes
    )
    
    const tempoProcessamento = Date.now() - startTime
    
    return NextResponse.json({
      success: true,
      data: resultado,
      metadata: {
        tempoProcessamento: `${tempoProcessamento}ms`,
        totalProdutos: produtosFiltrados.length,
        totalProdutosBase: produtos.length,
        periodoAnalise: `${periodoMeses} meses`,
        categoria: categoria || 'todas',
        configuracoes: configuracoes || 'padrão',
        historicoVendas: vendasHistoricas.length
      }
    })
    
  } catch (error) {
    console.error('Erro na análise POST de estoque excedente:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}