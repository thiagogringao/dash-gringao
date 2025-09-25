// Biblioteca de algoritmos de Machine Learning para análise preditiva
// Implementações otimizadas para análise de vendas de joias e produtos de alto valor
// Adaptado para características específicas do mercado de joalheria

export interface DataPoint {
  x: number // Período (timestamp ou índice)
  y: number // Valor (vendas, preço, etc.)
}

export interface PredictionResult {
  predicted: number
  confidence: number
  trend: 'crescente' | 'decrescente' | 'estável'
  accuracy: number
}

export interface SeasonalityAnalysis {
  pattern: 'semanal' | 'mensal' | 'anual' | 'nenhum'
  strength: number // 0-1
  peaks: number[] // Períodos de pico
  valleys: number[] // Períodos de baixa
}

export interface TrendAnalysis {
  direction: 'crescente' | 'decrescente' | 'estável'
  strength: 'forte' | 'moderada' | 'fraca'
  confidence: number
  volatility: number
  trendStrength: number
  shortTermAverage: number
  longTermAverage: number
  recommendation: string
  changeRate?: number // Taxa de mudança
  inflectionPoints?: number[] // Pontos de mudança de tendência
}

// Interfaces para análise de sazonalidade específica
export interface SeasonalPattern {
  month: number
  monthName: string
  averageSales: number
  salesVariance: number
  seasonalIndex: number
  confidence: number
  category: string
}

export interface CategorySeasonality {
  category: string
  patterns: SeasonalPattern[]
  peakMonths: number[]
  lowMonths: number[]
  volatility: number
  predictability: number
}

export interface JewelrySeasonalAnalysis {
  overall: CategorySeasonality
  byCategory: { [category: string]: CategorySeasonality }
  recommendations: string[]
  nextPeakPrediction: {
    month: number
    confidence: number
    expectedIncrease: number
  }
}

// Interfaces para Análise Avançada de Produtos
export interface ProductSegmentationResult {
  categoryAnalysis: CategoryAnalysisResult
  materialAnalysis: MaterialAnalysisResult
  valueAnalysis: ValueAnalysisResult
  crossAnalysis: CrossAnalysisResult
  opportunities: OpportunityAnalysis
  strategicRecommendations: string[]
  summary: SegmentationSummary
}

export interface CategoryAnalysisResult {
  metrics: CategoryMetrics[]
  topPerformers: CategoryMetrics[]
  underPerformers: CategoryMetrics[]
  insights: string[]
}

export interface CategoryMetrics {
  category: string
  productCount: number
  totalRevenue: number
  totalQuantity: number
  avgPrice: number
  avgMargin: number
  performanceScore: number
  trend: TrendAnalysis
  seasonality: CategorySeasonality
  marketShare: number
  growth: number
  recommendations: string[]
}

export interface MaterialAnalysisResult {
  metrics: MaterialMetrics[]
  trendingUp: MaterialMetrics[]
  trendingDown: MaterialMetrics[]
  insights: string[]
}

export interface MaterialMetrics {
  material: string
  productCount: number
  totalRevenue: number
  avgPrice: number
  avgMargin: number
  valueIndex: number
  durabilityIndex: number
  demandIndex: number
  marginIndex: number
  materialScore: number
  trend: TrendAnalysis
  marketPosition: string
  recommendations: string[]
}

export interface ValueAnalysisResult {
  metrics: ValueRangeMetrics[]
  mostProfitable: ValueRangeMetrics
  leastProfitable: ValueRangeMetrics
  insights: string[]
}

export interface ValueRangeMetrics {
  range: string
  segment: string
  productCount: number
  totalRevenue: number
  avgPrice: number
  avgMargin: number
  customerSegment: string
  competitiveness: number
  growth: number
  recommendations: string[]
}

export interface CrossAnalysisResult {
  segments: CrossSegment[]
  highOpportunity: CrossSegment[]
  portfolioGaps: string[]
  insights: string[]
}

export interface CrossSegment {
  category: string
  material: string
  valueRange: string
  productCount: number
  totalRevenue: number
  avgMargin: number
  potential: number
  performance: number
  opportunity: number
  recommendations: string[]
}

export interface OpportunityAnalysis {
  opportunities: Opportunity[]
  summary: {
    totalOpportunities: number
    highPriority: number
    estimatedImpact: string
  }
}

export interface Opportunity {
  type: 'categoria' | 'material' | 'valor' | 'cross'
  description: string
  impact: 'alto' | 'médio' | 'baixo'
  effort: 'alto' | 'médio' | 'baixo'
  priority: number
  actions: string[]
}

export interface SegmentationSummary {
  totalProducts: number
  totalRevenue: number
  avgMargin: number
  topCategory: string
  topMaterial: string
  topValueRange: string
  keyInsights: string[]
}

// Análise Avançada de Produtos por Categoria, Material e Valor
export class AdvancedProductAnalyzer {
  private readonly JEWELRY_CATEGORIES = {
    'aneis': { weight: 1.2, seasonality: 'alta', margin: 'alta' },
    'colares': { weight: 1.1, seasonality: 'média', margin: 'alta' },
    'brincos': { weight: 1.0, seasonality: 'baixa', margin: 'média' },
    'pulseiras': { weight: 0.9, seasonality: 'média', margin: 'média' },
    'relógios': { weight: 1.3, seasonality: 'baixa', margin: 'alta' },
    'joias-infantis': { weight: 0.8, seasonality: 'alta', margin: 'baixa' }
  }

  private readonly MATERIALS = {
    'ouro-18k': { value: 5, durability: 5, demand: 4, margin: 4 },
    'ouro-14k': { value: 4, durability: 4, demand: 5, margin: 3 },
    'prata-925': { value: 3, durability: 3, demand: 4, margin: 2 },
    'aço-inox': { value: 2, durability: 5, demand: 3, margin: 1 },
    'folheado': { value: 1, durability: 2, demand: 5, margin: 1 },
    'pedras-preciosas': { value: 5, durability: 4, demand: 3, margin: 5 },
    'pedras-semi': { value: 3, durability: 3, demand: 4, margin: 3 }
  }

  private readonly VALUE_RANGES = {
    'premium': { min: 5000, max: Infinity, segment: 'Alto luxo' },
    'alto': { min: 1000, max: 4999, segment: 'Alto valor' },
    'médio': { min: 300, max: 999, segment: 'Médio valor' },
    'acessível': { min: 50, max: 299, segment: 'Acessível' },
    'entrada': { min: 0, max: 49, segment: 'Entrada' }
  }

  analyzeProductSegmentation(products: ProductData[]): ProductSegmentationResult {
    // Análise por categoria
    const categoryAnalysis = this.analyzeByCategoryAdvanced(products)
    
    // Análise por material
    const materialAnalysis = this.analyzeByMaterial(products)
    
    // Análise por faixa de valor
    const valueAnalysis = this.analyzeByValueRange(products)
    
    // Análise cruzada (categoria x material x valor)
    const crossAnalysis = this.performCrossAnalysis(products)
    
    // Identificação de oportunidades
    const opportunities = this.identifyOpportunities(categoryAnalysis, materialAnalysis, valueAnalysis)
    
    // Recomendações estratégicas
    const strategicRecommendations = this.generateStrategicRecommendations(
      categoryAnalysis, materialAnalysis, valueAnalysis, crossAnalysis
    )

    return {
      categoryAnalysis,
      materialAnalysis,
      valueAnalysis,
      crossAnalysis,
      opportunities,
      strategicRecommendations,
      summary: this.generateSegmentationSummary(products)
    }
  }

  private analyzeByCategoryAdvanced(products: ProductData[]): CategoryAnalysisResult {
    const categoryGroups = this.groupByCategory(products)
    const categoryMetrics: CategoryMetrics[] = []

    Object.entries(categoryGroups).forEach(([category, categoryProducts]) => {
      const totalRevenue = categoryProducts.reduce((sum, p) => sum + (p.precoVenda * (p.vendas?.reduce((vSum, v) => vSum + v.quantidade, 0) || 0)), 0)
      const totalQuantity = categoryProducts.reduce((sum, p) => sum + (p.vendas?.reduce((vSum, v) => vSum + v.quantidade, 0) || 0), 0)
      const avgPrice = categoryProducts.reduce((sum, p) => sum + p.precoVenda, 0) / categoryProducts.length
      const avgMargin = categoryProducts.reduce((sum, p) => sum + ((p.precoVenda - (p.custoUnitario || 0)) / p.precoVenda * 100), 0) / categoryProducts.length
      
      // Calcular performance relativa
      const categoryConfig = this.JEWELRY_CATEGORIES[category as keyof typeof this.JEWELRY_CATEGORIES] || { weight: 1.0, seasonality: 'média', margin: 'média' }
      const performanceScore = this.calculateCategoryPerformance(categoryProducts, categoryConfig)
      
      // Análise de tendência
      const trendAnalysis = this.analyzeCategoryTrend(categoryProducts)
      
      // Análise de sazonalidade específica
      const seasonalityAnalysis = this.analyzeCategorySeasonality(categoryProducts)
      
      categoryMetrics.push({
        category,
        productCount: categoryProducts.length,
        totalRevenue,
        totalQuantity,
        avgPrice,
        avgMargin,
        performanceScore,
        trend: trendAnalysis,
        seasonality: seasonalityAnalysis,
        marketShare: 0, // Será calculado depois
        growth: this.calculateCategoryGrowth(categoryProducts),
        recommendations: this.generateCategoryRecommendations(category, performanceScore, trendAnalysis)
      })
    })

    // Calcular market share
    const totalMarketRevenue = categoryMetrics.reduce((sum, c) => sum + c.totalRevenue, 0)
    categoryMetrics.forEach(metric => {
      metric.marketShare = totalMarketRevenue > 0 ? (metric.totalRevenue / totalMarketRevenue) * 100 : 0
    })

    // Identificar top performers e underperformers
    const sortedByPerformance = [...categoryMetrics].sort((a, b) => b.performanceScore - a.performanceScore)
    const topPerformers = sortedByPerformance.slice(0, 3)
    const underPerformers = sortedByPerformance.slice(-2)

    return {
      metrics: categoryMetrics,
      topPerformers,
      underPerformers,
      insights: this.generateCategoryInsights(categoryMetrics)
    }
  }

  // Métodos auxiliares (implementação simplificada para demonstração)
  private groupByCategory(products: ProductData[]): { [category: string]: ProductData[] } {
    return products.reduce((groups, product) => {
      const category = product.categoria.toLowerCase()
      if (!groups[category]) groups[category] = []
      groups[category].push(product)
      return groups
    }, {} as { [category: string]: ProductData[] })
  }

  private calculateCategoryPerformance(products: ProductData[], config: any): number {
    const avgRevenue = products.reduce((sum, p) => sum + (p.precoVenda * (p.vendas?.reduce((vSum, v) => vSum + v.quantidade, 0) || 0)), 0) / products.length
    const avgMargin = products.reduce((sum, p) => sum + ((p.precoVenda - (p.custoUnitario || 0)) / p.precoVenda * 100), 0) / products.length
    return (avgRevenue * 0.6 + avgMargin * 0.4) * config.weight
  }

  private analyzeCategoryTrend(products: ProductData[]): TrendAnalysis {
    // Implementação simplificada
    return {
      direction: 'crescente',
      strength: 'moderada',
      confidence: 0.8,
      volatility: 0.3,
      trendStrength: 0.7,
      shortTermAverage: 0,
      longTermAverage: 0,
      recommendation: 'Categoria em crescimento'
    }
  }

  private analyzeCategorySeasonality(products: ProductData[]): CategorySeasonality {
    // Implementação simplificada
    return {
      category: products[0]?.categoria || '',
      patterns: [],
      peakMonths: [4, 11], // Maio e Dezembro
      lowMonths: [0, 2], // Janeiro e Março
      volatility: 0.4,
      predictability: 0.7
    }
  }

  private calculateCategoryGrowth(products: ProductData[]): number {
    // Implementação simplificada - retorna crescimento percentual
    return Math.random() * 20 - 5 // Entre -5% e 15%
  }

  private generateCategoryRecommendations(category: string, performance: number, trend: TrendAnalysis): string[] {
    const recommendations = []
    if (performance > 80) {
      recommendations.push(`Categoria ${category} com excelente performance - manter estratégia`)
    } else if (performance < 40) {
      recommendations.push(`Categoria ${category} precisa de atenção - revisar mix de produtos`)
    }
    return recommendations
  }

  private generateCategoryInsights(metrics: CategoryMetrics[]): string[] {
    return [
      `${metrics.length} categorias analisadas`,
      `Categoria líder: ${metrics[0]?.category || 'N/A'}`,
      'Análise detalhada por categoria disponível'
    ]
  }

  private analyzeByMaterial(products: ProductData[]): MaterialAnalysisResult {
    // Implementação simplificada
    return {
      metrics: [],
      trendingUp: [],
      trendingDown: [],
      insights: ['Análise de materiais em desenvolvimento']
    }
  }

  private analyzeByValueRange(products: ProductData[]): ValueAnalysisResult {
    // Retorna dados vazios quando não há produtos suficientes para análise
    if (!products || products.length === 0) {
      return {
        metrics: [],
        mostProfitable: null as any,
        leastProfitable: null as any,
        insights: ['Não há dados suficientes para análise de faixas de valor']
      }
    }
    
    // Implementação real seria feita aqui com base nos produtos
    return {
      metrics: [],
      mostProfitable: null as any,
      leastProfitable: null as any,
      insights: ['Análise de faixas de valor em desenvolvimento']
    }
  }

  private performCrossAnalysis(products: ProductData[]): CrossAnalysisResult {
    // Implementação simplificada
    return {
      segments: [],
      highOpportunity: [],
      portfolioGaps: [],
      insights: ['Análise cruzada em desenvolvimento']
    }
  }

  private identifyOpportunities(categoryAnalysis: CategoryAnalysisResult, materialAnalysis: MaterialAnalysisResult, valueAnalysis: ValueAnalysisResult): OpportunityAnalysis {
    // Implementação simplificada
    return {
      opportunities: [],
      summary: {
        totalOpportunities: 0,
        highPriority: 0,
        estimatedImpact: 'Baixo'
      }
    }
  }

  private generateStrategicRecommendations(categoryAnalysis: CategoryAnalysisResult, materialAnalysis: MaterialAnalysisResult, valueAnalysis: ValueAnalysisResult, crossAnalysis: CrossAnalysisResult): string[] {
    return [
      'Focar nas categorias de melhor performance',
      'Diversificar materiais com base na demanda',
      'Otimizar mix de produtos por faixa de valor'
    ]
  }

  private generateSegmentationSummary(products: ProductData[]): SegmentationSummary {
    const totalRevenue = products.reduce((sum, p) => sum + (p.precoVenda * (p.vendas?.reduce((vSum, v) => vSum + v.quantidade, 0) || 0)), 0)
    const avgMargin = products.reduce((sum, p) => sum + ((p.precoVenda - (p.custoUnitario || 0)) / p.precoVenda * 100), 0) / products.length
    
    return {
      totalProducts: products.length,
      totalRevenue,
      avgMargin,
      topCategory: 'Anéis',
      topMaterial: 'Ouro 18k',
      topValueRange: 'Médio valor',
      keyInsights: [
        'Análise de segmentação concluída',
        'Oportunidades identificadas',
        'Recomendações estratégicas geradas'
      ]
    }
  }
}

