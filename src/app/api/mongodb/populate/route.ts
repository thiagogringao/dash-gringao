import { NextRequest, NextResponse } from 'next/server'
import { MongoDBPopulator } from '@/scripts/populate-mongodb'

export async function POST(request: NextRequest) {
  try {
    const { collections = ['produtos', 'clientes', 'vendas'] } = await request.json()

    const populator = new MongoDBPopulator()

    // Stream de resposta para progresso em tempo real
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        try {
          controller.enqueue(encoder.encode(`data: {"type": "start", "message": "Iniciando população do MongoDB..."}\n\n`))

          if (collections.includes('produtos')) {
            controller.enqueue(encoder.encode(`data: {"type": "progress", "message": "Populando produtos..."}\n\n`))
            const produtosCount = await populator.populateProdutos()
            controller.enqueue(encoder.encode(`data: {"type": "success", "message": "Produtos: ${produtosCount.toLocaleString()} registros migrados"}\n\n`))
          }

          if (collections.includes('clientes')) {
            controller.enqueue(encoder.encode(`data: {"type": "progress", "message": "Populando clientes..."}\n\n`))
            const clientesCount = await populator.populateClientes()
            controller.enqueue(encoder.encode(`data: {"type": "success", "message": "Clientes: ${clientesCount.toLocaleString()} registros migrados"}\n\n`))
          }

          if (collections.includes('vendas')) {
            controller.enqueue(encoder.encode(`data: {"type": "progress", "message": "Populando vendas..."}\n\n`))
            const vendasCount = await populator.populateVendas()
            controller.enqueue(encoder.encode(`data: {"type": "success", "message": "Vendas: ${vendasCount.toLocaleString()} registros migrados"}\n\n`))
          }

          controller.enqueue(encoder.encode(`data: {"type": "progress", "message": "Criando índices..."}\n\n`))
          await populator.createIndexes()

          const stats = await populator.getCollectionStats()
          controller.enqueue(encoder.encode(`data: {"type": "complete", "stats": ${JSON.stringify(stats)}}\n\n`))

          controller.close()
        } catch (error) {
          controller.enqueue(encoder.encode(`data: {"type": "error", "message": "${error}"}\n\n`))
          controller.close()
        }
      }
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      }
    })

  } catch (error) {
    console.error('Erro na população do MongoDB:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const populator = new MongoDBPopulator()
    const stats = await populator.getCollectionStats()

    return NextResponse.json({
      status: 'success',
      stats,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Erro ao obter estatísticas:', error)
    return NextResponse.json(
      { error: 'Erro ao obter estatísticas' },
      { status: 500 }
    )
  }
}