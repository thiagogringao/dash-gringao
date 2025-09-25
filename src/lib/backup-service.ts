import { prisma } from '@/lib/prisma'
import { connectMongoDB } from '@/lib/mongodb'

interface BackupStatus {
  collection: string
  lastBackup: Date
  lastId?: string | number
  recordCount: number
}

export class BackupService {
  private db: any

  constructor() {
    this.db = null
  }

  async initialize() {
    this.db = await connectMongoDB()
  }

  // Backup incremental da tabela clientes
  async backupClientes() {
    if (!this.db) await this.initialize()

    const collection = this.db.collection('clientes')
    const statusCollection = this.db.collection('backup_status')

    // Verificar último backup
    const lastBackup = await statusCollection.findOne({ collection: 'clientes' })
    const lastDate = lastBackup?.lastBackup || new Date('2025-09-10') // Data mais recente para capturar clientes atuais

    console.log(`🔄 Iniciando backup incremental de clientes desde: ${lastDate}`)

    // Buscar novos registros no MySQL
    const novosClientes = await prisma.$queryRaw`
      SELECT
        CODIGO_CLIENTE,
        NOME,
        CIDADE,
        ESTADO,
        CEP,
        CONTATO,
        EMAIL,
        DATA_CAD
      FROM clientes
      WHERE DATA_CAD >= ${lastDate}
      ORDER BY DATA_CAD
    ` as any[]

    console.log(`📊 Encontrados ${novosClientes.length} clientes para backup`)

    if (novosClientes.length > 0) {
      // Converter para formato MongoDB
      const documentos = novosClientes.map(cliente => ({
        _id: cliente.CODIGO_CLIENTE,
        codigo: cliente.CODIGO_CLIENTE,
        nome: cliente.NOME,
        cidade: cliente.CIDADE,
        estado: cliente.ESTADO,
        cep: cliente.CEP,
        contato: cliente.CONTATO,
        email: cliente.EMAIL,
        dataCadastro: cliente.DATA_CAD,
        updatedAt: cliente.DATA_CAD,
        backupDate: new Date()
      }))

      // Usar upsert para evitar duplicatas
      const bulkOps = documentos.map(doc => ({
        replaceOne: {
          filter: { _id: doc._id },
          replacement: doc,
          upsert: true
        }
      }))

      await collection.bulkWrite(bulkOps)

      // Atualizar status do backup
      await statusCollection.replaceOne(
        { collection: 'clientes' },
        {
          collection: 'clientes',
          lastBackup: new Date(),
          recordCount: await collection.countDocuments(),
          lastProcessedDate: new Date()
        },
        { upsert: true }
      )

      console.log(`✅ Backup de clientes concluído: ${novosClientes.length} registros`)
    }

    return novosClientes.length
  }

  // Backup incremental da tabela produtos
  async backupProdutos() {
    if (!this.db) await this.initialize()

    const collection = this.db.collection('produtos')
    const statusCollection = this.db.collection('backup_status')

    const lastBackup = await statusCollection.findOne({ collection: 'produtos' })
    const lastDate = lastBackup?.lastBackup || new Date('2023-01-01')

    console.log(`🔄 Iniciando backup incremental de produtos desde: ${lastDate}`)

    const novosProdutos = await prisma.$queryRaw`
      SELECT
        CODIGO_INTERNO as CODIGO,
        DESCRICAO,
        VALOR_VAREJO,
        VALOR_ATACADO,
        VALOR_REVENDA,
        CUSTO,
        SALDO_ATUAL as estoque,
        ESTOQUE_MINIMO as estoque_minimo,
        categoria_nome as categoria,
        FORNECEDOR as fornecedor,
        img,
        NOW() as ultima_atualizacao
      FROM vw_dprodutos
      WHERE DATE(NOW()) > DATE(${lastDate})
      ORDER BY CODIGO_INTERNO
      LIMIT 10000
    ` as any[]

    console.log(`📊 Encontrados ${novosProdutos.length} produtos para backup`)

    if (novosProdutos.length > 0) {
      const documentos = novosProdutos.map(produto => ({
        _id: produto.CODIGO,
        codigo: produto.CODIGO,
        descricao: produto.DESCRICAO,
        valorVarejo: Number(produto.VALOR_VAREJO || 0),
        valorAtacado: Number(produto.VALOR_ATACADO || 0),
        valorRevenda: Number(produto.VALOR_REVENDA || 0),
        custo: Number(produto.CUSTO || 0),
        estoque: Number(produto.estoque || 0),
        estoqueMinimo: Number(produto.estoque_minimo || 5),
        categoria: produto.categoria,
        fornecedor: produto.fornecedor,
        img: produto.img,
        ultimaAtualizacao: produto.ultima_atualizacao,
        estoqueStatus: Number(produto.estoque || 0) <= Number(produto.estoque_minimo || 5) ? 'baixo' : 'ok',
        backupDate: new Date()
      }))

      const bulkOps = documentos.map(doc => ({
        replaceOne: {
          filter: { _id: doc._id },
          replacement: doc,
          upsert: true
        }
      }))

      await collection.bulkWrite(bulkOps)

      await statusCollection.replaceOne(
        { collection: 'produtos' },
        {
          collection: 'produtos',
          lastBackup: new Date(),
          recordCount: await collection.countDocuments(),
          lastProcessedDate: new Date()
        },
        { upsert: true }
      )

      console.log(`✅ Backup de produtos concluído: ${novosProdutos.length} registros`)
    }

    return novosProdutos.length
  }