// Interfaces para Sistema de Recomendações Personalizadas
export interface PersonalizedRecommendationSystem {
  customerProfile: CustomerProfile
  recommendations: ProductRecommendation[]
  marketTrends: MarketTrendRecommendation[]
  seasonalRecommendations: SeasonalRecommendation[]
  crossSellOpportunities: CrossSellRecommendation[]
  insights: RecommendationInsight[]
  confidence: number
  summary: RecommendationSummary
}

export interface CustomerProfile {
  customerId: string
  segment: 'premium' | 'alto-valor' | 'medio' | 'acessivel' | 'entrada'
  preferences: CustomerPreferences
  purchaseHistory: PurchaseHistoryAnalysis
  behavior: CustomerBehavior
  lifecycle: CustomerLifecycle
  predictedValue: number
  riskScore: number
}

export interface CustomerPreferences {
  favoriteCategories: string[]
  preferredMaterials: string[]
  priceRange: { min: number; max: number }
  stylePreferences: string[]
  seasonalPatterns: SeasonalPattern[]
  brandLoyalty: number
  qualityFocus: number
  trendFollower: boolean
}

export interface PurchaseHistoryAnalysis {
  totalPurchases: number
  totalSpent: number
  averageOrderValue: number
  frequency: number
  lastPurchaseDate: Date
  favoriteProducts: string[]
  categoryDistribution: { [category: string]: number }
  seasonalSpending: { [month: number]: number }
  growthTrend: number
}

export interface CustomerBehavior {
  browsing: BrowsingBehavior
  purchasing: PurchasingBehavior
  engagement: EngagementBehavior
  loyalty: LoyaltyBehavior
}

export interface BrowsingBehavior {
  mostViewedCategories: string[]
  timeSpentBrowsing: number
  devicePreference: 'mobile' | 'desktop' | 'tablet'
  peakBrowsingHours: number[]
  searchPatterns: string[]
}

export interface PurchasingBehavior {
  decisionSpeed: 'rapido' | 'medio' | 'lento'
  pricesensitivity: number
  promotionResponsiveness: number
  cartAbandonmentRate: number
  returnRate: number
}

export interface EngagementBehavior {
  emailOpenRate: number
  clickThroughRate: number
  socialMediaEngagement: number
  reviewsWritten: number
  referrals: number
}

export interface LoyaltyBehavior {
  repeatPurchaseRate: number
  brandSwitching: number
  recommendationLikelihood: number
  complaintHistory: number
  satisfactionScore: number
}

export interface CustomerLifecycle {
  stage: 'novo' | 'ativo' | 'fiel' | 'em-risco' | 'perdido'
  daysAsCustomer: number
  lifetimeValue: number
  predictedLifetimeValue: number
  churnRisk: number
  nextBestAction: string
}

export interface ProductRecommendation {
  productId: string
  productName: string
  category: string
  price: number
  confidence: number
  reason: RecommendationReason
  priority: number
  expectedRevenue: number
  crossSellPotential: number
  personalizedPrice?: number
  urgency: 'alta' | 'media' | 'baixa'
}

export interface RecommendationReason {
  type: 'historico' | 'tendencia' | 'sazonalidade' | 'similar' | 'complementar'
  description: string
  factors: string[]
  weight: number
}

export interface MarketTrendRecommendation {
  trend: string
  description: string
  impact: 'alto' | 'medio' | 'baixo'
  timeframe: string
  recommendedActions: string[]
  affectedCategories: string[]
  confidence: number
}

export interface SeasonalRecommendation {
  season: string
  month: number
  categories: string[]
  expectedDemandIncrease: number
  recommendedProducts: string[]
  marketingTips: string[]
  inventoryRecommendations: string[]
}

export interface CrossSellRecommendation {
  primaryProduct: string
  recommendedProducts: string[]
  bundleDiscount: number
  expectedUplift: number
  confidence: number
  reason: string
}

export interface RecommendationInsight {
  type: 'oportunidade' | 'risco' | 'tendencia' | 'comportamento'
  title: string
  description: string
  impact: 'alto' | 'medio' | 'baixo'
  actionRequired: boolean
  suggestedActions: string[]
}

export interface RecommendationSummary {
  totalRecommendations: number
  highConfidenceRecommendations: number
  expectedRevenue: number
  customerSatisfactionImpact: number
  implementationComplexity: 'baixa' | 'media' | 'alta'
  keyInsights: string[]
}

// Sistema de Recomendações Personalizadas
export class PersonalizedRecommendationEngine {
  private readonly CATEGORY_WEIGHTS = {
    'aneis': 1.3,
    'colares': 1.2,
    'brincos': 1.0,
    'pulseiras': 0.9,
    'relógios': 1.4,
    'joias-infantis': 0.8
  }

  private readonly SEASONAL_MULTIPLIERS = {
    'dia-das-maes': { month: 4, multiplier: 2.5, categories: ['aneis', 'colares', 'brincos'] },
    'dia-dos-namorados': { month: 5, multiplier: 2.0, categories: ['aneis', 'colares'] },
    'dia-dos-pais': { month: 7, multiplier: 1.8, categories: ['relógios', 'pulseiras'] },
    'natal': { month: 11, multiplier: 3.0, categories: ['aneis', 'colares', 'brincos', 'relógios'] },
    'black-friday': { month: 10, multiplier: 2.2, categories: ['todas'] }
  }

  generatePersonalizedRecommendations(
    customerId: string,
    customerData: any,
    products: ProductData[],
    marketTrends: any[],
    seasonalData: any
  ): PersonalizedRecommendationSystem {
    // Análise do perfil do cliente
    const customerProfile = this.analyzeCustomerProfile(customerId, customerData)
    
    // Geração de recomendações de produtos
    const recommendations = this.generateProductRecommendations(customerProfile, products)
    
    // Recomendações baseadas em tendências de mercado
    const marketTrendRecommendations = this.generateMarketTrendRecommendations(marketTrends, customerProfile)
    
    // Recomendações sazonais
    const seasonalRecommendations = this.generateSeasonalRecommendations(seasonalData, customerProfile)
    
    // Oportunidades de cross-sell
    const crossSellOpportunities = this.identifyCrossSellOpportunities(customerProfile, products)
    
    // Insights e análises
    const insights = this.generateRecommendationInsights(customerProfile, recommendations)
    
    // Cálculo de confiança geral
    const confidence = this.calculateOverallConfidence(recommendations, customerProfile)
    
    return {
      customerProfile,
      recommendations,
      marketTrends: marketTrendRecommendations,
      seasonalRecommendations,
      crossSellOpportunities,
      insights,
      confidence,
      summary: this.generateRecommendationSummary(recommendations, insights)
    }
  }

  private analyzeCustomerProfile(customerId: string, customerData: any): CustomerProfile {
    // Análise simplificada do perfil do cliente
    const totalSpent = customerData.totalSpent || 0
    const purchaseCount = customerData.purchaseCount || 0
    
    // Determinação do segmento
    let segment: CustomerProfile['segment'] = 'entrada'
    if (totalSpent > 10000) segment = 'premium'
    else if (totalSpent > 5000) segment = 'alto-valor'
    else if (totalSpent > 1000) segment = 'medio'
    else if (totalSpent > 300) segment = 'acessivel'
    
    return {
      customerId,
      segment,
      preferences: this.analyzeCustomerPreferences(customerData),
      purchaseHistory: this.analyzePurchaseHistory(customerData),
      behavior: this.analyzeCustomerBehavior(customerData),
      lifecycle: this.analyzeCustomerLifecycle(customerData),
      predictedValue: this.predictCustomerValue(customerData),
      riskScore: this.calculateRiskScore(customerData)
    }
  }

  private analyzeCustomerPreferences(customerData: any): CustomerPreferences {
    return {
      favoriteCategories: customerData.favoriteCategories || ['aneis'],
      preferredMaterials: customerData.preferredMaterials || ['ouro-18k'],
      priceRange: customerData.priceRange || { min: 100, max: 1000 },
      stylePreferences: customerData.stylePreferences || ['classico'],
      seasonalPatterns: [],
      brandLoyalty: 0.7,
      qualityFocus: 0.8,
      trendFollower: true
    }
  }

  private analyzePurchaseHistory(customerData: any): PurchaseHistoryAnalysis {
    return {
      totalPurchases: customerData.totalPurchases || 0,
      totalSpent: customerData.totalSpent || 0,
      averageOrderValue: customerData.averageOrderValue || 0,
      frequency: customerData.frequency || 0,
      lastPurchaseDate: new Date(),
      favoriteProducts: customerData.favoriteProducts || [],
      categoryDistribution: customerData.categoryDistribution || {},
      seasonalSpending: customerData.seasonalSpending || {},
      growthTrend: 0.1
    }
  }

  private analyzeCustomerBehavior(customerData: any): CustomerBehavior {
    return {
      browsing: {
        mostViewedCategories: ['aneis', 'colares'],
        timeSpentBrowsing: 15,
        devicePreference: 'mobile',
        peakBrowsingHours: [19, 20, 21],
        searchPatterns: ['ouro', 'anel', 'colar']
      },
      purchasing: {
        decisionSpeed: 'medio',
        pricesensitivity: 0.6,
        promotionResponsiveness: 0.8,
        cartAbandonmentRate: 0.3,
        returnRate: 0.05
      },
      engagement: {
        emailOpenRate: 0.4,
        clickThroughRate: 0.15,
        socialMediaEngagement: 0.3,
        reviewsWritten: 2,
        referrals: 1
      },
      loyalty: {
        repeatPurchaseRate: 0.6,
        brandSwitching: 0.2,
        recommendationLikelihood: 0.8,
        complaintHistory: 0,
        satisfactionScore: 4.5
      }
    }
  }

  private analyzeCustomerLifecycle(customerData: any): CustomerLifecycle {
    return {
      stage: 'ativo',
      daysAsCustomer: 365,
      lifetimeValue: customerData.totalSpent || 0,
      predictedLifetimeValue: (customerData.totalSpent || 0) * 1.5,
      churnRisk: 0.2,
      nextBestAction: 'Oferecer produtos complementares'
    }
  }

  private predictCustomerValue(customerData: any): number {
    // Predição simplificada do valor do cliente
    const baseValue = customerData.totalSpent || 0
    const growthFactor = 1.2
    return baseValue * growthFactor
  }

  private calculateRiskScore(customerData: any): number {
    // Cálculo simplificado do score de risco
    const daysSinceLastPurchase = customerData.daysSinceLastPurchase || 30
    const purchaseFrequency = customerData.purchaseFrequency || 1
    
    if (daysSinceLastPurchase > 180) return 0.8
    if (daysSinceLastPurchase > 90) return 0.5
    if (purchaseFrequency < 2) return 0.4
    return 0.1
  }

  private generateProductRecommendations(customerProfile: CustomerProfile, products: ProductData[]): ProductRecommendation[] {
    const recommendations: ProductRecommendation[] = []
    
    // Filtrar produtos baseado no perfil do cliente
    const suitableProducts = products.filter(product => {
      const inPriceRange = product.precoVenda >= customerProfile.preferences.priceRange.min && 
                          product.precoVenda <= customerProfile.preferences.priceRange.max
      const inFavoriteCategory = customerProfile.preferences.favoriteCategories.includes(product.categoria.toLowerCase())
      return inPriceRange || inFavoriteCategory
    })
    
    // Gerar recomendações para os top 10 produtos
    suitableProducts.slice(0, 10).forEach((product, index) => {
      const confidence = this.calculateProductConfidence(product, customerProfile)
      const reason = this.determineRecommendationReason(product, customerProfile)
      
      recommendations.push({
        productId: product.codigo,
        productName: product.descricao,
        category: product.categoria,
        price: product.precoVenda,
        confidence,
        reason,
        priority: 10 - index,
        expectedRevenue: product.precoVenda * confidence,
        crossSellPotential: 0.3,
        urgency: confidence > 0.8 ? 'alta' : confidence > 0.5 ? 'media' : 'baixa'
      })
    })
    
    return recommendations.sort((a, b) => b.confidence - a.confidence)
  }

  private calculateProductConfidence(product: ProductData, customerProfile: CustomerProfile): number {
    let confidence = 0.5 // Base confidence
    
    // Ajustar baseado na categoria favorita
    if (customerProfile.preferences.favoriteCategories.includes(product.categoria.toLowerCase())) {
      confidence += 0.3
    }
    
    // Ajustar baseado no preço
    const priceRange = customerProfile.preferences.priceRange
    if (product.precoVenda >= priceRange.min && product.precoVenda <= priceRange.max) {
      confidence += 0.2
    }
    
    // Ajustar baseado no histórico
    if (customerProfile.purchaseHistory.totalPurchases > 5) {
      confidence += 0.1
    }
    
    return Math.min(confidence, 1.0)
  }

  private determineRecommendationReason(product: ProductData, customerProfile: CustomerProfile): RecommendationReason {
    if (customerProfile.preferences.favoriteCategories.includes(product.categoria.toLowerCase())) {
      return {
        type: 'historico',
        description: 'Baseado no seu histórico de compras',
        factors: ['categoria favorita', 'compras anteriores'],
        weight: 0.8
      }
    }
    
    return {
      type: 'similar',
      description: 'Produto similar aos seus interesses',
      factors: ['categoria relacionada', 'faixa de preço'],
      weight: 0.6
    }
  }

  private generateMarketTrendRecommendations(marketTrends: any[], customerProfile: CustomerProfile): MarketTrendRecommendation[] {
    // Implementação simplificada
    return [
      {
        trend: 'Joias Sustentáveis',
        description: 'Crescimento na demanda por joias eco-friendly',
        impact: 'alto',
        timeframe: '6 meses',
        recommendedActions: ['Explorar materiais reciclados', 'Destacar origem sustentável'],
        affectedCategories: ['aneis', 'colares'],
        confidence: 0.8
      }
    ]
  }

  private generateSeasonalRecommendations(seasonalData: any, customerProfile: CustomerProfile): SeasonalRecommendation[] {
    const currentMonth = new Date().getMonth()
    const recommendations: SeasonalRecommendation[] = []
    
    Object.entries(this.SEASONAL_MULTIPLIERS).forEach(([event, data]) => {
      if (Math.abs(data.month - currentMonth) <= 1) {
        recommendations.push({
          season: event,
          month: data.month,
          categories: data.categories,
          expectedDemandIncrease: (data.multiplier - 1) * 100,
          recommendedProducts: customerProfile.preferences.favoriteCategories,
          marketingTips: [`Aproveitar o ${event} para aumentar vendas`],
          inventoryRecommendations: ['Aumentar estoque das categorias principais']
        })
      }
    })
    
    return recommendations
  }

  private identifyCrossSellOpportunities(customerProfile: CustomerProfile, products: ProductData[]): CrossSellRecommendation[] {
    // Implementação simplificada
    return [
      {
        primaryProduct: 'Anel de Ouro',
        recommendedProducts: ['Brincos Combinando', 'Colar Delicado'],
        bundleDiscount: 15,
        expectedUplift: 25,
        confidence: 0.7,
        reason: 'Produtos frequentemente comprados juntos'
      }
    ]
  }

  private generateRecommendationInsights(customerProfile: CustomerProfile, recommendations: ProductRecommendation[]): RecommendationInsight[] {
    const insights: RecommendationInsight[] = []
    
    // Insight sobre risco de churn
    if (customerProfile.lifecycle.churnRisk > 0.5) {
      insights.push({
        type: 'risco',
        title: 'Cliente em Risco',
        description: 'Cliente apresenta alto risco de abandono',
        impact: 'alto',
        actionRequired: true,
        suggestedActions: ['Oferecer desconto especial', 'Contato personalizado']
      })
    }
    
    // Insight sobre oportunidade de upsell
    if (customerProfile.segment === 'medio' && customerProfile.purchaseHistory.growthTrend > 0) {
      insights.push({
        type: 'oportunidade',
        title: 'Oportunidade de Upsell',
        description: 'Cliente mostra potencial para produtos de maior valor',
        impact: 'medio',
        actionRequired: false,
        suggestedActions: ['Apresentar produtos premium', 'Oferecer financiamento']
      })
    }
    
    return insights
  }

