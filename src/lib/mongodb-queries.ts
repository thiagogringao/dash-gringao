import { connectMongoDB } from '@/lib/mongodb'

export class MongoQueries {
  private db: any

  constructor() {
    this.db = null
  }

  async initialize() {
    if (!this.db) {
      this.db = await connectMongoDB()
    }
  }

  // Métricas do dashboard usando MongoDB (ultra rápido)
  async getDashboardMetrics() {
    await this.initialize()

    const now = new Date()
    const startOfYear = new Date(now.getFullYear(), 0, 1)
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    // Pipeline de agregação otimizada
    const [
      clientesStats,
      vendasStats,
      produtosEstoqueBaixo,
      top5Produtos,
      evolucaoVendas
    ] = await Promise.all([
      // Total de clientes e novos do mês
      this.db.collection('clientes').aggregate([
        {
          $facet: {
            total: [{ $count: 'count' }],
            novosDoMes: [
              { $match: { dataCadastro: { $gte: startOfMonth } } },
              { $count: 'count' }
            ]
          }
        }
      ]).toArray(),

      // Estatísticas de vendas
      this.db.collection('vendas').aggregate([
        {
          $match: { data: { $gte: startOfYear } }
        },
        {
          $facet: {
            ano: [
              { $group: { _id: null, total: { $sum: '$valorFinal' } } }
            ],
            mes: [
              { $match: { data: { $gte: startOfMonth } } },
              { $group: { _id: null, total: { $sum: '$valorFinal' }, count: { $sum: 1 } } }
            ],
            hoje: [
              { $match: { data: { $gte: today } } },
              { $group: { _id: null, total: { $sum: '$valorFinal' } } }
            ]
          }
        }
      ]).toArray(),

      // Produtos com estoque baixo
      this.db.collection('produtos').countDocuments({
        estoqueStatus: 'baixo'
      }),

      // Top 5 produtos do mês
      this.db.collection('vendas').aggregate([
        { $match: { data: { $gte: startOfMonth }, codigoProduto: { $ne: null } } },
        {
          $group: {
            _id: '$codigoProduto',
            produto: { $first: '$descricao' },
            quantidadeVendida: { $sum: '$quantidade' },
            totalVendas: { $sum: '$valorFinal' }
          }
        },
        { $sort: { totalVendas: -1 } },
        { $limit: 5 },
        {
          $project: {
            codigo: '$_id',
            produto: 1,
            quantidadeVendida: 1,
            totalVendas: 1,
            imagem: null
          }
        }
      ]).toArray(),

      // Evolução das vendas (últimos 6 meses)
      this.db.collection('vendas').aggregate([
        {
          $match: {
            data: {
              $gte: new Date(now.getFullYear(), now.getMonth() - 6, 1)
            }
          }
        },
        {
          $group: {
            _id: {
              ano: { $year: '$data' },
              mes: { $month: '$data' }
            },
            total: { $sum: '$valorFinal' }
          }
        },
        { $sort: { '_id.ano': -1, '_id.mes': -1 } },
        { $limit: 6 },
        {
          $project: {
            ano: '$_id.ano',
            mes: '$_id.mes',
            total: 1
          }
        }
      ]).toArray()
    ])

    // Processar resultados
    const meses = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ]

    const totalClientes = clientesStats[0]?.total[0]?.count || 0
    const clientesNovos = clientesStats[0]?.novosDoMes[0]?.count || 0

    const faturamentoTotal = vendasStats[0]?.ano[0]?.total || 0
    const faturamentoMensal = vendasStats[0]?.mes[0]?.total || 0
    const vendaHoje = vendasStats[0]?.hoje[0]?.total || 0
    const totalVendasMes = vendasStats[0]?.mes[0]?.count || 0
    const ticketMedio = totalVendasMes > 0 ? faturamentoMensal / totalVendasMes : 0

    const evolucaoProcessada = evolucaoVendas.map((item: any) => ({
      mes: item.mes,
      ano: item.ano,
      mesNome: meses[item.mes - 1] || 'Mês inválido',
      total: Number(item.total || 0)
    })).reverse()

