import { NextRequest, NextResponse } from 'next/server'
import { connectMongoDB } from '@/lib/mongodb'
import { cache } from '@/lib/cache'
import { createSafeJsonResponse } from '@/lib/serialization'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const dataBase = searchParams.get('data') || '2025-09-16' // Latest available data

    // Chave de cache
    const cacheKey = `vendas-comparativos-${dataBase}`
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return createSafeJsonResponse({
        ...cachedData,
        cached: true
      })
    }

    const db = await connectMongoDB()
    const collection = db.collection('vendas')

    // Parse da data base
    const dataAtual = new Date(dataBase)

    // Calcular datas de comparação
    const ontem = new Date(dataAtual)
    ontem.setDate(ontem.getDate() - 1)

    const mesPassado = new Date(dataAtual)
    mesPassado.setMonth(mesPassado.getMonth() - 1)

    const anoPassado = new Date(dataAtual)
    anoPassado.setFullYear(anoPassado.getFullYear() - 1)

    // Converter datas para strings de busca
    const dataAtualStr = dataAtual.toISOString().slice(0, 10)
    const ontemStr = ontem.toISOString().slice(0, 10)
    const mesPassadoStr = mesPassado.toISOString().slice(0, 10)
    const anoPassadoStr = anoPassado.toISOString().slice(0, 10)

    console.log('Buscando comparativos para:', {
      dataAtual: dataAtualStr,
      ontem: ontemStr,
      mesPassado: mesPassadoStr,
      anoPassado: anoPassadoStr
    })

    // Agregação para buscar todos os dados de uma vez
    const resultados = await collection.aggregate([
      {
        $facet: {
          // Vendas do dia atual
          hoje: [
            {
              $match: {
                _dateKey: dataAtualStr
              }
            },
            {
              $group: {
                _id: null,
                totalVendas: { $sum: { $ifNull: ['$VALOR_SUBT', 0] } },
                totalBoletas: { $sum: 1 },
                totalDescontos: { $sum: { $ifNull: ['$VALOR_DESCONTO', 0] } }
              }
            }
          ],

          // Vendas de ontem
          ontem: [
            {
              $match: {
                _dateKey: ontemStr
              }
            },
            {
              $group: {
                _id: null,
                totalVendas: { $sum: { $ifNull: ['$VALOR_SUBT', 0] } },
                totalBoletas: { $sum: 1 }
              }
            }
          ],

          // Vendas do mesmo dia do mês passado
          mesPassado: [
            {
              $match: {
                _dateKey: mesPassadoStr
              }
            },
            {
              $group: {
                _id: null,
                totalVendas: { $sum: { $ifNull: ['$VALOR_SUBT', 0] } },
                totalBoletas: { $sum: 1 }
              }
            }
          ],

          // Vendas do mesmo dia do ano passado
          anoPassado: [
            {
              $match: {
                _dateKey: anoPassadoStr
              }
            },
            {
              $group: {
                _id: null,
                totalVendas: { $sum: { $ifNull: ['$VALOR_SUBT', 0] } },
                totalBoletas: { $sum: 1 }
              }
            }
          ]
        }
      }
    ]).toArray()

    const dados = resultados[0]

    // Extrair dados com fallback para zero
    const hojeData = dados.hoje[0] || { totalVendas: 0, totalBoletas: 0, totalDescontos: 0 }
    const ontemData = dados.ontem[0] || { totalVendas: 0, totalBoletas: 0 }
    const mesPassadoData = dados.mesPassado[0] || { totalVendas: 0, totalBoletas: 0 }
    const anoPassadoData = dados.anoPassado[0] || { totalVendas: 0, totalBoletas: 0 }

    // Calcular percentuais de crescimento
    const calcularCrescimento = (atual: number, anterior: number): number => {
      if (anterior === 0) return atual > 0 ? 100 : 0
      return ((atual - anterior) / anterior) * 100
    }

    const crescimentoDiario = calcularCrescimento(hojeData.totalVendas, ontemData.totalVendas)
    const crescimentoMensal = calcularCrescimento(hojeData.totalVendas, mesPassadoData.totalVendas)
    const crescimentoAnual = calcularCrescimento(hojeData.totalVendas, anoPassadoData.totalVendas)

    // Calcular ticket médio
    const ticketMedioHoje = hojeData.totalBoletas > 0 ? hojeData.totalVendas / hojeData.totalBoletas : 0
    const ticketMedioOntem = ontemData.totalBoletas > 0 ? ontemData.totalVendas / ontemData.totalBoletas : 0

    const resultado = {
      data: dataAtualStr,

      // Métricas principais do dia
      vendas: {
        totalVendas: hojeData.totalVendas,
        quantidadeVendas: hojeData.totalBoletas,
        ticketMedio: ticketMedioHoje,
        totalDescontos: hojeData.totalDescontos || 0,
        margemLucro: 0 // TODO: calcular se dados de custo estiverem disponíveis
      },

      // Comparativos
      comparativos: {
        crescimentoDiario: {
          percentual: crescimentoDiario,
          valorOntem: ontemData.totalVendas,
          diferenca: hojeData.totalVendas - ontemData.totalVendas
        },
        crescimentoMensal: {
          percentual: crescimentoMensal,
          valorMesPassado: mesPassadoData.totalVendas,
          diferenca: hojeData.totalVendas - mesPassadoData.totalVendas,
          dataMesPassado: mesPassadoStr
        },
        crescimentoAnual: {
          percentual: crescimentoAnual,
          valorAnoPassado: anoPassadoData.totalVendas,
          diferenca: hojeData.totalVendas - anoPassadoData.totalVendas,
          dataAnoPassado: anoPassadoStr
        }
      },

      // Dados brutos para debug
      debug: {
        hojeData,
        ontemData,
        mesPassadoData,
        anoPassadoData,
        datas: {
          hoje: dataAtualStr,
          ontem: ontemStr,
          mesPassado: mesPassadoStr,
          anoPassado: anoPassadoStr
        }
      }
    }

    const fullResult = {
      success: true,
      ...resultado,
      source: 'MongoDB',
      timestamp: new Date().toISOString()
    }

    // Cache por 5 minutos
    cache.set(cacheKey, fullResult, 5)

    return createSafeJsonResponse({
      ...fullResult,
      cached: false
    })

  } catch (error) {
    console.error('Erro ao buscar comparativos de vendas:', error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}