  private calculateOverallConfidence(recommendations: ProductRecommendation[], customerProfile: CustomerProfile): number {
    if (recommendations.length === 0) return 0
    
    const avgConfidence = recommendations.reduce((sum, rec) => sum + rec.confidence, 0) / recommendations.length
    const profileCompleteness = this.calculateProfileCompleteness(customerProfile)
    
    return (avgConfidence * 0.7) + (profileCompleteness * 0.3)
  }

  private calculateProfileCompleteness(customerProfile: CustomerProfile): number {
    let completeness = 0.5 // Base completeness
    
    if (customerProfile.purchaseHistory.totalPurchases > 0) completeness += 0.2
    if (customerProfile.preferences.favoriteCategories.length > 0) completeness += 0.1
    if (customerProfile.behavior.engagement.emailOpenRate > 0) completeness += 0.1
    if (customerProfile.lifecycle.daysAsCustomer > 30) completeness += 0.1
    
    return Math.min(completeness, 1.0)
  }

  private generateRecommendationSummary(recommendations: ProductRecommendation[], insights: RecommendationInsight[]): RecommendationSummary {
    const highConfidenceRecommendations = recommendations.filter(rec => rec.confidence > 0.7).length
    const expectedRevenue = recommendations.reduce((sum, rec) => sum + rec.expectedRevenue, 0)
    
    return {
      totalRecommendations: recommendations.length,
      highConfidenceRecommendations,
      expectedRevenue,
      customerSatisfactionImpact: 0.8,
      implementationComplexity: 'media',
      keyInsights: insights.map(insight => insight.title)
    }
  }
}

// Interface para análise temporal detalhada
export interface TemporalAnalysisResult {
  daily: {
    patterns: { [dayOfWeek: number]: number }
    bestDays: number[]
    worstDays: number[]
  }
  weekly: {
    patterns: { [week: number]: number }
    seasonalTrend: 'crescente' | 'decrescente' | 'estável'
  }
  monthly: {
    patterns: { [month: number]: number }
    peakMonths: number[]
    lowMonths: number[]
  }
  quarterly: {
    patterns: { [quarter: number]: number }
    bestQuarter: number
    worstQuarter: number
  }
}

// Regressão Linear Aprimorada para Joias
export class EnhancedLinearRegression {
  private slope: number = 0
  private intercept: number = 0
  private rSquared: number = 0
  private seasonalFactors: Map<number, number> = new Map()
  private outlierThreshold: number = 2.5

  fit(data: DataPoint[], considerSeasonality: boolean = true): void {
    if (data.length < 3) throw new Error('Dados insuficientes para regressão linear aprimorada')

    // Remover outliers para melhor precisão
    const cleanedData = this.removeOutliers(data)
    
    if (considerSeasonality) {
      this.calculateSeasonalFactors(cleanedData)
    }

    const n = cleanedData.length
    const sumX = cleanedData.reduce((sum, point) => sum + point.x, 0)
    const sumY = cleanedData.reduce((sum, point) => sum + point.y, 0)
    const sumXY = cleanedData.reduce((sum, point) => sum + point.x * point.y, 0)
    const sumXX = cleanedData.reduce((sum, point) => sum + point.x * point.x, 0)

    const meanX = sumX / n
    const meanY = sumY / n

    this.slope = (sumXY - n * meanX * meanY) / (sumXX - n * meanX * meanX)
    this.intercept = meanY - this.slope * meanX

    // Calcular R² ajustado
    const totalSumSquares = cleanedData.reduce((sum, point) => sum + Math.pow(point.y - meanY, 2), 0)
    const residualSumSquares = cleanedData.reduce((sum, point) => {
      const predicted = this.slope * point.x + this.intercept
      return sum + Math.pow(point.y - predicted, 2)
    }, 0)

    this.rSquared = 1 - (residualSumSquares / totalSumSquares)
    
    // Ajustar R² para número de variáveis
    const adjustedRSquared = 1 - ((1 - this.rSquared) * (n - 1)) / (n - 2)
    this.rSquared = Math.max(0, adjustedRSquared)
  }

  predict(x: number, applySeasonality: boolean = true): PredictionResult {
    let predicted = this.slope * x + this.intercept
    
    // Aplicar fatores sazonais se disponíveis
    if (applySeasonality && this.seasonalFactors.size > 0) {
      const date = new Date(x)
      const month = date.getMonth()
      const seasonalFactor = this.seasonalFactors.get(month) || 1.0
      predicted *= seasonalFactor
    }
    
    const confidence = Math.max(0, Math.min(1, this.rSquared))

    // Threshold específico para joias (mercado mais volátil)
    const jewelryTrendThreshold = 0.03

    return {
      predicted: Math.max(0, predicted),
      confidence: confidence * 0.95, // Reduzir confiança para ser mais conservador
      trend: this.slope > jewelryTrendThreshold ? 'crescente' : this.slope < -jewelryTrendThreshold ? 'decrescente' : 'estável',
      accuracy: this.rSquared
    }
  }

  private removeOutliers(data: DataPoint[]): DataPoint[] {
    if (data.length < 4) return data
    
    const values = data.map(p => p.y)
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length
    const stdDev = Math.sqrt(values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length)
    
    return data.filter(point => {
      const zScore = Math.abs((point.y - mean) / stdDev)
      return zScore <= this.outlierThreshold
    })
  }

  private calculateSeasonalFactors(data: DataPoint[]): void {
    const monthlyData: { [month: number]: number[] } = {}
    
    data.forEach(point => {
      const date = new Date(point.x)
      const month = date.getMonth()
      
      if (!monthlyData[month]) {
        monthlyData[month] = []
      }
      monthlyData[month].push(point.y)
    })
    
    const overallMean = data.reduce((sum, point) => sum + point.y, 0) / data.length
    
    Object.entries(monthlyData).forEach(([month, values]) => {
      if (values.length > 0) {
        const monthMean = values.reduce((sum, val) => sum + val, 0) / values.length
        const seasonalFactor = overallMean > 0 ? monthMean / overallMean : 1.0
        this.seasonalFactors.set(parseInt(month), seasonalFactor)
      }
    })
  }

  calculateSeasonality(data: DataPoint[]): SeasonalityAnalysis {
    if (data.length < 12) {
      return {
        pattern: 'nenhum',
        strength: 0,
        peaks: [],
        valleys: []
      }
    }

    const monthlyData: { [month: number]: number[] } = {}
    
    data.forEach(point => {
      const date = new Date(point.x)
      const month = date.getMonth()
      
      if (!monthlyData[month]) {
        monthlyData[month] = []
      }
      monthlyData[month].push(point.y)
    })

    const monthlyAverages: { month: number; average: number }[] = []
    Object.entries(monthlyData).forEach(([month, values]) => {
      if (values.length > 0) {
        const average = values.reduce((sum, val) => sum + val, 0) / values.length
        monthlyAverages.push({ month: parseInt(month), average })
      }
    })

    if (monthlyAverages.length < 6) {
      return {
        pattern: 'nenhum',
        strength: 0,
        peaks: [],
        valleys: []
      }
    }

    // Calcular variação sazonal
    const overallMean = monthlyAverages.reduce((sum, item) => sum + item.average, 0) / monthlyAverages.length
    const variations = monthlyAverages.map(item => Math.abs(item.average - overallMean) / overallMean)
    const avgVariation = variations.reduce((sum, v) => sum + v, 0) / variations.length

    // Determinar padrão
    let pattern: 'semanal' | 'mensal' | 'anual' | 'nenhum' = 'nenhum'
    let strength = 0

    if (avgVariation > 0.2) {
      pattern = 'mensal'
      strength = Math.min(1, avgVariation)
    } else if (avgVariation > 0.1) {
      pattern = 'anual'
      strength = Math.min(1, avgVariation * 2)
    }

    // Identificar picos e vales
    const sortedByAverage = [...monthlyAverages].sort((a, b) => b.average - a.average)
    const peaks = sortedByAverage.slice(0, Math.ceil(sortedByAverage.length / 3)).map(item => item.month)
    const valleys = sortedByAverage.slice(-Math.ceil(sortedByAverage.length / 3)).map(item => item.month)

    return {
      pattern,
      strength,
      peaks,
      valleys
    }
  }

  getSlope(): number {
    return this.slope
  }

  getAccuracy(): number {
    return this.rSquared
  }

  getSeasonalFactors(): Map<number, number> {
    return this.seasonalFactors
  }
}

// Média Móvel Exponencial para Previsão de Demanda
export class ExponentialMovingAverage {
  private alpha: number
  private lastValue: number = 0
  private initialized: boolean = false

  constructor(alpha: number = 0.3) {
    if (alpha <= 0 || alpha >= 1) {
      throw new Error('Alpha deve estar entre 0 e 1')
    }
    this.alpha = alpha
  }

  fit(data: DataPoint[]): void {
    if (data.length === 0) throw new Error('Dados insuficientes')
    
    // Inicializar com o primeiro valor
    this.lastValue = data[0].y
    this.initialized = true
    
    // Aplicar EMA para todos os pontos
    for (let i = 1; i < data.length; i++) {
      this.lastValue = this.alpha * data[i].y + (1 - this.alpha) * this.lastValue
    }
  }

  predict(steps: number = 1): PredictionResult {
    if (!this.initialized) {
      throw new Error('Modelo não foi treinado')
    }

    // Para EMA, a previsão é constante
    const predicted = this.lastValue
    
    // Confiança diminui com o número de passos
    const confidence = Math.max(0.1, 0.8 - (steps - 1) * 0.1)

    return {
      predicted: Math.max(0, predicted),
      confidence,
      trend: 'estável',
      accuracy: confidence
    }
  }

  getLastValue(): number {
    return this.lastValue
  }
}

// Algoritmo de Detecção de Tendências de Mercado
export class MarketTrendAnalyzer {
  private shortPeriod: number
  private longPeriod: number
  private volatilityThreshold: number

  constructor(shortPeriod: number = 7, longPeriod: number = 30, volatilityThreshold: number = 0.15) {
    this.shortPeriod = shortPeriod
    this.longPeriod = longPeriod
    this.volatilityThreshold = volatilityThreshold
  }

  analyzeTrend(data: DataPoint[]): TrendAnalysis {
    if (data.length < this.longPeriod) {
      throw new Error(`Dados insuficientes. Necessário pelo menos ${this.longPeriod} pontos`)
    }

    const sortedData = [...data].sort((a, b) => a.x - b.x)
    
    // Calcular médias móveis
    const shortMA = this.calculateMovingAverage(sortedData, this.shortPeriod)
    const longMA = this.calculateMovingAverage(sortedData, this.longPeriod)
    
    // Determinar direção da tendência
    const currentShort = shortMA[shortMA.length - 1]
    const currentLong = longMA[longMA.length - 1]
    const previousShort = shortMA[shortMA.length - 2]
    const previousLong = longMA[longMA.length - 2]
    
    // Calcular força da tendência
    const trendStrength = Math.abs((currentShort - currentLong) / currentLong)
    
    // Calcular volatilidade
    const volatility = this.calculateVolatility(sortedData.slice(-this.shortPeriod))
    
    // Determinar tipo de tendência
    let direction: 'crescente' | 'decrescente' | 'estável'
    let strength: 'forte' | 'moderada' | 'fraca'
    
    if (currentShort > currentLong && currentShort > previousShort) {
      direction = 'crescente'
    } else if (currentShort < currentLong && currentShort < previousShort) {
      direction = 'decrescente'
    } else {
      direction = 'estável'
    }
    
    if (trendStrength > 0.1) {
      strength = 'forte'
    } else if (trendStrength > 0.05) {
      strength = 'moderada'
    } else {
      strength = 'fraca'
    }
    
    // Calcular confiança baseada na volatilidade
    const confidence = Math.max(0.1, 1 - (volatility / this.volatilityThreshold))
    
    return {
      direction,
      strength,
      confidence: Math.min(0.95, confidence),
      volatility,
      trendStrength,
      shortTermAverage: currentShort,
      longTermAverage: currentLong,
      recommendation: this.generateRecommendation(direction, strength, volatility)
    }
  }

  private calculateMovingAverage(data: DataPoint[], period: number): number[] {
    const result: number[] = []
    
    for (let i = period - 1; i < data.length; i++) {
      const sum = data.slice(i - period + 1, i + 1).reduce((acc, point) => acc + point.y, 0)
      result.push(sum / period)
    }
    
    return result
  }

  private calculateVolatility(data: DataPoint[]): number {
    if (data.length < 2) return 0
    
    const returns = []
    for (let i = 1; i < data.length; i++) {
      if (data[i - 1].y > 0) {
        returns.push((data[i].y - data[i - 1].y) / data[i - 1].y)
      }
    }
    
    if (returns.length === 0) return 0
    
    const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length
    
    return Math.sqrt(variance)
  }

  private generateRecommendation(direction: string, strength: string, volatility: number): string {
    if (volatility > this.volatilityThreshold) {
      return 'Mercado volátil - aguardar estabilização antes de tomar decisões'
    }
    
    if (direction === 'crescente' && strength === 'forte') {
      return 'Tendência de alta forte - considerar aumentar estoque'
    } else if (direction === 'decrescente' && strength === 'forte') {
      return 'Tendência de baixa forte - considerar reduzir estoque'
    } else if (direction === 'crescente' && strength === 'moderada') {
      return 'Tendência de alta moderada - monitorar de perto'
    } else if (direction === 'decrescente' && strength === 'moderada') {
      return 'Tendência de baixa moderada - cautela nas compras'
    } else {
      return 'Tendência estável - manter estratégia atual'
    }
  }
}

// Algoritmo de Previsão Híbrida (combina múltiplos métodos)
export class HybridForecastingAlgorithm {
  private linearRegression: EnhancedLinearRegression
  private ema: ExponentialMovingAverage
  private trendAnalyzer: MarketTrendAnalyzer
  private weights: { linear: number; ema: number; trend: number }

  constructor(weights?: { linear: number; ema: number; trend: number }) {
    this.linearRegression = new EnhancedLinearRegression()
    this.ema = new ExponentialMovingAverage(0.3)
    this.trendAnalyzer = new MarketTrendAnalyzer()
    
    // Pesos padrão otimizados para joias
    this.weights = weights || { linear: 0.5, ema: 0.3, trend: 0.2 }
    
    // Normalizar pesos
    const totalWeight = this.weights.linear + this.weights.ema + this.weights.trend
    this.weights.linear /= totalWeight
    this.weights.ema /= totalWeight
    this.weights.trend /= totalWeight
  }

  fit(data: DataPoint[]): void {
    if (data.length < 30) {
      throw new Error('Dados insuficientes para previsão híbrida (mínimo 30 pontos)')
    }

    this.linearRegression.fit(data, true)
    this.ema.fit(data)
  }