    return {
      totalClientes,
      faturamentoTotal,
      faturamentoMensal,
      ticketMedio,
      produtosEstoqueBaixo,
      vendaHoje,
      clientesNovos,
      crescimentoMensal: 0, // Calcular depois se necessário
      mesAtual: meses[now.getMonth()],
      ultimaCompra: null, // Adicionar se necessário
      top5Produtos,
      evolucaoVendas: evolucaoProcessada,
      source: 'mongodb',
      cached: true
    }
  }

  // Buscar novos clientes do MongoDB
  async getNovosClientes(periodo: string) {
    await this.initialize()

    let dataCorte: Date
    const hoje = new Date()

    switch (periodo) {
      case 'hoje':
        dataCorte = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
        break
      case 'semana':
        dataCorte = new Date(hoje.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case 'mes':
      default:
        dataCorte = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
        break
    }

    const clientes = await this.db.collection('clientes')
      .find({
        dataCadastro: { $gte: dataCorte },
        $and: [
          { nome: { $ne: null } },
          { nome: { $ne: '' } }
        ]
      })
      .sort({ dataCadastro: -1 })
      .limit(50)
      .toArray()

    return clientes.map((cliente: any) => ({
      codigo: cliente.codigo,
      nome: cliente.nome,
      cidade: cliente.cidade,
      uf: cliente.estado,
      telefone: cliente.contato,
      email: cliente.email,
      dataCadastro: cliente.dataCadastro.toISOString(),
      diasCadastrado: Math.floor((hoje.getTime() - cliente.dataCadastro.getTime()) / (1000 * 60 * 60 * 24))
    }))
  }

  // Buscar produtos com estoque baixo
  async getProdutosEstoqueBaixo() {
    await this.initialize()

    const produtos = await this.db.collection('produtos')
      .find({ estoqueStatus: 'baixo' })
      .sort({ estoque: 1 })
      .limit(100)
      .toArray()

    return produtos.map((produto: any) => ({
      codigo: produto.codigo,
      descricao: produto.descricao,
      estoqueAtual: produto.estoque,
      valorCusto: 0, // Não disponível no backup
      valorVarejo: produto.valorVarejo,
      codigoBarras: null,
      imagem: null
    }))
  }

  // Buscar vendas do dia
  async getVendasHoje() {
    await this.initialize()

    const hoje = new Date()
    const inicioDoDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
    const fimDoDia = new Date(inicioDoDia)
    fimDoDia.setDate(fimDoDia.getDate() + 1)

    const vendas = await this.db.collection('vendas')
      .find({
        data: { $gte: inicioDoDia, $lt: fimDoDia }
      })
      .sort({ data: -1, codigo: -1 })
      .limit(1000)
      .toArray()

    // Agrupar por boleta
    const boletasMap = new Map()

    vendas.forEach((venda: any) => {
      const boletaKey = venda.boleta || `boleta-${venda.codigo}`

      if (!boletasMap.has(boletaKey)) {
        boletasMap.set(boletaKey, {
          boleta: venda.boleta,
          data: venda.data.toISOString().split('T')[0],
          hora: venda.hora || 'N/A',
          vendedor: venda.vendedor || 'N/A',
          operador: venda.operador || 'N/A',
          codigoCliente: venda.codigoCliente || 'N/A',
          itens: [],
          totalBoleta: 0
        })
      }

      const boleta = boletasMap.get(boletaKey)
      boleta.itens.push({
        id: venda.codigo,
        descricao: venda.descricao,
        quantidade: venda.quantidade,
        valorUnitario: venda.valorUnitario,
        valorSubtotal: venda.valorSubtotal,
        valorDesconto: venda.valorDesconto,
        valorFinal: venda.valorFinal,
        codigoProduto: venda.codigoProduto
      })
      boleta.totalBoleta += venda.valorFinal
    })

    const boletas = Array.from(boletasMap.values())

    return {
      data: hoje.toISOString().split('T')[0],
      dataUsada: hoje.toISOString().split('T')[0],
      totalVendas: boletas.reduce((sum, b) => sum + b.totalBoleta, 0),
      totalItens: vendas.length,
      totalBoletas: boletas.length,
      vendas: [], // Manter compatibilidade
      boletas,
      source: 'mongodb'
    }
  }

  async getVendasPorData(dataString: string) {
    await this.initialize()

    const data = new Date(dataString)
    const inicioDoDia = new Date(data.getFullYear(), data.getMonth(), data.getDate())
    const fimDoDia = new Date(inicioDoDia)
    fimDoDia.setDate(fimDoDia.getDate() + 1)

    const vendas = await this.db.collection('vendas')
      .find({
        data: { $gte: inicioDoDia, $lt: fimDoDia }
      })
      .sort({ data: -1, codigo: -1 })
      .limit(1000)
      .toArray()

    // Agrupar por boleta
    const boletasMap = new Map()

    vendas.forEach((venda: any) => {
      const boletaKey = venda.boleta || `boleta-${venda.codigo}`

      if (!boletasMap.has(boletaKey)) {
        boletasMap.set(boletaKey, {
          boleta: venda.boleta,
          data: venda.data.toISOString().split('T')[0],
          hora: venda.hora || 'N/A',
          vendedor: venda.vendedor || 'N/A',
          operador: venda.operador || 'N/A',
          codigoCliente: venda.codigoCliente || 'N/A',
          itens: [],
          totalBoleta: 0
        })
      }

      const boleta = boletasMap.get(boletaKey)
      boleta.itens.push({
        id: venda.codigo,
        descricao: venda.descricao,
        quantidade: venda.quantidade,
        valorUnitario: venda.valorUnitario,
        valorSubtotal: venda.valorSubtotal,
        valorDesconto: venda.valorDesconto,
        valorFinal: venda.valorFinal,
        codigoProduto: venda.codigoProduto
      })
      boleta.totalBoleta += venda.valorFinal
    })

    const boletas = Array.from(boletasMap.values())

    return {
      data: dataString,
      dataUsada: dataString,
      totalVendas: boletas.reduce((sum, b) => sum + b.totalBoleta, 0),
      totalItens: vendas.length,
      totalBoletas: boletas.length,
      vendas: [], // Manter compatibilidade
      boletas,
      source: 'mongodb'
    }
  }
}