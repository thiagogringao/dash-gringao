'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, TrendingUp, Package, AlertTriangle, DollarSign } from 'lucide-react';
import { AnaliseEstoqueExcedente, ResultadoIA } from '../../types/estoque-excedente';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Area, AreaChart
} from 'recharts';

interface EstoqueExcedenteAnalyzerProps {
  className?: string;
}

const CORES_GRAFICO = [
  '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00',
  '#ff00ff', '#00ffff', '#ff0000', '#0000ff', '#ffff00'
];

export function EstoqueExcedenteAnalyzer({ className }: EstoqueExcedenteAnalyzerProps) {
  const [analise, setAnalise] = useState<AnaliseEstoqueExcedente | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mesesProjecao, setMesesProjecao] = useState('3');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('todas');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [retryCount, setRetryCount] = useState(0);
  const [lastAnalysisTime, setLastAnalysisTime] = useState<Date | null>(null);

  const validateInputs = (): string[] => {
    const errors: string[] = [];
    
    const meses = parseInt(mesesProjecao);
    if (meses < 1 || meses > 12) {
      errors.push('Período deve estar entre 1 e 12 meses');
    }
    
    if (!Number.isInteger(meses)) {
      errors.push('Período deve ser um número inteiro');
    }
    
    return errors;
  };
  
  const executarAnalise = async () => {
    // Validar inputs
    const errors = validateInputs();
    setValidationErrors(errors);
    
    if (errors.length > 0) {
      setError('Por favor, corrija os erros de validação antes de continuar');
      return;
    }
    
    // Verificar se não foi executada recentemente (evitar spam)
    if (lastAnalysisTime && Date.now() - lastAnalysisTime.getTime() < 2000) {
      setError('Aguarde alguns segundos antes de executar nova análise');
      return;
    }
    
    setLoading(true);
    setError(null);
    setValidationErrors([]);
    
    try {
      const params = new URLSearchParams({
        meses: mesesProjecao,
        tendencia: 'true'
      });
      
      if (categoriaFiltro !== 'todas') {
        params.append('categoria', categoriaFiltro);
      }
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout
      
      const response = await fetch(`/api/ia/estoque-excedente?${params}`, {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status} - ${response.statusText}`);
      }
      
      const resultado: ResultadoIA = await response.json();
      
      if (!resultado.sucesso) {
        throw new Error(resultado.erro || 'Erro na análise');
      }
      
      // Validar estrutura dos dados retornados
      if (!resultado.dados || typeof resultado.dados !== 'object') {
        throw new Error('Dados de resposta inválidos');
      }
      
      if (!resultado.dados.totalValorExcedente || !Array.isArray(resultado.dados.itensExcedentes)) {
        throw new Error('Estrutura de dados de análise inválida');
      }
      
      setAnalise(resultado.dados || null);
      setLastAnalysisTime(new Date());
      setRetryCount(0); // Reset retry count on success
    } catch (err) {
      console.error('Erro na análise:', err);
      
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          setError('Análise cancelada por timeout. Tente novamente.');
        } else if (err.message.includes('fetch')) {
          setError('Erro de conexão com o servidor. Verifique sua conexão.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Erro inesperado. Tente novamente.');
      }
      
      setRetryCount(prev => prev + 1);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRetry = () => {
    if (retryCount < 3) {
      executarAnalise();
    } else {
      setError('Muitas tentativas falharam. Aguarde alguns minutos antes de tentar novamente.');
    }
  };

  useEffect(() => {
    executarAnalise();
  }, []);

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  const formatarNumero = (valor: number) => {
    return new Intl.NumberFormat('pt-BR').format(valor);
  };

  const obterCorSeveridade = (diasCobertura: number) => {
    if (diasCobertura > 180) return 'bg-red-100 text-red-800';
    if (diasCobertura > 120) return 'bg-yellow-100 text-yellow-800';
    if (diasCobertura > 90) return 'bg-blue-100 text-blue-800';
    return 'bg-green-100 text-green-800';
  };

  const dadosGraficoCategoria = analise?.resumoPorCategoria.map(item => ({
    categoria: item.categoria,
    valor: item.valorExcedente,
    itens: item.quantidadeItens
  })) || [];

  const dadosGraficoProdutos = analise?.itensExcedentes.slice(0, 10).map(item => ({
    produto: item.descricao.length > 20 ? item.descricao.substring(0, 20) + '...' : item.descricao,
    valor: item.valorExcedente,
    quantidade: item.quantidadeExcedente
  })) || [];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Controles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Análise de Estoque Excedente - Joalheria
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">Período de Projeção</label>
              <Select 
                value={mesesProjecao} 
                onValueChange={(value) => {
                  setMesesProjecao(value);
                  setValidationErrors([]);
                  setError(null);
                }}
              >
                <SelectTrigger className={`w-40 ${
                  validationErrors.some(err => err.includes('Período')) 
                    ? 'border-red-300 bg-red-50' 
                    : ''
                }`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 mês</SelectItem>
                  <SelectItem value="3">3 meses</SelectItem>
                  <SelectItem value="6">6 meses</SelectItem>
                  <SelectItem value="12">12 meses</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Categoria</label>
              <Select value={categoriaFiltro} onValueChange={setCategoriaFiltro}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas as categorias</SelectItem>
                  <SelectItem value="Joias">Joias</SelectItem>
                  <SelectItem value="Anéis">Anéis</SelectItem>
                  <SelectItem value="Colares">Colares</SelectItem>
                  <SelectItem value="Brincos">Brincos</SelectItem>
                  <SelectItem value="Pulseiras">Pulseiras</SelectItem>
                  <SelectItem value="Relógios">Relógios</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button 
              onClick={executarAnalise} 
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <TrendingUp className="h-4 w-4" />
              )}
              {loading ? 'Analisando...' : 'Executar Análise'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Erros de Validação */}
      {validationErrors.length > 0 && (
        <Card className="border-yellow-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-2 text-yellow-600">
              <AlertTriangle className="h-5 w-5 mt-0.5" />
              <div>
                <h4 className="text-yellow-800 font-medium mb-2">Erros de Validação:</h4>
                <ul className="text-yellow-700 text-sm space-y-1">
                  {validationErrors.map((error, index) => (
                    <li key={`error-${index}-${error.slice(0,10)}`}>• {error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Erro Geral */}
      {error && (
        <Card className="border-red-200">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-2 text-red-600">
                <AlertTriangle className="h-5 w-5 mt-0.5" />
                <div>
                  <span className="text-red-700 block">{error}</span>
                  {retryCount > 0 && (
                    <span className="text-red-600 text-sm mt-1 block">
                      Tentativa {retryCount} de 3
                    </span>
                  )}
                </div>
              </div>
              {retryCount < 3 && (
                <Button
                  onClick={handleRetry}
                  variant="outline"
                  size="sm"
                  disabled={loading}
                  className="text-red-600 hover:text-red-800"
                >
                  Tentar Novamente
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {analise && (
        <>
          {/* Resumo Executivo */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Excedente em Joias</p>
                    <p className="text-2xl font-bold text-red-600">
                      {formatarMoeda(analise.totalValorExcedente)}
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Peças Excedentes</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {formatarNumero(analise.totalItens)}
                    </p>
                  </div>
                  <Package className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Tipos de Joias Afetadas</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {analise.resumoPorCategoria.length}
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Período Análise</p>
                    <p className="text-lg font-bold text-gray-700">
                      {mesesProjecao} {parseInt(mesesProjecao) === 1 ? 'mês' : 'meses'}
                    </p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-gray-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Gráficos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {/* Gráfico por Categoria */}
            <Card>
              <CardHeader>
                <CardTitle>Excedente por Tipo de Joia</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dadosGraficoCategoria}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="categoria" angle={-45} textAnchor="end" height={80} />
                    <YAxis tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`} />
                    <Tooltip 
                      formatter={(value: number) => [formatarMoeda(value), 'Valor Excedente']}
                      labelFormatter={(label) => `Categoria: ${label}`}
                    />
                    <Legend />
                    <Bar dataKey="valor" fill="#ef4444" name="Valor Excedente" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Distribuição do Excedente (Pizza) */}
            <Card>
              <CardHeader>
                <CardTitle>Distribuição do Excedente</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={dadosGraficoCategoria}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="valor"
                    >
                      {dadosGraficoCategoria.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'][index % 5]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [formatarMoeda(value), 'Valor Excedente']} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Gráfico Top Produtos */}
            <Card className="xl:col-span-1">
              <CardHeader>
                <CardTitle>Top 8 Joias Excedentes</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dadosGraficoProdutos.slice(0, 8)} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`} />
                    <YAxis dataKey="produto" type="category" width={100} fontSize={12} />
                    <Tooltip 
                      formatter={(value: number) => [formatarMoeda(value), 'Valor Excedente']}
                    />
                    <Legend />
                    <Bar dataKey="valor" fill="#f59e0b" name="Valor Excedente" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Gráfico de Análise Temporal */}
          <Card>
            <CardHeader>
              <CardTitle>Análise de Estoque vs Demanda Projetada - Joias</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={dadosGraficoProdutos.slice(0, 15)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="produto" angle={-45} textAnchor="end" height={100} fontSize={10} />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'quantidade' ? `${formatarNumero(Number(value))} unidades` : formatarMoeda(Number(value)),
                      name === 'quantidade' ? 'Quantidade Excedente' : 'Valor Excedente'
                    ]}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="quantidade" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} name="Quantidade Excedente" />
                  <Line type="monotone" dataKey="valor" stroke="#ef4444" strokeWidth={2} name="Valor Excedente" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Tabela Detalhada */}
          <Card>
            <CardHeader>
              <CardTitle>Detalhamento das Joias Excedentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produto</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead className="text-right">Estoque Atual</TableHead>
                      <TableHead className="text-right">Demanda 3M</TableHead>
                      <TableHead className="text-right">Excedente</TableHead>
                      <TableHead className="text-right">Valor Excedente</TableHead>
                      <TableHead className="text-center">Cobertura</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analise.itensExcedentes.map((item, index) => (
                      <TableRow key={`${item.codigoProduto}-${index}`}>
                        <TableCell className="font-medium">
                          <div>
                            <div className="font-semibold">{item.descricao}</div>
                            <div className="text-sm text-gray-500">Cód: {item.codigoProduto}</div>
                          </div>
                        </TableCell>
                        <TableCell>{item.categoria}</TableCell>
                        <TableCell className="text-right">{formatarNumero(item.estoqueAtual)}</TableCell>
                        <TableCell className="text-right">{formatarNumero(Math.round(item.demandaProjetada3Meses))}</TableCell>
                        <TableCell className="text-right font-semibold text-orange-600">
                          {formatarNumero(item.quantidadeExcedente)}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-red-600">
                          {formatarMoeda(item.valorExcedente)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className={obterCorSeveridade(item.diasCobertura)}>
                            {Math.round(item.diasCobertura)} dias
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}