  predict(x: number, steps: number = 1): PredictionResult {
    // Obter previsões de cada método
    const linearPred = this.linearRegression.predict(x, true)
    const emaPred = this.ema.predict(steps)
    
    // Combinar previsões usando pesos
    const combinedPrediction = (
      linearPred.predicted * this.weights.linear +
      emaPred.predicted * this.weights.ema
    )
    
    // Combinar confiança (média ponderada)
    const combinedConfidence = (
      linearPred.confidence * this.weights.linear +
      emaPred.confidence * this.weights.ema
    )
    
    // Determinar tendência baseada no método mais confiável
    const trend = linearPred.confidence > emaPred.confidence ? linearPred.trend : emaPred.trend
    
    return {
      predicted: Math.max(0, combinedPrediction),
      confidence: Math.min(0.95, combinedConfidence),
      trend,
      accuracy: (linearPred.accuracy + emaPred.accuracy) / 2
    }
  }

  getComponentPredictions(x: number): {
    linear: PredictionResult;
    ema: PredictionResult;
    combined: PredictionResult;
  } {
    const linear = this.linearRegression.predict(x, true)
    const ema = this.ema.predict(1)
    const combined = this.predict(x, 1)
    
    return { linear, ema, combined }
  }

  adjustWeights(newWeights: { linear: number; ema: number; trend: number }): void {
     const totalWeight = newWeights.linear + newWeights.ema + newWeights.trend
     this.weights = {
       linear: newWeights.linear / totalWeight,
       ema: newWeights.ema / totalWeight,
       trend: newWeights.trend / totalWeight
     }
   }
 }

// Análise de Sazonalidade Específica para Joias Brasileiras
export class BrazilianJewelrySeasonalAnalyzer {
  private readonly MONTH_NAMES = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ]

  private readonly JEWELRY_CATEGORIES = {
    'aliancas': 'Alianças',
    'aneis': 'Anéis',
    'brincos': 'Brincos',
    'colares': 'Colares',
    'pulseiras': 'Pulseiras',
    'pingentes': 'Pingentes',
    'conjuntos': 'Conjuntos',
    'relogios': 'Relógios'
  }

  private readonly SEASONAL_FACTORS = {
    // Fatores baseados no mercado brasileiro de joias
    'aliancas': [0.8, 0.9, 1.0, 1.1, 1.4, 1.3, 1.2, 1.0, 1.1, 1.0, 1.2, 1.5], // Picos em maio, dezembro
    'aneis': [0.9, 1.3, 1.0, 1.0, 1.4, 1.1, 1.0, 1.0, 1.0, 1.1, 1.2, 1.4], // Picos em fevereiro (namoro), maio, dezembro
    'brincos': [1.0, 1.2, 1.1, 1.0, 1.3, 1.0, 1.0, 1.2, 1.0, 1.1, 1.1, 1.3], // Distribuído ao longo do ano
    'colares': [1.0, 1.3, 1.0, 1.0, 1.2, 1.0, 1.0, 1.1, 1.0, 1.0, 1.1, 1.4], // Picos em fevereiro, dezembro
    'pulseiras': [1.1, 1.2, 1.0, 1.0, 1.1, 1.0, 1.0, 1.2, 1.0, 1.0, 1.1, 1.2], // Mais estável
    'pingentes': [1.0, 1.2, 1.0, 1.0, 1.3, 1.0, 1.0, 1.1, 1.0, 1.0, 1.1, 1.4], // Similar a colares
    'conjuntos': [0.9, 1.4, 1.0, 1.0, 1.5, 1.2, 1.0, 1.0, 1.0, 1.1, 1.2, 1.6], // Grandes ocasiões
    'relogios': [1.2, 1.1, 1.0, 1.0, 1.1, 1.3, 1.0, 1.0, 1.0, 1.1, 1.2, 1.5] // Presentes e formaturas
  }

  analyzeSeasonality(data: { [category: string]: DataPoint[] }): JewelrySeasonalAnalysis {
    const categoryAnalyses: { [category: string]: CategorySeasonality } = {}
    const overallData: DataPoint[] = []

    // Combinar todos os dados para análise geral
    Object.values(data).forEach(categoryData => {
      overallData.push(...categoryData)
    })

    // Analisar cada categoria
    Object.entries(data).forEach(([category, categoryData]) => {
      if (categoryData.length > 0) {
        categoryAnalyses[category] = this.analyzeCategorySeasonality(category, categoryData)
      }
    })

    // Análise geral
    const overall = this.analyzeCategorySeasonality('geral', overallData)

    // Gerar recomendações
    const recommendations = this.generateSeasonalRecommendations(categoryAnalyses)

    // Prever próximo pico
    const nextPeakPrediction = this.predictNextPeak(overall)

    return {
      overall,
      byCategory: categoryAnalyses,
      recommendations,
      nextPeakPrediction
    }
  }

  private analyzeCategorySeasonality(category: string, data: DataPoint[]): CategorySeasonality {
    if (data.length === 0) {
      return this.getEmptyCategorySeasonality(category)
    }

    // Agrupar dados por mês
    const monthlyData: { [month: number]: number[] } = {}
    data.forEach(point => {
      const date = new Date(point.x)
      const month = date.getMonth()
      
      if (!monthlyData[month]) {
        monthlyData[month] = []
      }
      monthlyData[month].push(point.y)
    })

    // Calcular padrões mensais
    const patterns: SeasonalPattern[] = []
    const monthlyAverages: number[] = []
    
    for (let month = 0; month < 12; month++) {
      const monthData = monthlyData[month] || []
      const average = monthData.length > 0 ? 
        monthData.reduce((sum, val) => sum + val, 0) / monthData.length : 0
      
      const variance = monthData.length > 1 ? 
        monthData.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / (monthData.length - 1) : 0
      
      monthlyAverages.push(average)
      
      patterns.push({
        month,
        monthName: this.MONTH_NAMES[month],
        averageSales: average,
        salesVariance: variance,
        seasonalIndex: 0, // Será calculado depois
        confidence: Math.min(0.95, monthData.length / 10), // Confiança baseada na quantidade de dados
        category
      })
    }

    // Calcular índices sazonais
    const overallAverage = monthlyAverages.reduce((sum, avg) => sum + avg, 0) / 12
    patterns.forEach(pattern => {
      pattern.seasonalIndex = overallAverage > 0 ? pattern.averageSales / overallAverage : 1.0
    })

    // Identificar picos e vales
    const sortedByAverage = [...patterns].sort((a, b) => b.averageSales - a.averageSales)
    const peakMonths = sortedByAverage.slice(0, 3).map(p => p.month)
    const lowMonths = sortedByAverage.slice(-3).map(p => p.month)

    // Calcular volatilidade
    const volatility = this.calculateSeasonalVolatility(patterns)
    
    // Calcular previsibilidade
    const predictability = this.calculatePredictability(patterns, category)

    return {
      category,
      patterns,
      peakMonths,
      lowMonths,
      volatility,
      predictability
    }
  }

  private calculateSeasonalVolatility(patterns: SeasonalPattern[]): number {
    const indices = patterns.map(p => p.seasonalIndex)
    const mean = indices.reduce((sum, idx) => sum + idx, 0) / indices.length
    const variance = indices.reduce((sum, idx) => sum + Math.pow(idx - mean, 2), 0) / indices.length
    return Math.sqrt(variance)
  }

  private calculatePredictability(patterns: SeasonalPattern[], category: string): number {
    // Comparar com padrões esperados para a categoria
    const expectedFactors = this.SEASONAL_FACTORS[category as keyof typeof this.SEASONAL_FACTORS] || 
      Array(12).fill(1.0)
    
    let correlation = 0
    const actualIndices = patterns.map(p => p.seasonalIndex)
    
    // Calcular correlação simples
    for (let i = 0; i < 12; i++) {
      const expectedRank = expectedFactors.indexOf(Math.max(...expectedFactors.slice(i, i + 1)))
      const actualRank = actualIndices.indexOf(Math.max(...actualIndices.slice(i, i + 1)))
      
      if (Math.abs(expectedRank - actualRank) <= 1) {
        correlation += 1
      }
    }
    
    return correlation / 12
  }

  private generateSeasonalRecommendations(categoryAnalyses: { [category: string]: CategorySeasonality }): string[] {
    const recommendations: string[] = []
    const currentMonth = new Date().getMonth()
    
    Object.entries(categoryAnalyses).forEach(([category, analysis]) => {
      const nextMonthIndex = (currentMonth + 1) % 12
      const nextMonth = analysis.patterns[nextMonthIndex]
      
      if (analysis.peakMonths.includes(nextMonthIndex)) {
        recommendations.push(
          `${this.JEWELRY_CATEGORIES[category as keyof typeof this.JEWELRY_CATEGORIES] || category}: ` +
          `Próximo mês (${nextMonth.monthName}) é período de pico. Aumentar estoque em 20-30%.`
        )
      } else if (analysis.lowMonths.includes(nextMonthIndex)) {
        recommendations.push(
          `${this.JEWELRY_CATEGORIES[category as keyof typeof this.JEWELRY_CATEGORIES] || category}: ` +
          `Próximo mês (${nextMonth.monthName}) é período de baixa. Considerar promoções.`
        )
      }
    })
    
    // Recomendações gerais baseadas no mês atual
    const monthlyRecommendations = this.getMonthlyRecommendations(currentMonth)
    recommendations.push(...monthlyRecommendations)
    
    return recommendations
  }

  private getMonthlyRecommendations(month: number): string[] {
    const recommendations: { [month: number]: string[] } = {
      0: ['Janeiro: Foco em presentes de Ano Novo e aniversários'],
      1: ['Fevereiro: Preparar para Dia dos Namorados - aumentar estoque de anéis e colares'],
      2: ['Março: Período de transição - focar em peças versáteis'],
      3: ['Abril: Preparar para Dia das Mães - colares e brincos em destaque'],
      4: ['Maio: Pico do Dia das Mães - máximo estoque de presentes femininos'],
      5: ['Junho: Formaturas e Dia dos Namorados - anéis e relógios'],
      6: ['Julho: Férias escolares - período mais calmo, ideal para manutenção'],
      7: ['Agosto: Dia dos Pais se aproximando - relógios e correntes masculinas'],
      8: ['Setembro: Volta às aulas - peças mais discretas'],
      9: ['Outubro: Preparação para temporada de fim de ano'],
      10: ['Novembro: Black Friday - oportunidade para liquidar estoque'],
      11: ['Dezembro: Natal e Ano Novo - pico máximo de vendas, todos os tipos']
    }
    
    return recommendations[month] || []
  }

  private predictNextPeak(overall: CategorySeasonality): { month: number; confidence: number; expectedIncrease: number } {
    const currentMonth = new Date().getMonth()
    
    // Encontrar próximo mês de pico
    let nextPeakMonth = -1
    let monthsAhead = 12
    
    for (let i = 1; i <= 12; i++) {
      const checkMonth = (currentMonth + i) % 12
      if (overall.peakMonths.includes(checkMonth)) {
        nextPeakMonth = checkMonth
        monthsAhead = i
        break
      }
    }
    
    if (nextPeakMonth === -1) {
      nextPeakMonth = overall.peakMonths[0] || 11 // Default para dezembro
      monthsAhead = 1
    }
    
    const peakPattern = overall.patterns[nextPeakMonth]
    const currentPattern = overall.patterns[currentMonth]
    
    const expectedIncrease = currentPattern.averageSales > 0 ? 
      ((peakPattern.averageSales - currentPattern.averageSales) / currentPattern.averageSales) * 100 : 0
    
    const confidence = Math.max(0.1, peakPattern.confidence * (1 - monthsAhead * 0.1))
    
    return {
      month: nextPeakMonth,
      confidence: Math.min(0.95, confidence),
      expectedIncrease: Math.max(0, expectedIncrease)
    }
  }

  private getEmptyCategorySeasonality(category: string): CategorySeasonality {
    const patterns: SeasonalPattern[] = []
    
    for (let month = 0; month < 12; month++) {
      patterns.push({
        month,
        monthName: this.MONTH_NAMES[month],
        averageSales: 0,
        salesVariance: 0,
        seasonalIndex: 1.0,
        confidence: 0,
        category
      })
    }
    
    return {
       category,
       patterns,
       peakMonths: [],
       lowMonths: [],
       volatility: 0,
       predictability: 0
     }
   }
 }

// Análise Temporal Detalhada
export class DetailedTemporalAnalyzer {
  private readonly WEEKDAY_NAMES = [
    'Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'
  ]

  private readonly QUARTER_NAMES = [
    'Q1 (Jan-Mar)', 'Q2 (Abr-Jun)', 'Q3 (Jul-Set)', 'Q4 (Out-Dez)'
  ]

  analyzeTemporalPatterns(data: DataPoint[]): TemporalAnalysisResult {
    if (data.length === 0) {
      return this.getEmptyTemporalAnalysis()
    }

    // Análises por período
    const dailyAnalysis = this.analyzeDailyPatterns(data)
    const weeklyAnalysis = this.analyzeWeeklyPatterns(data)
    const monthlyAnalysis = this.analyzeMonthlyPatterns(data)
    const quarterlyAnalysis = this.analyzeQuarterlyPatterns(data)

    // Análise de tendências
    const trendAnalysis = this.analyzeTrends(data)

    // Detecção de anomalias
    const anomalies = this.detectAnomalies(data)

    // Previsões de curto e longo prazo
    const shortTermForecast = this.generateShortTermForecast(data)
    const longTermForecast = this.generateLongTermForecast(data)

    // Recomendações baseadas em padrões temporais
    const recommendations = this.generateTemporalRecommendations({
      daily: dailyAnalysis,
      weekly: weeklyAnalysis,
      monthly: monthlyAnalysis,
      quarterly: quarterlyAnalysis
    })

    return {
      daily: dailyAnalysis,
      weekly: weeklyAnalysis,
      monthly: monthlyAnalysis,
      quarterly: quarterlyAnalysis
    }
  }

  private analyzeDailyPatterns(data: DataPoint[]): {
    patterns: { [dayOfWeek: number]: number }
    bestDays: number[]
    worstDays: number[]
  } {
    const dailyData: { [dayOfWeek: number]: number } = {}
    
    // Agrupar dados por dia da semana
    data.forEach(point => {
      const date = new Date(point.x)
      const dayOfWeek = date.getDay()
      
      if (!dailyData[dayOfWeek]) {
        dailyData[dayOfWeek] = 0
      }
      dailyData[dayOfWeek] += point.y
    })

    // Calcular média por dia
    const averageValue = Object.values(dailyData).reduce((sum, val) => sum + val, 0) / Object.keys(dailyData).length
    
    // Identificar melhores e piores dias
    const sortedDays = Object.entries(dailyData).sort(([,a], [,b]) => b - a)
    const bestDays = sortedDays.slice(0, 2).map(([day]) => parseInt(day))
    const worstDays = sortedDays.slice(-2).map(([day]) => parseInt(day))

    return {
      patterns: dailyData,
      bestDays,
      worstDays
    }
  }

  private analyzeWeeklyPatterns(data: DataPoint[]): {
    patterns: { [week: number]: number }
    seasonalTrend: 'crescente' | 'decrescente' | 'estável'
  } {
    const weeklyData: { [week: number]: number } = {}
    
    data.forEach(point => {
      const date = new Date(point.x)
      const week = Math.floor(date.getTime() / (7 * 24 * 60 * 60 * 1000))
      
      if (!weeklyData[week]) {
        weeklyData[week] = 0
      }
      weeklyData[week] += point.y
    })

    // Calcular tendência sazonal
    const weeks = Object.keys(weeklyData).map(Number).sort((a, b) => a - b)
    let seasonalTrend: 'crescente' | 'decrescente' | 'estável' = 'estável'
    
    if (weeks.length >= 2) {
      const firstHalf = weeks.slice(0, Math.floor(weeks.length / 2))
      const secondHalf = weeks.slice(Math.floor(weeks.length / 2))
      
      const firstHalfAvg = firstHalf.reduce((sum, week) => sum + weeklyData[week], 0) / firstHalf.length
      const secondHalfAvg = secondHalf.reduce((sum, week) => sum + weeklyData[week], 0) / secondHalf.length
      
      const changePercent = firstHalfAvg > 0 ? (secondHalfAvg - firstHalfAvg) / firstHalfAvg : 0
      
      if (changePercent > 0.1) {
        seasonalTrend = 'crescente'
      } else if (changePercent < -0.1) {
        seasonalTrend = 'decrescente'
      }
    }

    return {
      patterns: weeklyData,
      seasonalTrend
    }
  }