  // Backup incremental das vendas (apenas dados recentes)
  async backupVendas() {
    if (!this.db) await this.initialize()

    const collection = this.db.collection('vendas')
    const statusCollection = this.db.collection('backup_status')

    const lastBackup = await statusCollection.findOne({ collection: 'vendas' })
    const lastDate = lastBackup?.lastBackup || new Date('2020-01-01')

    console.log(`🔄 Iniciando backup incremental de vendas desde: ${lastDate}`)

    // Backup de todos os dados históricos
    const dataLimite = new Date('2020-01-01')

    const novasVendas = await prisma.$queryRaw`
      SELECT
        SEQUENCIA,
        DATA,
        DESCRICAO,
        QUANTIDADE,
        VALOR_UNITARIO,
        VALOR_SUBT,
        VALOR_DESCONTO,
        (VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as valorFinal,
        CODIGO_PRODUTO,
        BOLETA,
        HORA,
        VENDEDOR,
        OPERADOR,
        CODIGO_CLIENTE
      FROM caixas_venda
      WHERE DATA >= ${dataLimite}
        AND DATA >= ${lastDate}
      ORDER BY DATA, SEQUENCIA
      LIMIT 50000
    ` as any[]

    console.log(`📊 Encontrados ${novasVendas.length} registros de vendas para backup`)

    if (novasVendas.length > 0) {
      const documentos = novasVendas.map(venda => ({
        _id: venda.SEQUENCIA,
        codigo: venda.SEQUENCIA,
        data: venda.DATA,
        descricao: venda.DESCRICAO,
        quantidade: Number(venda.QUANTIDADE || 0),
        valorUnitario: Number(venda.VALOR_UNITARIO || 0),
        valorSubtotal: Number(venda.VALOR_SUBT || 0),
        valorDesconto: Number(venda.VALOR_DESCONTO || 0),
        valorFinal: Number(venda.valorFinal || 0),
        codigoProduto: venda.CODIGO_PRODUTO,
        boleta: venda.BOLETA,
        hora: venda.HORA,
        vendedor: venda.VENDEDOR,
        operador: venda.OPERADOR,
        codigoCliente: venda.CODIGO_CLIENTE,
        backupDate: new Date()
      }))

      const bulkOps = documentos.map(doc => ({
        replaceOne: {
          filter: { _id: doc._id },
          replacement: doc,
          upsert: true
        }
      }))

      await collection.bulkWrite(bulkOps)

      await statusCollection.replaceOne(
        { collection: 'vendas' },
        {
          collection: 'vendas',
          lastBackup: new Date(),
          recordCount: await collection.countDocuments(),
          lastProcessedDate: new Date(),
          dataRange: `Últimos 90 dias desde ${dataLimite.toISOString()}`
        },
        { upsert: true }
      )

      console.log(`✅ Backup de vendas concluído: ${novasVendas.length} registros`)
    }

    return novasVendas.length
  }

  // Executar backup completo
  async executeFullBackup() {
    console.log('🚀 Iniciando backup incremental completo...')
    const startTime = Date.now()

    try {
      const results = {
        clientes: await this.backupClientes(),
        produtos: await this.backupProdutos(),
        vendas: await this.backupVendas(),
        timestamp: new Date(),
        duration: 0
      }

      results.duration = Date.now() - startTime

      console.log('✅ Backup completo finalizado!')
      console.log('📊 Resumo:')
      console.log(`  - Clientes: ${results.clientes} registros`)
      console.log(`  - Produtos: ${results.produtos} registros`)
      console.log(`  - Vendas: ${results.vendas} registros`)
      console.log(`  - Tempo: ${results.duration}ms`)

      return results
    } catch (error) {
      console.error('❌ Erro durante backup:', error)
      throw error
    }
  }

  // Verificar status dos backups
  async getBackupStatus() {
    if (!this.db) await this.initialize()

    const statusCollection = this.db.collection('backup_status')
    const statuses = await statusCollection.find({}).toArray()

    return statuses.map((status: any) => ({
      collection: status.collection,
      lastBackup: status.lastBackup,
      recordCount: status.recordCount,
      status: 'active'
    }))
  }
}