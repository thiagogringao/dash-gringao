import { connectMongoDB } from '@/lib/mongodb'
import { prisma } from '@/lib/prisma'

interface ProgressInfo {
  collection: string
  current: number
  total: number
  percentage: number
  startTime: number
  estimatedTimeRemaining?: number
}

class MongoDBPopulator {
  private startTime = Date.now()
  private log(message: string) {
    const timestamp = new Date().toISOString()
    console.log(`[${timestamp}] ${message}`)
  }

  private calculateProgress(current: number, total: number, startTime: number): ProgressInfo {
    const percentage = Math.round((current / total) * 100)
    const elapsed = Date.now() - startTime
    const estimatedTotal = elapsed / (current / total)
    const estimatedTimeRemaining = estimatedTotal - elapsed

    return {
      collection: '',
      current,
      total,
      percentage,
      startTime,
      estimatedTimeRemaining
    }
  }

  private formatTime(ms: number): string {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`
    } else {
      return `${seconds}s`
    }
  }

  async populateProdutos() {
    const db = await connectMongoDB()
    const produtosCollection = db.collection('produtos')

    this.log('🚀 Iniciando migração de produtos para MongoDB...')

    // Limpar coleção existente
    await produtosCollection.deleteMany({})
    this.log('🗑️ Coleção produtos limpa')

    // Usar raw query para contar produtos da view
    const countResult = await prisma.$queryRaw`SELECT COUNT(*) as total FROM vw_dprodutos` as { total: bigint }[]
    const totalProdutos = Number(countResult[0]?.total || 0)
    this.log(`📊 Total de produtos a migrar: ${totalProdutos.toLocaleString()}`)

    const batchSize = 1000
    let processedCount = 0
    const startTime = Date.now()

    // Migrar em lotes usando raw query
    for (let offset = 0; offset < totalProdutos; offset += batchSize) {
      const produtos = await prisma.$queryRaw`
        SELECT
          CODIGO_INTERNO,
          DESCRICAO,
          VALOR_VAREJO,
          VALOR_ATACADO,
          VALOR_REVENDA,
          CUSTO,
          SALDO_ATUAL,
          ESTOQUE_MINIMO,
          FORNECEDOR,
          CODIGO_GRUPO,
          categoria_nome,
          img
        FROM vw_dprodutos
        LIMIT ${batchSize} OFFSET ${offset}
      ` as unknown[]

      if (produtos.length > 0) {
        // Preparar documentos com índices otimizados
        const documents = produtos.map(produto => ({
          ...(produto as any),
          _searchText: `${(produto as any).CODIGO_INTERNO} ${(produto as any).DESCRICAO} ${(produto as any).categoria_nome} ${(produto as any).FORNECEDOR}`.toLowerCase(),
          _updatedAt: new Date(),
          _source: 'mysql_migration'
        }))

        await produtosCollection.insertMany(documents)
        processedCount += produtos.length

        const progress = this.calculateProgress(processedCount, totalProdutos, startTime)
        this.log(`📦 Produtos: ${processedCount.toLocaleString()}/${totalProdutos.toLocaleString()} (${progress.percentage}%) - ETA: ${this.formatTime(progress.estimatedTimeRemaining || 0)}`)
      }
    }

    this.log(`✅ Migração de produtos concluída: ${processedCount.toLocaleString()} registros`)
    return processedCount
  }

  async populateClientes() {
    const db = await connectMongoDB()
    const clientesCollection = db.collection('clientes')

    this.log('🚀 Iniciando migração de clientes para MongoDB...')

    // Limpar coleção existente
    await clientesCollection.deleteMany({})
    this.log('🗑️ Coleção clientes limpa')

    // Usar raw query para contar clientes da view
    const countResult = await prisma.$queryRaw`SELECT COUNT(*) as total FROM vw_clientes` as { total: bigint }[]
    const totalClientes = Number(countResult[0]?.total || 0)
    this.log(`👥 Total de clientes a migrar: ${totalClientes.toLocaleString()}`)

    const batchSize = 500
    let processedCount = 0
    const startTime = Date.now()

    // Migrar em lotes usando raw query
    for (let offset = 0; offset < totalClientes; offset += batchSize) {
      const clientes = await prisma.$queryRaw`
        SELECT * FROM vw_clientes
        LIMIT ${batchSize} OFFSET ${offset}
      ` as unknown[]

      if (clientes.length > 0) {
        // Preparar documentos com índices otimizados
        const documents = clientes.map(cliente => ({
          ...(cliente as any),
          _searchText: `${(cliente as any).NOME} ${(cliente as any).NOME_FANTASIA} ${(cliente as any).CPF_CNPJ} ${(cliente as any).CIDADE} ${(cliente as any).UF}`.toLowerCase(),
          _updatedAt: new Date(),
          _source: 'mysql_migration'
        }))

        await clientesCollection.insertMany(documents)
        processedCount += clientes.length

        const progress = this.calculateProgress(processedCount, totalClientes, startTime)
        this.log(`👥 Clientes: ${processedCount.toLocaleString()}/${totalClientes.toLocaleString()} (${progress.percentage}%) - ETA: ${this.formatTime(progress.estimatedTimeRemaining || 0)}`)
      }
    }

    this.log(`✅ Migração de clientes concluída: ${processedCount.toLocaleString()} registros`)
    return processedCount
  }

  async populateVendas() {
    const db = await connectMongoDB()
    const vendasCollection = db.collection('vendas')

    this.log('🚀 Iniciando migração de vendas para MongoDB...')

    // Limpar coleção existente
    await vendasCollection.deleteMany({})
    this.log('🗑️ Coleção vendas limpa')

    // Contar total de vendas (últimos 2 anos para performance)
    const dataLimite = new Date()
    dataLimite.setFullYear(dataLimite.getFullYear() - 2)

    const countResult = await prisma.$queryRaw`
      SELECT COUNT(*) as total
      FROM caixas_venda
      WHERE DATA >= ${dataLimite}
    ` as { total: bigint }[]
    const totalVendas = Number(countResult[0]?.total || 0)
    this.log(`💰 Total de vendas a migrar (últimos 2 anos): ${totalVendas.toLocaleString()}`)

    const batchSize = 2000
    let processedCount = 0
    const startTime = Date.now()

    // Migrar em lotes
    for (let offset = 0; offset < totalVendas; offset += batchSize) {
      const vendas = await prisma.$queryRaw`
        SELECT *
        FROM caixas_venda
        WHERE DATA >= ${dataLimite}
        ORDER BY DATA DESC
        LIMIT ${batchSize} OFFSET ${offset}
      ` as unknown[]

      if (vendas.length > 0) {
        // Preparar documentos com índices otimizados
        const documents = vendas.map(venda => ({
          ...(venda as any),
          // Convert Decimal fields to numbers
          VALOR_SUBT: (venda as any).VALOR_SUBT ? Number((venda as any).VALOR_SUBT) : null,
          VALOR_CUSTO_SUBT: (venda as any).VALOR_CUSTO_SUBT ? Number((venda as any).VALOR_CUSTO_SUBT) : null,
          VALOR_UNITARIO: (venda as any).VALOR_UNITARIO ? Number((venda as any).VALOR_UNITARIO) : null,
          VALOR_DESCONTO: (venda as any).VALOR_DESCONTO ? Number((venda as any).VALOR_DESCONTO) : null,
          _searchText: `${(venda as any).CODIGO_CLIENTE} ${(venda as any).CODIGO_PRODUTO}`.toLowerCase(),
          _dateKey: (venda as any).DATA ? (venda as any).DATA.toISOString().slice(0, 10) : null,
          _monthKey: (venda as any).DATA ? `${(venda as any).DATA.getFullYear()}-${String((venda as any).DATA.getMonth() + 1).padStart(2, '0')}` : null,
          _updatedAt: new Date(),
          _source: 'mysql_migration'
        }))

        await vendasCollection.insertMany(documents)
        processedCount += vendas.length

        const progress = this.calculateProgress(processedCount, totalVendas, startTime)
        this.log(`💰 Vendas: ${processedCount.toLocaleString()}/${totalVendas.toLocaleString()} (${progress.percentage}%) - ETA: ${this.formatTime(progress.estimatedTimeRemaining || 0)}`)
      }
    }

    this.log(`✅ Migração de vendas concluída: ${processedCount.toLocaleString()} registros`)
    return processedCount
  }

  async createIndexes() {
    const db = await connectMongoDB()
    this.log('🔧 Criando índices otimizados...')

    // Índices para produtos
    const produtosCollection = db.collection('produtos')
    await produtosCollection.createIndexes([
      { key: { CODIGO_INTERNO: 1 }, unique: true },
      { key: { _searchText: 'text' } },
      { key: { categoria_nome: 1 } },
      { key: { FORNECEDOR: 1 } },
      { key: { SALDO_ATUAL: 1 } },
      { key: { VALOR_VAREJO: 1 } },
      { key: { _updatedAt: 1 } }
    ])
    this.log('✅ Índices de produtos criados')

    // Índices para clientes
    const clientesCollection = db.collection('clientes')
    await clientesCollection.createIndexes([
      { key: { CODIGO_CLIENTE: 1 }, unique: true },
      { key: { _searchText: 'text' } },
      { key: { CPF_CNPJ: 1 } },
      { key: { CIDADE: 1, UF: 1 } },
      { key: { CATEGORIA: 1 } },
      { key: { ATIVO: 1 } },
      { key: { _updatedAt: 1 } }
    ])
    this.log('✅ Índices de clientes criados')

    // Índices para vendas
    const vendasCollection = db.collection('vendas')
    await vendasCollection.createIndexes([
      { key: { CODIGO_CLIENTE: 1, DATA: -1 } },
      { key: { CODIGO_PRODUTO: 1, DATA: -1 } },
      { key: { _dateKey: 1 } },
      { key: { _monthKey: 1 } },
      { key: { DATA: -1 } },
      { key: { VALOR_SUBT: 1 } },
      { key: { BOLETA: 1 } },
      { key: { _searchText: 'text' } },
      { key: { _updatedAt: 1 } }
    ])
    this.log('✅ Índices de vendas criados')
  }

  async getCollectionStats() {
    const db = await connectMongoDB()

    const stats = {
      produtos: await db.collection('produtos').countDocuments(),
      clientes: await db.collection('clientes').countDocuments(),
      vendas: await db.collection('vendas').countDocuments()
    }

    this.log('📊 Estatísticas das coleções:')
    this.log(`   - Produtos: ${stats.produtos.toLocaleString()}`)
    this.log(`   - Clientes: ${stats.clientes.toLocaleString()}`)
    this.log(`   - Vendas: ${stats.vendas.toLocaleString()}`)
    this.log(`   - Total: ${(stats.produtos + stats.clientes + stats.vendas).toLocaleString()}`)

    return stats
  }

  async run() {
    try {
      this.log('🚀 Iniciando população completa do MongoDB...')

      const totalStart = Date.now()

      // Executar migrações
      await this.populateProdutos()
      await this.populateClientes()
      await this.populateVendas()

      // Criar índices
      await this.createIndexes()

      // Estatísticas finais
      await this.getCollectionStats()

      const totalTime = Date.now() - totalStart
      this.log(`🎉 População completa do MongoDB finalizada em ${this.formatTime(totalTime)}`)

    } catch (error) {
      this.log(`❌ Erro durante a população: ${error}`)
      throw error
    }
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  const populator = new MongoDBPopulator()
  populator.run()
    .then(() => {
      console.log('✅ População do MongoDB concluída com sucesso!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('❌ Erro na população do MongoDB:', error)
      process.exit(1)
    })
}

export { MongoDBPopulator }