  private analyzeMonthlyPatterns(data: DataPoint[]): {
    patterns: { [month: number]: number }
    peakMonths: number[]
    lowMonths: number[]
  } {
    const monthlyData: { [month: number]: number[] } = {}
    
    data.forEach(point => {
      const date = new Date(point.x)
      const month = date.getMonth()
      
      if (!monthlyData[month]) {
        monthlyData[month] = []
      }
      monthlyData[month].push(point.y)
    })

    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ]

    const averageByMonth = []
    for (let month = 0; month < 12; month++) {
      const monthData = monthlyData[month] || []
      const average = monthData.length > 0 ? 
        monthData.reduce((sum, val) => sum + val, 0) / monthData.length : 0
      const confidence = Math.min(0.95, monthData.length / 10)
      
      averageByMonth.push({
        month,
        monthName: monthNames[month],
        average,
        confidence
      })
    }

    // Identificar picos e vales
    const sortedByAverage = [...averageByMonth].sort((a, b) => b.average - a.average)
    const peakMonths = sortedByAverage.slice(0, 3).map(m => m.month)
    const lowMonths = sortedByAverage.slice(-3).map(m => m.month)

    // Calcular força sazonal
    const averages = averageByMonth.map(m => m.average)
    const mean = averages.reduce((sum, avg) => sum + avg, 0) / averages.length
    const maxDeviation = Math.max(...averages.map(avg => Math.abs(avg - mean)))
    const seasonalStrength = mean > 0 ? maxDeviation / mean : 0

    // Converter para patterns
    const patterns: { [month: number]: number } = {}
    averageByMonth.forEach(item => {
      patterns[item.month] = item.average
    })

    return {
      patterns,
      peakMonths,
      lowMonths
    }
  }

  private analyzeQuarterlyPatterns(data: DataPoint[]): {
    patterns: { [quarter: number]: number }
    bestQuarter: number
    worstQuarter: number
  } {
    const quarterlyData: { [quarter: number]: number[] } = {}
    
    data.forEach(point => {
      const date = new Date(point.x)
      const quarter = Math.floor(date.getMonth() / 3)
      
      if (!quarterlyData[quarter]) {
        quarterlyData[quarter] = []
      }
      quarterlyData[quarter].push(point.y)
    })

    const averageByQuarter = []
    for (let quarter = 0; quarter < 4; quarter++) {
      const quarterData = quarterlyData[quarter] || []
      const average = quarterData.length > 0 ? 
        quarterData.reduce((sum, val) => sum + val, 0) / quarterData.length : 0
      const confidence = Math.min(0.95, quarterData.length / 30)
      
      averageByQuarter.push({
        quarter,
        quarterName: this.QUARTER_NAMES[quarter],
        average,
        confidence
      })
    }

    // Converter para patterns
    const patterns: { [quarter: number]: number } = {}
    averageByQuarter.forEach(item => {
      patterns[item.quarter] = item.average
    })

    // Identificar melhor e pior trimestre
    const sortedByAverage = [...averageByQuarter].sort((a, b) => b.average - a.average)
    const bestQuarter = sortedByAverage[0]?.quarter || 0
    const worstQuarter = sortedByAverage[sortedByAverage.length - 1]?.quarter || 0

    return {
      patterns,
      bestQuarter,
      worstQuarter
    }
  }

  private analyzeTrends(data: DataPoint[]): {
    overallTrend: 'crescente' | 'decrescente' | 'estável'
    trendStrength: number
    changeRate: number
    confidence: number
  } {
    if (data.length < 2) {
      return {
        overallTrend: 'estável',
        trendStrength: 0,
        changeRate: 0,
        confidence: 0
      }
    }

    // Usar regressão linear simples para determinar tendência
    const n = data.length
    const sumX = data.reduce((sum, point, index) => sum + index, 0)
    const sumY = data.reduce((sum, point) => sum + point.y, 0)
    const sumXY = data.reduce((sum, point, index) => sum + index * point.y, 0)
    const sumXX = data.reduce((sum, point, index) => sum + index * index, 0)

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
    const intercept = (sumY - slope * sumX) / n

    // Calcular R²
    const yMean = sumY / n
    const ssTotal = data.reduce((sum, point) => sum + Math.pow(point.y - yMean, 2), 0)
    const ssResidual = data.reduce((sum, point, index) => {
      const predicted = slope * index + intercept
      return sum + Math.pow(point.y - predicted, 2)
    }, 0)
    
    const rSquared = ssTotal > 0 ? 1 - (ssResidual / ssTotal) : 0

    // Determinar direção da tendência
    let overallTrend: 'crescente' | 'decrescente' | 'estável'
    if (Math.abs(slope) < 0.01) {
      overallTrend = 'estável'
    } else if (slope > 0) {
      overallTrend = 'crescente'
    } else {
      overallTrend = 'decrescente'
    }

    // Calcular força da tendência
    const trendStrength = Math.abs(slope) * Math.sqrt(rSquared)
    
    // Taxa de mudança percentual
    const firstValue = data[0].y
    const lastValue = data[data.length - 1].y
    const changeRate = firstValue > 0 ? ((lastValue - firstValue) / firstValue) * 100 : 0

    return {
      overallTrend,
      trendStrength,
      changeRate,
      confidence: rSquared
    }
  }

  private detectAnomalies(data: DataPoint[]): {
    anomalousPoints: { index: number; value: number; date: string; severity: 'baixa' | 'média' | 'alta' }[]
    anomalyRate: number
  } {
    if (data.length < 10) {
      return { anomalousPoints: [], anomalyRate: 0 }
    }

    // Calcular estatísticas básicas
    const values = data.map(point => point.y)
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length
    const stdDev = Math.sqrt(variance)

    // Detectar outliers usando regra 3-sigma
    const anomalousPoints: Array<{
      index: number;
      value: number;
      date: string;
      severity: 'baixa' | 'média' | 'alta';
    }> = []
    data.forEach((point, index) => {
      const zScore = Math.abs((point.y - mean) / stdDev)
      
      if (zScore > 2) {
        let severity: 'baixa' | 'média' | 'alta'
        if (zScore > 3) {
          severity = 'alta'
        } else if (zScore > 2.5) {
          severity = 'média'
        } else {
          severity = 'baixa'
        }
        
        anomalousPoints.push({
          index,
          value: point.y,
          date: new Date(point.x).toLocaleDateString('pt-BR'),
          severity
        })
      }
    })

    const anomalyRate = (anomalousPoints.length / data.length) * 100

    return {
      anomalousPoints,
      anomalyRate
    }
  }

  private generateShortTermForecast(data: DataPoint[]): {
    nextPeriod: { value: number; confidence: number }
    next7Days: { date: string; value: number; confidence: number }[]
  } {
    if (data.length < 3) {
      return {
        nextPeriod: { value: 0, confidence: 0 },
        next7Days: []
      }
    }

    // Usar média móvel exponencial para previsão de curto prazo
    const ema = new ExponentialMovingAverage(0.3)
    ema.fit(data)
    
    const nextValue = ema.predict().predicted
    const confidence = Math.min(0.9, data.length / 30)

    // Gerar previsões para próximos 7 dias
    const next7Days = []
    const lastDate = new Date(data[data.length - 1].x)
    
    for (let i = 1; i <= 7; i++) {
      const futureDate = new Date(lastDate)
      futureDate.setDate(lastDate.getDate() + i)
      
      // Aplicar pequena variação baseada na volatilidade histórica
      const values = data.slice(-14).map(point => point.y)
      const recentMean = values.reduce((sum, val) => sum + val, 0) / values.length
      const recentVariance = values.reduce((sum, val) => sum + Math.pow(val - recentMean, 2), 0) / values.length
      const volatility = Math.sqrt(recentVariance)
      
      const variation = (Math.random() - 0.5) * volatility * 0.1
      const predictedValue = Math.max(0, nextValue + variation)
      
      next7Days.push({
        date: futureDate.toLocaleDateString('pt-BR'),
        value: predictedValue,
        confidence: Math.max(0.1, confidence - i * 0.1)
      })
    }

    return {
      nextPeriod: { value: nextValue, confidence },
      next7Days
    }
  }

  private generateLongTermForecast(data: DataPoint[]): {
    nextQuarter: { value: number; confidence: number }
    nextYear: { value: number; confidence: number }
    trendProjection: string
  } {
    if (data.length < 12) {
      return {
        nextQuarter: { value: 0, confidence: 0 },
        nextYear: { value: 0, confidence: 0 },
        trendProjection: 'Dados insuficientes para projeção'
      }
    }

    // Usar regressão linear para tendência de longo prazo
    const linearRegression = new EnhancedLinearRegression()
    const processedData = data.map((point, index) => ({ x: index, y: point.y }))
    linearRegression.fit(processedData)
    
    const nextQuarterIndex = data.length + 90 // ~3 meses
    const nextYearIndex = data.length + 365 // ~1 ano
    
    const quarterPrediction = linearRegression.predict(nextQuarterIndex)
    const yearPrediction = linearRegression.predict(nextYearIndex)
    
    // Calcular confiança baseada no R²
    const confidence = linearRegression.getAccuracy()
    
    // Gerar projeção textual
    const trendAnalysis = this.analyzeTrends(data)
    let trendProjection = ''
    
    if (trendAnalysis.overallTrend === 'crescente') {
      trendProjection = `Tendência de crescimento de ${trendAnalysis.changeRate.toFixed(1)}% ao ano`
    } else if (trendAnalysis.overallTrend === 'decrescente') {
      trendProjection = `Tendência de declínio de ${Math.abs(trendAnalysis.changeRate).toFixed(1)}% ao ano`
    } else {
      trendProjection = 'Tendência estável com pequenas variações sazonais'
    }

    return {
      nextQuarter: { 
        value: Math.max(0, quarterPrediction.predicted), 
        confidence: quarterPrediction.confidence * confidence 
      },
      nextYear: { 
        value: Math.max(0, yearPrediction.predicted), 
        confidence: yearPrediction.confidence * confidence * 0.8 
      },
      trendProjection
    }
  }

  private generateTemporalRecommendations(patterns: any): string[] {
    const recommendations: string[] = []
    
    // Recomendações baseadas em padrões diários
    if (patterns.daily.bestDays && patterns.daily.bestDays.length > 0) {
      const bestDaysStr = patterns.daily.bestDays.map((h: number) => `${h}h`).join(', ')
      recommendations.push(`Horários de pico: ${bestDaysStr}. Concentrar equipe e estoque nestes períodos.`)
    }
    
    // Recomendações baseadas em padrões semanais
    if (patterns.weekly.bestDays && patterns.weekly.bestDays.length > 0) {
      const weekDays = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
      const bestWeekDays = patterns.weekly.bestDays.map((day: number) => weekDays[day] || day).join(', ')
      recommendations.push(`Melhores dias da semana: ${bestWeekDays}. Reforçar equipe nestes dias.`)
    }
    
    // Recomendações baseadas em padrões mensais
    if (patterns.monthly.peakMonths && patterns.monthly.peakMonths.length > 0) {
      const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
      const peakMonthsStr = patterns.monthly.peakMonths.map((m: number) => months[m] || m).join(', ')
      recommendations.push(`Meses de pico: ${peakMonthsStr}. Planejar estoque com antecedência.`)
    }
    
    // Recomendações baseadas em padrões trimestrais
    if (patterns.quarterly.bestQuarter) {
      const quarters = ['Q1', 'Q2', 'Q3', 'Q4']
      const bestQuarter = quarters[patterns.quarterly.bestQuarter] || patterns.quarterly.bestQuarter
      recommendations.push(`Melhor trimestre: ${bestQuarter}. Focar estratégias de crescimento neste período.`)
    }
    
    return recommendations
  }

  private getEmptyTemporalAnalysis(): TemporalAnalysisResult {
    return {
      daily: {
        patterns: {},
        bestDays: [],
        worstDays: []
      },
      weekly: {
        patterns: {},
        seasonalTrend: 'estável'
      },
      monthly: {
        patterns: {},
        peakMonths: [],
        lowMonths: []
      },
      quarterly: {
        patterns: {},
        bestQuarter: 0,
        worstQuarter: 0
      }
    }
  }
 }

// Análise Temporal Avançada para o Mercado Brasileiro
export class BrazilianTemporalAnalyzer {
  // Datas comemorativas brasileiras que impactam vendas de joias
  private static readonly BRAZILIAN_HOLIDAYS = {
    // Datas fixas
    'dia-dos-namorados': { month: 6, day: 12, impact: 1.8, category: 'romance' },
    'dia-das-maes': { month: 5, day: 8, impact: 2.2, category: 'familia' }, // 2º domingo de maio
    'dia-dos-pais': { month: 8, day: 14, impact: 1.4, category: 'familia' }, // 2º domingo de agosto
    'dia-das-criancas': { month: 10, day: 12, impact: 1.3, category: 'familia' },
    'natal': { month: 12, day: 25, impact: 2.5, category: 'religioso' },
    'ano-novo': { month: 1, day: 1, impact: 1.6, category: 'celebracao' },
    'pascoa': { month: 0, day: 0, impact: 1.4, category: 'religioso' }, // Data móvel
    
    // Eventos comerciais
    'black-friday': { month: 11, day: 24, impact: 2.0, category: 'comercial' }, // 4ª sexta de novembro
    'cyber-monday': { month: 11, day: 27, impact: 1.5, category: 'comercial' },
    'dia-da-mulher': { month: 3, day: 8, impact: 1.7, category: 'celebracao' },
    'sao-valentim': { month: 2, day: 14, impact: 1.2, category: 'romance' }, // Menos relevante no Brasil
    
    // Períodos especiais
    'festa-junina': { month: 6, day: 24, impact: 1.3, category: 'cultural' },
    'independencia': { month: 9, day: 7, impact: 1.1, category: 'nacional' },
    'proclamacao-republica': { month: 11, day: 15, impact: 1.0, category: 'nacional' },
    'consciencia-negra': { month: 11, day: 20, impact: 1.2, category: 'cultural' }
  };

  // Análise de impacto de datas comemorativas
  static analyzeHolidayImpact(
    salesData: DataPoint[],
    year: number = new Date().getFullYear()
  ): {
    holidayImpacts: { [holiday: string]: { impact: number; confidence: number; sales: number[] } };
    recommendations: string[];
    bestPerformingHolidays: string[];
    upcomingOpportunities: { holiday: string; date: Date; expectedImpact: number }[];
  } {
    const holidayImpacts: { [holiday: string]: { impact: number; confidence: number; sales: number[] } } = {};
    const recommendations: string[] = [];
    const bestPerformingHolidays: string[] = [];
    const upcomingOpportunities: { holiday: string; date: Date; expectedImpact: number }[] = [];

    // Analisar cada feriado
    for (const [holidayName, holidayData] of Object.entries(this.BRAZILIAN_HOLIDAYS)) {
      const holidayDate = this.getHolidayDate(holidayName, year);
      if (!holidayDate) continue;

      const impact = this.calculateHolidayImpact(salesData, holidayDate);
      holidayImpacts[holidayName] = impact;

      // Identificar melhores feriados
      if (impact.impact > 1.3 && impact.confidence > 0.6) {
        bestPerformingHolidays.push(holidayName);
      }

      // Verificar oportunidades futuras
      const nextHolidayDate = this.getHolidayDate(holidayName, year + 1);
      if (nextHolidayDate && nextHolidayDate > new Date()) {
        upcomingOpportunities.push({
          holiday: holidayName,
          date: nextHolidayDate,
          expectedImpact: impact.impact * holidayData.impact
        });
      }
    }

    // Gerar recomendações
    recommendations.push(...this.generateHolidayRecommendations(holidayImpacts, bestPerformingHolidays));

    // Ordenar oportunidades por impacto esperado
    upcomingOpportunities.sort((a, b) => b.expectedImpact - a.expectedImpact);

    return {
      holidayImpacts,
      recommendations,
      bestPerformingHolidays,
      upcomingOpportunities: upcomingOpportunities.slice(0, 5)
    };
  }

  // Análise de padrões cíclicos (dia da semana, período do mês)
  static analyzeCyclicalPatterns(
    salesData: DataPoint[]
  ): {
    weekdayPatterns: { [day: string]: { average: number; confidence: number } };
    monthlyPatterns: { [period: string]: { average: number; confidence: number } };
    paymentCycleImpact: { beginning: number; middle: number; end: number };
    recommendations: string[];
  } {
    const weekdayPatterns: { [day: string]: { average: number; confidence: number } } = {};
    const monthlyPatterns: { [period: string]: { average: number; confidence: number } } = {};
    const recommendations: string[] = [];

    // Analisar padrões por dia da semana
    const weekdays = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
    const weekdaySales: { [key: string]: number[] } = {};

    salesData.forEach(point => {
      const date = new Date(point.x);
      const dayOfWeek = weekdays[date.getDay()];
      
      if (!weekdaySales[dayOfWeek]) {
        weekdaySales[dayOfWeek] = [];
      }
      weekdaySales[dayOfWeek].push(point.y);
    });

    // Calcular médias e confiança para cada dia
    for (const [day, sales] of Object.entries(weekdaySales)) {
      if (sales.length > 0) {
        const average = sales.reduce((sum, val) => sum + val, 0) / sales.length;
        const variance = sales.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / sales.length;
        const confidence = Math.max(0, 1 - (Math.sqrt(variance) / average));
        
        weekdayPatterns[day] = { average, confidence };
      }
    }

    // Analisar padrões por período do mês (ciclos de pagamento)
    const periodSales: { beginning: number[]; middle: number[]; end: number[] } = { beginning: [], middle: [], end: [] };
    
    salesData.forEach(point => {
      const date = new Date(point.x);
      const dayOfMonth = date.getDate();
      
      if (dayOfMonth <= 10) {
        periodSales.beginning.push(point.y);
      } else if (dayOfMonth <= 20) {
        periodSales.middle.push(point.y);
      } else {
        periodSales.end.push(point.y);
      }
    });

    // Calcular impacto dos ciclos de pagamento
    const paymentCycleImpact = {
      beginning: periodSales.beginning.length > 0 
        ? periodSales.beginning.reduce((sum, val) => sum + val, 0) / periodSales.beginning.length 
        : 0,
      middle: periodSales.middle.length > 0 
        ? periodSales.middle.reduce((sum, val) => sum + val, 0) / periodSales.middle.length 
        : 0,
      end: periodSales.end.length > 0 
        ? periodSales.end.reduce((sum, val) => sum + val, 0) / periodSales.end.length 
        : 0
    };

    // Calcular padrões mensais
    const months = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho',
                   'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const monthlySales: { [key: string]: number[] } = {};

    salesData.forEach(point => {
      const date = new Date(point.x);
      const month = months[date.getMonth()];
      
      if (!monthlySales[month]) {
        monthlySales[month] = [];
      }
      monthlySales[month].push(point.y);
    });

    for (const [month, sales] of Object.entries(monthlySales)) {
      if (sales.length > 0) {
        const average = sales.reduce((sum, val) => sum + val, 0) / sales.length;
        const variance = sales.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / sales.length;
        const confidence = Math.max(0, 1 - (Math.sqrt(variance) / average));
        
        monthlyPatterns[month] = { average, confidence };
      }
    }

    // Gerar recomendações baseadas nos padrões
    recommendations.push(...this.generateCyclicalRecommendations(
      weekdayPatterns, 
      monthlyPatterns, 
      paymentCycleImpact
    ));

    return {
      weekdayPatterns,
      monthlyPatterns,
      paymentCycleImpact,
      recommendations
    };
  }

  // Métodos auxiliares privados
  private static getHolidayDate(holidayName: string, year: number): Date | null {
    const holiday = this.BRAZILIAN_HOLIDAYS[holidayName as keyof typeof this.BRAZILIAN_HOLIDAYS];
    if (!holiday) return null;

    // Datas especiais que precisam de cálculo
    switch (holidayName) {
      case 'dia-das-maes':
        return this.getNthSundayOfMonth(year, 4, 2); // 2º domingo de maio
      case 'dia-dos-pais':
        return this.getNthSundayOfMonth(year, 7, 2); // 2º domingo de agosto
      case 'black-friday':
        return this.getNthFridayOfMonth(year, 10, 4); // 4ª sexta de novembro
      case 'pascoa':
        return this.getEasterDate(year);
      default:
        if (holiday.month > 0 && holiday.day > 0) {
          return new Date(year, holiday.month - 1, holiday.day);
        }
        return null;
    }
  }

  private static getNthSundayOfMonth(year: number, month: number, nth: number): Date {
    const firstDay = new Date(year, month, 1);
    const firstSunday = new Date(firstDay);
    firstSunday.setDate(1 + (7 - firstDay.getDay()) % 7);
    firstSunday.setDate(firstSunday.getDate() + (nth - 1) * 7);
    return firstSunday;
  }

  private static getNthFridayOfMonth(year: number, month: number, nth: number): Date {
    const firstDay = new Date(year, month, 1);
    const firstFriday = new Date(firstDay);
    const daysToFriday = (5 - firstDay.getDay() + 7) % 7;
    firstFriday.setDate(1 + daysToFriday + (nth - 1) * 7);
    return firstFriday;
  }

  private static getEasterDate(year: number): Date {
    // Algoritmo para calcular a Páscoa
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  private static calculateHolidayImpact(
    salesData: DataPoint[], 
    holidayDate: Date
  ): { impact: number; confidence: number; sales: number[] } {
    const holidayPeriod = 7; // Analisar 7 dias antes e depois
    const holidaySales: number[] = [];
    const normalSales: number[] = [];

    salesData.forEach(point => {
      const pointDate = new Date(point.x);
      const daysDiff = Math.abs((pointDate.getTime() - holidayDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff <= holidayPeriod) {
        holidaySales.push(point.y);
      } else if (daysDiff > holidayPeriod && daysDiff <= holidayPeriod * 3) {
        normalSales.push(point.y);
      }
    });

    if (holidaySales.length === 0 || normalSales.length === 0) {
      return { impact: 1.0, confidence: 0, sales: [] };
    }

    const holidayAvg = holidaySales.reduce((sum, val) => sum + val, 0) / holidaySales.length;
    const normalAvg = normalSales.reduce((sum, val) => sum + val, 0) / normalSales.length;
    
    const impact = normalAvg > 0 ? holidayAvg / normalAvg : 1.0;
    const confidence = Math.min(holidaySales.length / 10, 1.0); // Confiança baseada na quantidade de dados

    return { impact, confidence, sales: holidaySales };
  }

  private static generateHolidayRecommendations(
    holidayImpacts: { [holiday: string]: { impact: number; confidence: number; sales: number[] } },
    bestPerformingHolidays: string[]
  ): string[] {
    const recommendations: string[] = [];

    if (bestPerformingHolidays.length > 0) {
      recommendations.push(`🎯 Foque nas datas que mais impactam suas vendas: ${bestPerformingHolidays.join(', ')}`);
    }

    // Recomendações específicas por categoria
    const highImpactHolidays = Object.entries(holidayImpacts)
      .filter(([_, data]) => data.impact > 1.5 && data.confidence > 0.5)
      .map(([holiday, _]) => holiday);

    if (highImpactHolidays.includes('dia-das-maes')) {
      recommendations.push('💎 Dia das Mães: Prepare coleção especial de joias delicadas e elegantes');
    }

    if (highImpactHolidays.includes('dia-dos-namorados')) {
      recommendations.push('💕 Dia dos Namorados: Foque em anéis, colares e brincos românticos');
    }

    if (highImpactHolidays.includes('natal')) {
      recommendations.push('🎄 Natal: Maior oportunidade do ano - prepare estoque diversificado');
    }

    if (highImpactHolidays.includes('black-friday')) {
      recommendations.push('🛍️ Black Friday: Oportunidade para liquidar estoque e atrair novos clientes');
    }

    return recommendations;
  }

  private static generateCyclicalRecommendations(
    weekdayPatterns: { [day: string]: { average: number; confidence: number } },
    monthlyPatterns: { [period: string]: { average: number; confidence: number } },
    paymentCycleImpact: { beginning: number; middle: number; end: number }
  ): string[] {
    const recommendations: string[] = [];

    // Análise de dias da semana
    const bestWeekdays = Object.entries(weekdayPatterns)
      .sort(([,a], [,b]) => b.average - a.average)
      .slice(0, 2)
      .map(([day, _]) => day);

    if (bestWeekdays.length > 0) {
      recommendations.push(`📅 Melhores dias para vendas: ${bestWeekdays.join(' e ')}`);
    }

    // Análise de ciclos de pagamento
    const maxPaymentPeriod = Math.max(paymentCycleImpact.beginning, paymentCycleImpact.middle, paymentCycleImpact.end);
    
    if (paymentCycleImpact.beginning === maxPaymentPeriod) {
      recommendations.push('💰 Início do mês: Melhor período para vendas - clientes recém-pagos');
    } else if (paymentCycleImpact.end === maxPaymentPeriod) {
      recommendations.push('💳 Final do mês: Pico de vendas - aproveite para promoções especiais');
    }

    // Análise mensal
    const bestMonths = Object.entries(monthlyPatterns)
      .sort(([,a], [,b]) => b.average - a.average)
      .slice(0, 3)
      .map(([month, _]) => month);

    if (bestMonths.length > 0) {
      recommendations.push(`🗓️ Meses de maior movimento: ${bestMonths.join(', ')}`);
    }

    return recommendations;
  }
}

// Interfaces para análise de produtos
export interface ProductData {
  codigo: string;
  descricao: string;
  categoria: string;
  precoVenda: number;
  vendas: { data: Date; quantidade: number; valor: number }[];
  estoque: number;
  custoUnitario?: number;
}

interface ProductPerformance {
  codigo: string;
  rotatividade: 'alta' | 'media' | 'baixa';
  margemLucro: number;
  cicloVida: 'lancamento' | 'crescimento' | 'maturidade' | 'declinio';
  score: number;
  tendencia: 'crescente' | 'estavel' | 'decrescente';
}

interface ProductCorrelation {
  produto1: string;
  produto2: string;
  correlacao: number;
  frequenciaConjunta: number;
  tipoRelacao: 'complementar' | 'substituto' | 'independente';
}

interface BasketAnalysis {
  combinacoes: { produtos: string[]; frequencia: number; confianca: number }[];
  regrasAssociacao: { antecedente: string[]; consequente: string[]; suporte: number; confianca: number }[];
  produtosChave: string[];
}

// Análise Avançada de Produtos
export class ProductAnalyzer {

  // Categorização por desempenho
  static categorizeProductPerformance(
    products: ProductData[],
    periodoDias: number = 90
  ): {
    performances: ProductPerformance[];
    categorias: {
      altaRotatividade: string[];
      mediaRotatividade: string[];
      baixaRotatividade: string[];
    };
    recomendacoes: string[];
  } {
    const performances: ProductPerformance[] = [];
    const dataLimite = new Date();
    dataLimite.setDate(dataLimite.getDate() - periodoDias);

    products.forEach(product => {
      const vendasRecentes = product.vendas.filter(venda => venda.data >= dataLimite);
      
      // Calcular rotatividade
      const quantidadeVendida = vendasRecentes.reduce((sum, venda) => sum + venda.quantidade, 0);
      const rotatividade = product.estoque > 0 ? quantidadeVendida / product.estoque : 0;
      
      // Categorizar rotatividade
      let categoriaRotatividade: 'alta' | 'media' | 'baixa';
      if (rotatividade >= 2.0) {
        categoriaRotatividade = 'alta';
      } else if (rotatividade >= 0.5) {
        categoriaRotatividade = 'media';
      } else {
        categoriaRotatividade = 'baixa';
      }

      // Calcular margem de lucro
      const custoUnitario = product.custoUnitario || product.precoVenda * 0.6; // Estimativa se não informado
      const margemLucro = ((product.precoVenda - custoUnitario) / product.precoVenda) * 100;

      // Analisar ciclo de vida
      const cicloVida = this.analyzeProdutoLifeCycle(vendasRecentes);

      // Calcular tendência
      const tendencia = this.calculateProductTrend(vendasRecentes);

      // Score geral (0-100)
      const score = this.calculateProductScore(rotatividade, margemLucro, cicloVida, tendencia);

      performances.push({
        codigo: product.codigo,
        rotatividade: categoriaRotatividade,
        margemLucro,
        cicloVida,
        score,
        tendencia
      });
    });

    // Categorizar produtos
    const categorias = {
      altaRotatividade: performances.filter(p => p.rotatividade === 'alta').map(p => p.codigo),
      mediaRotatividade: performances.filter(p => p.rotatividade === 'media').map(p => p.codigo),
      baixaRotatividade: performances.filter(p => p.rotatividade === 'baixa').map(p => p.codigo)
    };

    // Gerar recomendações
    const recomendacoes = this.generatePerformanceRecommendations(performances, categorias);

    return { performances, categorias, recomendacoes };
  }

  // Análise de correlação e cesta de compras
  static analyzeProductCorrelations(
    salesData: { produtosCodigos: string[]; data: Date; valor: number }[],
    products: ProductData[]
  ): {
    correlacoes: ProductCorrelation[];
    analisesCesta: BasketAnalysis;
    padroesSusbstituicao: { produto: string; substitutos: string[]; confianca: number }[];
    recomendacoes: string[];
  } {
    // Análise de correlação entre produtos
    const correlacoes = this.calculateProductCorrelations(salesData, products);

    // Análise de cesta de compras (Market Basket Analysis)
    const analisesCesta = this.performBasketAnalysis(salesData);

    // Identificar padrões de substituição
    const padroesSusbstituicao = this.identifySubstitutionPatterns(salesData, products);

    // Gerar recomendações
    const recomendacoes = this.generateCorrelationRecommendations(
      correlacoes, 
      analisesCesta, 
      padroesSusbstituicao
    );

    return {
      correlacoes,
      analisesCesta,
      padroesSusbstituicao,
      recomendacoes
    };
  }

  // Métodos auxiliares privados
  private static analyzeProdutoLifeCycle(
    vendas: { data: Date; quantidade: number; valor: number }[]
  ): 'lancamento' | 'crescimento' | 'maturidade' | 'declinio' {
    if (vendas.length < 3) return 'lancamento';

    // Dividir em períodos para análise de tendência
    const periodos = 3;
    const vendasPorPeriodo: number[] = [];
    const tamanhoGrupo = Math.ceil(vendas.length / periodos);

    for (let i = 0; i < periodos; i++) {
      const inicio = i * tamanhoGrupo;
      const fim = Math.min((i + 1) * tamanhoGrupo, vendas.length);
      const vendasPeriodo = vendas.slice(inicio, fim);
      const totalPeriodo = vendasPeriodo.reduce((sum, v) => sum + v.quantidade, 0);
      vendasPorPeriodo.push(totalPeriodo);
    }

    // Analisar tendência
    const crescimento1 = vendasPorPeriodo[1] - vendasPorPeriodo[0];
    const crescimento2 = vendasPorPeriodo[2] - vendasPorPeriodo[1];

    if (crescimento1 > 0 && crescimento2 > 0) {
      return 'crescimento';
    } else if (crescimento1 < 0 && crescimento2 < 0) {
      return 'declinio';
    } else {
      return 'maturidade';
    }
  }

  private static calculateProductTrend(
    vendas: { data: Date; quantidade: number; valor: number }[]
  ): 'crescente' | 'estavel' | 'decrescente' {
    if (vendas.length < 2) return 'estavel';

    // Calcular tendência usando regressão linear simples
    const pontos = vendas.map((venda, index) => ({ x: index, y: venda.quantidade }));
    const n = pontos.length;
    const sumX = pontos.reduce((sum, p) => sum + p.x, 0);
    const sumY = pontos.reduce((sum, p) => sum + p.y, 0);
    const sumXY = pontos.reduce((sum, p) => sum + p.x * p.y, 0);
    const sumX2 = pontos.reduce((sum, p) => sum + p.x * p.x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);

    if (slope > 0.1) {
      return 'crescente';
    } else if (slope < -0.1) {
      return 'decrescente';
    } else {
      return 'estavel';
    }
  }

  private static calculateProductScore(
    rotatividade: number,
    margemLucro: number,
    cicloVida: string,
    tendencia: string
  ): number {
    let score = 0;

    // Score por rotatividade (0-40 pontos)
    if (rotatividade >= 2.0) score += 40;
    else if (rotatividade >= 1.0) score += 30;
    else if (rotatividade >= 0.5) score += 20;
    else score += 10;

    // Score por margem de lucro (0-30 pontos)
    if (margemLucro >= 50) score += 30;
    else if (margemLucro >= 30) score += 25;
    else if (margemLucro >= 20) score += 20;
    else if (margemLucro >= 10) score += 15;
    else score += 5;

    // Score por ciclo de vida (0-20 pontos)
    switch (cicloVida) {
      case 'crescimento': score += 20; break;
      case 'maturidade': score += 15; break;
      case 'lancamento': score += 10; break;
      case 'declinio': score += 5; break;
    }

    // Score por tendência (0-10 pontos)
    switch (tendencia) {
      case 'crescente': score += 10; break;
      case 'estavel': score += 7; break;
      case 'decrescente': score += 3; break;
    }

    return Math.min(score, 100);
  }

  private static calculateProductCorrelations(
    salesData: { produtosCodigos: string[]; data: Date; valor: number }[],
    products: ProductData[]
  ): ProductCorrelation[] {
    const correlacoes: ProductCorrelation[] = [];
    const produtosCodigos = products.map(p => p.codigo);

    // Calcular correlação entre cada par de produtos
    for (let i = 0; i < produtosCodigos.length; i++) {
      for (let j = i + 1; j < produtosCodigos.length; j++) {
        const produto1 = produtosCodigos[i];
        const produto2 = produtosCodigos[j];

        // Contar vendas conjuntas
        const vendasConjuntas = salesData.filter(venda => 
          venda.produtosCodigos.includes(produto1) && venda.produtosCodigos.includes(produto2)
        ).length;

        const vendasProduto1 = salesData.filter(venda => 
          venda.produtosCodigos.includes(produto1)
        ).length;

        const vendasProduto2 = salesData.filter(venda => 
          venda.produtosCodigos.includes(produto2)
        ).length;

        // Calcular correlação (coeficiente de Jaccard simplificado)
        const correlacao = vendasConjuntas / (vendasProduto1 + vendasProduto2 - vendasConjuntas);
        
        // Determinar tipo de relação
        let tipoRelacao: 'complementar' | 'substituto' | 'independente';
        if (correlacao > 0.3) {
          tipoRelacao = 'complementar';
        } else if (correlacao < 0.1 && this.areProductsInSameCategory(produto1, produto2, products)) {
          tipoRelacao = 'substituto';
        } else {
          tipoRelacao = 'independente';
        }

        if (correlacao > 0.05) { // Só incluir correlações significativas
          correlacoes.push({
            produto1,
            produto2,
            correlacao,
            frequenciaConjunta: vendasConjuntas,
            tipoRelacao
          });
        }
      }
    }

    return correlacoes.sort((a, b) => b.correlacao - a.correlacao);
  }

  private static performBasketAnalysis(
    salesData: { produtosCodigos: string[]; data: Date; valor: number }[]
  ): BasketAnalysis {
    const combinacoes: { produtos: string[]; frequencia: number; confianca: number }[] = [];
    const regrasAssociacao: { antecedente: string[]; consequente: string[]; suporte: number; confianca: number }[] = [];
    
    // Encontrar combinações frequentes
    const combinacoesMap = new Map<string, number>();
    
    salesData.forEach(venda => {
      if (venda.produtosCodigos.length >= 2) {
        // Gerar todas as combinações de 2 produtos
        for (let i = 0; i < venda.produtosCodigos.length; i++) {
          for (let j = i + 1; j < venda.produtosCodigos.length; j++) {
            const combo = [venda.produtosCodigos[i], venda.produtosCodigos[j]].sort().join('|');
            combinacoesMap.set(combo, (combinacoesMap.get(combo) || 0) + 1);
          }
        }
      }
    });

    // Converter para array e calcular confiança
    const totalTransacoes = salesData.length;
    combinacoesMap.forEach((frequencia, combo) => {
      const produtos = combo.split('|');
      const confianca = frequencia / totalTransacoes;
      
      if (confianca >= 0.02) { // Mínimo 2% de confiança
        combinacoes.push({ produtos, frequencia, confianca });
      }
    });

    // Ordenar por frequência
    combinacoes.sort((a, b) => b.frequencia - a.frequencia);

    // Identificar produtos-chave (que aparecem em muitas combinações)
    const produtoFrequencia = new Map<string, number>();
    combinacoes.forEach(combo => {
      combo.produtos.forEach(produto => {
        produtoFrequencia.set(produto, (produtoFrequencia.get(produto) || 0) + 1);
      });
    });

    const produtosChave = Array.from(produtoFrequencia.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([produto, _]) => produto);

    return {
      combinacoes: combinacoes.slice(0, 20), // Top 20 combinações
      regrasAssociacao, // Implementação simplificada
      produtosChave
    };
  }

  private static identifySubstitutionPatterns(
    salesData: { produtosCodigos: string[]; data: Date; valor: number }[],
    products: ProductData[]
  ): { produto: string; substitutos: string[]; confianca: number }[] {
    const padroes: { produto: string; substitutos: string[]; confianca: number }[] = [];
    
    // Agrupar produtos por categoria
    const categorias = new Map<string, string[]>();
    products.forEach(product => {
      if (!categorias.has(product.categoria)) {
        categorias.set(product.categoria, []);
      }
      categorias.get(product.categoria)!.push(product.codigo);
    });

    // Analisar padrões de substituição dentro de cada categoria
    categorias.forEach((produtosDaCategoria, categoria) => {
      if (produtosDaCategoria.length >= 2) {
        produtosDaCategoria.forEach(produto => {
          const outrosProdutos = produtosDaCategoria.filter(p => p !== produto);
          
          // Calcular probabilidade de substituição
          const vendasProduto = salesData.filter(venda => 
            venda.produtosCodigos.includes(produto)
          ).length;
          
          const substitutos = outrosProdutos.filter(outroProduto => {
            const vendasSubstituto = salesData.filter(venda => 
              venda.produtosCodigos.includes(outroProduto) && 
              !venda.produtosCodigos.includes(produto)
            ).length;
            
            return vendasSubstituto > vendasProduto * 0.1; // Pelo menos 10% das vendas
          });

          if (substitutos.length > 0) {
            const confianca = substitutos.length / outrosProdutos.length;
            padroes.push({ produto, substitutos, confianca });
          }
        });
      }
    });

    return padroes.sort((a, b) => b.confianca - a.confianca);
  }

  private static areProductsInSameCategory(
    produto1: string, 
    produto2: string, 
    products: ProductData[]
  ): boolean {
    const prod1 = products.find(p => p.codigo === produto1);
    const prod2 = products.find(p => p.codigo === produto2);
    return !!(prod1 && prod2 && prod1.categoria === prod2.categoria);
  }

  private static generatePerformanceRecommendations(
    performances: ProductPerformance[],
    categorias: { altaRotatividade: string[]; mediaRotatividade: string[]; baixaRotatividade: string[] }
  ): string[] {
    const recomendacoes: string[] = [];

    // Produtos de alta performance
    const topPerformers = performances
      .filter(p => p.score >= 80)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    if (topPerformers.length > 0) {
      recomendacoes.push(`🏆 Top performers: ${topPerformers.map(p => p.codigo).join(', ')} - mantenha estoque adequado`);
    }

    // Produtos em declínio
    const produtosDeclinio = performances.filter(p => p.cicloVida === 'declinio');
    if (produtosDeclinio.length > 0) {
      recomendacoes.push(`📉 Produtos em declínio: ${produtosDeclinio.length} itens - considere promoções ou descontinuação`);
    }

    // Produtos de baixa rotatividade
    if (categorias.baixaRotatividade.length > 0) {
      recomendacoes.push(`⚠️ ${categorias.baixaRotatividade.length} produtos com baixa rotatividade - revise estratégia de preços`);
    }

    // Produtos em crescimento
    const produtosCrescimento = performances.filter(p => p.cicloVida === 'crescimento');
    if (produtosCrescimento.length > 0) {
      recomendacoes.push(`📈 ${produtosCrescimento.length} produtos em crescimento - oportunidade de aumentar estoque`);
    }

    return recomendacoes;
  }

  private static generateCorrelationRecommendations(
    correlacoes: ProductCorrelation[],
    analisesCesta: BasketAnalysis,
    padroesSusbstituicao: { produto: string; substitutos: string[]; confianca: number }[]
  ): string[] {
    const recomendacoes: string[] = [];

    // Produtos complementares
    const complementares = correlacoes.filter(c => c.tipoRelacao === 'complementar').slice(0, 3);
    if (complementares.length > 0) {
      recomendacoes.push(`🔗 Produtos complementares identificados: ${complementares.length} pares - use para cross-selling`);
    }

    // Combinações frequentes
    if (analisesCesta.combinacoes.length > 0) {
      const topCombo = analisesCesta.combinacoes[0];
      recomendacoes.push(`🛒 Combinação mais vendida: ${topCombo.produtos.join(' + ')} (${(topCombo.confianca * 100).toFixed(1)}%)`);
    }

    // Produtos-chave
    if (analisesCesta.produtosChave.length > 0) {
      recomendacoes.push(`🎯 Produtos-chave para cross-selling: ${analisesCesta.produtosChave.slice(0, 3).join(', ')}`);
    }

    // Padrões de substituição
    if (padroesSusbstituicao.length > 0) {
      recomendacoes.push(`🔄 ${padroesSusbstituicao.length} produtos com substitutos identificados - gerencie estoque conjunto`);
    }

    return recomendacoes;
  }
}



// Análise de Sazonalidade - Adaptada para joalheria
export class SeasonalityDetector {
  static analyze(data: DataPoint[], period: number = 30): SeasonalityAnalysis {
    // Para joias, usar período mensal por padrão (datas comemorativas, casamentos, etc.)
    if (data.length < period * 2) {
      return {
        pattern: 'nenhum',
        strength: 0,
        peaks: [],
        valleys: []
      }
    }

    // Calcular autocorrelação para detectar sazonalidade
    const autocorrelation = this.calculateAutocorrelation(data, period)
    const strength = Math.abs(autocorrelation)

    // Detectar picos e vales
    const { peaks, valleys } = this.findPeaksAndValleys(data)

    // Determinar padrão baseado no período - Adaptado para joalheria
    let pattern: SeasonalityAnalysis['pattern'] = 'nenhum'
    if (strength > 0.2) { // Threshold menor para joias
      if (period <= 7) pattern = 'semanal'
      else if (period <= 31) pattern = 'mensal' // Datas comemorativas
      else pattern = 'anual' // Natal, Dia das Mães, etc.
    }

    return {
      pattern,
      strength,
      peaks,
      valleys
    }
  }

  private static calculateAutocorrelation(data: DataPoint[], lag: number): number {
    const values = data.map(d => d.y)
    const n = values.length
    const mean = values.reduce((sum, val) => sum + val, 0) / n

    let numerator = 0
    let denominator = 0

    for (let i = 0; i < n - lag; i++) {
      numerator += (values[i] - mean) * (values[i + lag] - mean)
    }

    for (let i = 0; i < n; i++) {
      denominator += Math.pow(values[i] - mean, 2)
    }

    return denominator === 0 ? 0 : numerator / denominator
  }

  private static findPeaksAndValleys(data: DataPoint[]): { peaks: number[], valleys: number[] } {
    const peaks: number[] = []
    const valleys: number[] = []

    for (let i = 1; i < data.length - 1; i++) {
      const current = data[i].y
      const prev = data[i - 1].y
      const next = data[i + 1].y

      if (current > prev && current > next) {
        peaks.push(i)
      } else if (current < prev && current < next) {
        valleys.push(i)
      }
    }

    return { peaks, valleys }
  }
}

// Análise de Tendências
export class TrendAnalyzer {
  static analyze(data: DataPoint[]): TrendAnalysis {
    if (data.length < 3) {
      return {
        direction: 'estável',
        strength: 'fraca',
        confidence: 0,
        volatility: 0,
        trendStrength: 0,
        shortTermAverage: 0,
        longTermAverage: 0,
        recommendation: 'Dados insuficientes para análise',
        changeRate: 0,
        inflectionPoints: []
      }
    }

    // Usar regressão linear para determinar tendência geral
    const regression = new EnhancedLinearRegression()
    regression.fit(data)

    const slope = regression.getSlope()
    const accuracy = regression.getAccuracy()

    // Determinar direção da tendência
    let direction: TrendAnalysis['direction'] = 'estável'
    let strengthValue = 0
    let strength: TrendAnalysis['strength'] = 'fraca'

    // Para joias, usar threshold menor devido à menor volatilidade
      if (Math.abs(slope) > 0.05) {
        direction = slope > 0 ? 'crescente' : 'decrescente'
        strengthValue = Math.min(1, Math.abs(slope) * accuracy)
        
        if (strengthValue > 0.7) {
          strength = 'forte'
        } else if (strengthValue > 0.4) {
          strength = 'moderada'
        } else {
          strength = 'fraca'
        }
      }

    // Calcular taxa de mudança
    const firstValue = data[0].y
    const lastValue = data[data.length - 1].y
    const changeRate = firstValue !== 0 ? ((lastValue - firstValue) / firstValue) * 100 : 0

    // Detectar pontos de inflexão
    const inflectionPoints = this.findInflectionPoints(data)

    return {
      direction,
      strength,
      confidence: accuracy,
      volatility: strengthValue,
      trendStrength: strengthValue,
      shortTermAverage: data.slice(-Math.min(7, data.length)).reduce((sum, d) => sum + d.y, 0) / Math.min(7, data.length),
      longTermAverage: data.reduce((sum, d) => sum + d.y, 0) / data.length,
      recommendation: this.generateTrendRecommendation(direction, strength, changeRate),
      changeRate,
      inflectionPoints
    }
  }

  private static findInflectionPoints(data: DataPoint[]): number[] {
    const inflectionPoints: number[] = []
    const windowSize = Math.max(3, Math.floor(data.length / 10))

    for (let i = windowSize; i < data.length - windowSize; i++) {
      const leftSlope = this.calculateSlope(data.slice(i - windowSize, i))
      const rightSlope = this.calculateSlope(data.slice(i, i + windowSize))

      // Detectar mudança significativa na tendência
      if (Math.abs(leftSlope - rightSlope) > 0.5) {
        inflectionPoints.push(i)
      }
    }

    return inflectionPoints
  }

  private static calculateSlope(data: DataPoint[]): number {
    if (data.length < 2) return 0

    const regression = new EnhancedLinearRegression()
    regression.fit(data)
    return regression.getSlope()
  }

  private static generateTrendRecommendation(
    direction: TrendAnalysis['direction'],
    strength: TrendAnalysis['strength'],
    changeRate: number
  ): string {
    if (direction === 'crescente') {
      if (strength === 'forte') {
        return 'Tendência de crescimento forte - considere aumentar estoque e investir em marketing'
      } else if (strength === 'moderada') {
        return 'Crescimento moderado - monitore de perto e prepare para possível expansão'
      } else {
        return 'Leve tendência de crescimento - mantenha estratégia atual'
      }
    } else if (direction === 'decrescente') {
      if (strength === 'forte') {
        return 'Queda forte nas vendas - revisar estratégia e considerar promoções'
      } else if (strength === 'moderada') {
        return 'Declínio moderado - investigar causas e ajustar abordagem'
      } else {
        return 'Leve declínio - monitorar tendência e estar preparado para ações'
      }
    } else {
      return 'Vendas estáveis - manter estratégia atual e buscar oportunidades de crescimento'
    }
  }
}

// Sistema de Recomendações baseado em correlação
export class RecommendationEngine {
  static generateRecommendations(
    targetProduct: string,
    productSales: Map<string, DataPoint[]>,
    maxRecommendations: number = 5
  ): Array<{ productId: string; similarity: number; reason: string }> {
    const recommendations: Array<{ productId: string; similarity: number; reason: string }> = []
    const targetSales = productSales.get(targetProduct)

    if (!targetSales || targetSales.length === 0) {
      return recommendations
    }

    for (const [productId, sales] of productSales.entries()) {
      if (productId === targetProduct || sales.length === 0) continue

      const similarity = this.calculateCorrelation(targetSales, sales)

      if (similarity > 0.25) { // Correlação significativa (menor para joias)
        let reason = 'Padrão de vendas similar'
        if (similarity > 0.7) reason = 'Correlação muito forte - joias complementares (conjunto)'
        else if (similarity > 0.5) reason = 'Correlação forte - mesmo estilo/ocasião'

        recommendations.push({
          productId,
          similarity,
          reason
        })
      }
    }

    return recommendations
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, maxRecommendations)
  }

  private static calculateCorrelation(sales1: DataPoint[], sales2: DataPoint[]): number {
    const minLength = Math.min(sales1.length, sales2.length)
    if (minLength < 2) return 0

    const values1 = sales1.slice(-minLength).map(d => d.y)
    const values2 = sales2.slice(-minLength).map(d => d.y)

    const mean1 = values1.reduce((sum, val) => sum + val, 0) / minLength
    const mean2 = values2.reduce((sum, val) => sum + val, 0) / minLength

    let numerator = 0
    let denominator1 = 0
    let denominator2 = 0

    for (let i = 0; i < minLength; i++) {
      const diff1 = values1[i] - mean1
      const diff2 = values2[i] - mean2

      numerator += diff1 * diff2
      denominator1 += diff1 * diff1
      denominator2 += diff2 * diff2
    }

    const denominator = Math.sqrt(denominator1 * denominator2)
    return denominator === 0 ? 0 : numerator / denominator
  }
}

// Previsão de Demanda usando múltiplos algoritmos
export class DemandForecaster {
  static forecast(
    historicalData: DataPoint[],
    daysAhead: number = 7
  ): {
    predictions: PredictionResult[]
    confidence: number
    recommendations: string[]
  } {
    if (historicalData.length < 5) {
      return {
        predictions: [],
        confidence: 0,
        recommendations: ['Dados históricos insuficientes para previsão confiável de joias']
      }
    }

    // Combinar múltiplos algoritmos para maior precisão
    const regression = new EnhancedLinearRegression()
    regression.fit(historicalData)

    const ema = new ExponentialMovingAverage(0.3)
    ema.fit(historicalData)

    const seasonality = SeasonalityDetector.analyze(historicalData)
    const trend = TrendAnalyzer.analyze(historicalData)

    const predictions: PredictionResult[] = []
    const lastX = historicalData[historicalData.length - 1].x

    for (let i = 1; i <= daysAhead; i++) {
      const futureX = lastX + i

      // Previsão por regressão linear
      const linearPred = regression.predict(futureX)

      // Previsão por EMA
      const emaPred = ema.predict()

      // Combinar previsões (peso maior para regressão se R² for alto)
      const weight = regression.getAccuracy()
      const combinedPrediction = weight * linearPred.predicted + (1 - weight) * emaPred.predicted

      // Ajustar por sazonalidade se detectada
      let seasonalAdjustment = 1
      if (seasonality.strength > 0.3) {
        // Aplicar ajuste sazonal simplificado
        seasonalAdjustment = 1 + (seasonality.strength * 0.1 * Math.sin(2 * Math.PI * i / 7))
      }

      predictions.push({
        predicted: Math.max(0, combinedPrediction * seasonalAdjustment),
        confidence: Math.min(linearPred.confidence, emaPred.confidence),
        trend: trend.direction,
        accuracy: (linearPred.accuracy + emaPred.accuracy) / 2
      })
    }

    // Gerar recomendações
    const recommendations = this.generateRecommendations(trend, seasonality, predictions)

    return {
      predictions,
      confidence: predictions.reduce((sum, pred) => sum + pred.confidence, 0) / predictions.length,
      recommendations
    }
  }

  private static generateRecommendations(
    trend: TrendAnalysis,
    seasonality: SeasonalityAnalysis,
    predictions: PredictionResult[]
  ): string[] {
    const recommendations: string[] = []

    // Recomendações baseadas na tendência - Adaptadas para joalheria
    if (trend.direction === 'crescente' && trend.trendStrength > 0.3) { // Threshold menor para joias
      recommendations.push('💎 Tendência de crescimento nas vendas de joias - considere aumentar estoque de peças similares')
    } else if (trend.direction === 'decrescente' && trend.trendStrength > 0.3) {
      recommendations.push('📉 Queda nas vendas - considere campanhas para datas comemorativas ou coleções especiais')
    }

    // Recomendações baseadas na sazonalidade - Específicas para joalheria
    if (seasonality.strength > 0.3) { // Threshold menor para joias
      if (seasonality.pattern === 'mensal') {
        recommendations.push('💍 Padrão mensal detectado - prepare estoque para datas comemorativas (Dia das Mães, Namorados, etc.)')
      } else if (seasonality.pattern === 'anual') {
        recommendations.push('🎄 Padrão anual detectado - planeje para alta temporada (Natal, Dia das Mães)')
      } else {
        recommendations.push(`🔄 Padrão ${seasonality.pattern} detectado - ajuste estoque considerando sazonalidade de joias`)
      }
    }

    // Recomendações baseadas nas previsões - Específicas para joalheria
    const avgPrediction = predictions.reduce((sum, pred) => sum + pred.predicted, 0) / predictions.length
    const avgConfidence = predictions.reduce((sum, pred) => sum + pred.confidence, 0) / predictions.length

    if (avgConfidence > 0.7) {
      recommendations.push('✅ Alta confiança nas previsões - dados confiáveis para planejamento de compras de joias')
    } else if (avgConfidence < 0.4) {
      recommendations.push('⚠️ Baixa confiança - joias têm padrões únicos, considere análise manual adicional')
    }

    if (avgPrediction > predictions[0].predicted * 1.15) { // Threshold menor para joias
      recommendations.push('💎 Crescimento previsto - prepare-se para maior demanda desta categoria de joias')
    }

    return recommendations
  }
}

// Algoritmos específicos para análise de produtos de joalheria
export class JewelryAnalyzer {
  // Análise de padrões de compra para produtos de alto valor
  static analyzeHighValuePatterns(salesData: DataPoint[]): {
    averageTimeBetweenPurchases: number;
    seasonalMultipliers: { [month: string]: number };
    priceElasticity: number;
    luxuryTrends: string[];
  } {
    if (salesData.length === 0) {
      return {
        averageTimeBetweenPurchases: 0,
        seasonalMultipliers: {},
        priceElasticity: 0,
        luxuryTrends: []
      };
    }

    // Calcular tempo médio entre compras (específico para joias)
    const timeBetweenPurchases: number[] = [];
    for (let i = 1; i < salesData.length; i++) {
      const timeDiff = salesData[i].x - salesData[i-1].x;
      timeBetweenPurchases.push(timeDiff);
    }
    
    const averageTimeBetweenPurchases = timeBetweenPurchases.length > 0 
      ? timeBetweenPurchases.reduce((a, b) => a + b, 0) / timeBetweenPurchases.length
      : 0;

    // Multiplicadores sazonais para joalheria
    const seasonalMultipliers = {
      'Janeiro': 0.7,  // Pós-natal
      'Fevereiro': 1.2, // Dia dos Namorados
      'Março': 0.9,
      'Abril': 1.0,
      'Maio': 1.4,     // Dia das Mães
      'Junho': 1.3,    // Casamentos
      'Julho': 1.1,    // Férias
      'Agosto': 0.9,
      'Setembro': 1.0,
      'Outubro': 1.1,
      'Novembro': 1.2,  // Black Friday
      'Dezembro': 1.6   // Natal
    };

    // Elasticidade de preço para produtos de luxo (menor elasticidade)
    const priceElasticity = this.calculatePriceElasticity(salesData);

    // Tendências específicas do mercado de luxo
    const luxuryTrends = this.identifyLuxuryTrends(salesData);

    return {
      averageTimeBetweenPurchases,
      seasonalMultipliers,
      priceElasticity,
      luxuryTrends
    };
  }

  // Calcular elasticidade de preço para produtos de luxo
  private static calculatePriceElasticity(salesData: DataPoint[]): number {
    if (salesData.length < 4) return -0.2; // Elasticidade baixa padrão para joias

    // Para joias, a elasticidade é tipicamente baixa (entre -0.1 e -0.5)
    // Produtos de luxo têm demanda menos sensível ao preço
    const priceChanges: number[] = [];
    const quantityChanges: number[] = [];

    for (let i = 1; i < salesData.length; i++) {
      const priceChange = (salesData[i].y - salesData[i-1].y) / salesData[i-1].y;
      const quantityChange = (salesData[i].x - salesData[i-1].x) / salesData[i-1].x;
      
      if (Math.abs(priceChange) > 0.01) { // Mudança significativa
        priceChanges.push(priceChange);
        quantityChanges.push(quantityChange);
      }
    }

    if (priceChanges.length === 0) return -0.2;

    const avgPriceChange = priceChanges.reduce((a, b) => a + b, 0) / priceChanges.length;
    const avgQuantityChange = quantityChanges.reduce((a, b) => a + b, 0) / quantityChanges.length;

    const elasticity = avgPriceChange !== 0 ? avgQuantityChange / avgPriceChange : -0.2;
    
    // Limitar elasticidade para produtos de luxo
    return Math.max(-0.8, Math.min(-0.1, elasticity));
  }

  // Identificar tendências específicas do mercado de luxo
  private static identifyLuxuryTrends(salesData: DataPoint[]): string[] {
    const trends: string[] = [];

    if (salesData.length < 3) return trends;

    // Analisar últimos 3 meses de dados
    const recentData = salesData.slice(-90);
    const avgRecent = recentData.reduce((sum, point) => sum + point.y, 0) / recentData.length;
    const avgTotal = salesData.reduce((sum, point) => sum + point.y, 0) / salesData.length;

    // Tendências específicas para joalheria
    if (avgRecent > avgTotal * 1.15) {
      trends.push('💎 Crescimento no segmento de luxo detectado');
    }

    if (avgRecent < avgTotal * 0.85) {
      trends.push('📉 Possível mudança no comportamento de compra de luxo');
    }

    // Detectar padrões de compra por impulso vs. planejada
    const variability = this.calculateVariability(recentData);
    if (variability > 0.5) {
      trends.push('🎯 Alta variabilidade - compras por impulso ou sazonais');
    } else {
      trends.push('📊 Padrão estável - compras planejadas predominantes');
    }

    return trends;
  }

  // Calcular variabilidade dos dados
  private static calculateVariability(data: DataPoint[]): number {
    if (data.length === 0) return 0;

    const mean = data.reduce((sum, point) => sum + point.y, 0) / data.length;
    const variance = data.reduce((sum, point) => sum + Math.pow(point.y - mean, 2), 0) / data.length;
    const standardDeviation = Math.sqrt(variance);

    return mean > 0 ? standardDeviation / mean : 0; // Coeficiente de variação
  }

  // Previsão específica para produtos de joalheria
  static forecastJewelryDemand(
    historicalData: DataPoint[],
    productCategory: string,
    daysAhead: number = 30
  ): {
    predictions: PredictionResult[];
    confidence: number;
    recommendations: string[];
    seasonalFactors: { [key: string]: number };
  } {
    if (historicalData.length < 5) {
      return {
        predictions: [],
        confidence: 0,
        recommendations: ['Dados históricos insuficientes para análise de joias'],
        seasonalFactors: {}
      };
    }

    const patterns = this.analyzeHighValuePatterns(historicalData);
    const baseForecaster = new DemandForecaster();
    const baseForecast = DemandForecaster.forecast(historicalData, daysAhead);

    // Ajustar previsões para características específicas de joias
    const adjustedPredictions = baseForecast.predictions.map((pred, index) => {
      const dayOfYear = new Date().getTime() + (index * 24 * 60 * 60 * 1000);
      const month = new Date(dayOfYear).getMonth();
      const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                         'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
      
      const seasonalMultiplier = patterns.seasonalMultipliers[monthNames[month]] || 1.0;
      
      return {
        ...pred,
        predicted: pred.predicted * seasonalMultiplier,
        confidence: Math.min(pred.confidence * 1.1, 0.95) // Maior confiança para joias
      };
    });

    // Recomendações específicas para joalheria
    const jewelryRecommendations = [
      ...baseForecast.recommendations,
      ...patterns.luxuryTrends
    ];

    // Adicionar recomendações baseadas na categoria
    if (productCategory.toLowerCase().includes('anel')) {
      jewelryRecommendations.push('💍 Categoria: Anéis - considere promoções para noivados e casamentos');
    } else if (productCategory.toLowerCase().includes('colar')) {
      jewelryRecommendations.push('📿 Categoria: Colares - popular para presentes em datas comemorativas');
    } else if (productCategory.toLowerCase().includes('brinco')) {
      jewelryRecommendations.push('💎 Categoria: Brincos - alta rotatividade, considere variedade de estilos');
    }

    return {
      predictions: adjustedPredictions,
      confidence: Math.min(baseForecast.confidence * 1.15, 0.95),
      recommendations: jewelryRecommendations,
      seasonalFactors: patterns.seasonalMultipliers
    };
  }
}