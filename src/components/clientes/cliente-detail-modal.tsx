'use client'

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ClienteHistoricoStats } from './cliente-historico-stats'
import { ClienteHistoricoChart } from './cliente-historico-chart'
import { ClienteComprasTable } from './cliente-compras-table'
import { ClienteProdutosFavoritos } from './cliente-produtos-favoritos'
import { useClienteHistorico } from '@/hooks/use-cliente-historico'
import type { Cliente } from '@/types/cliente'
import {
  User,
  BarChart3,
  ShoppingBag,
  Star,
  Info,
  TrendingUp
} from 'lucide-react'

interface ClienteDetailModalProps {
  cliente: Cliente | null
  isOpen: boolean
  onClose: () => void
}

export function ClienteDetailModal({ cliente, isOpen, onClose }: ClienteDetailModalProps) {
  const { data: historico, isLoading: loadingHistorico, error } = useClienteHistorico({
    codigoCliente: cliente?.CODIGO_CLIENTE || '',
    limite: 500,
    periodo: 12
  })

  if (!cliente) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {cliente.NOME}
          </DialogTitle>
          <DialogDescription>
            Código: {cliente.CODIGO_CLIENTE} •
            {cliente.CATEGORIA && ` ${cliente.CATEGORIA} • `}
            {cliente.ATIVO !== false ? 'Cliente Ativo' : 'Cliente Inativo'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <Tabs defaultValue="info" className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="info" className="flex items-center gap-2">
                <Info className="h-4 w-4" />
                Informações
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="compras" className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" />
                Compras
              </TabsTrigger>
              <TabsTrigger value="produtos" className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                Favoritos
              </TabsTrigger>
              <TabsTrigger value="evolucao" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Evolução
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 mt-4 overflow-hidden">
              {/* Informações Básicas */}
              <TabsContent value="info" className="h-full overflow-hidden">
                <div className="h-full overflow-y-auto">
                  <div className="space-y-6 pr-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="space-y-4">
                        <h3 className="font-semibold text-lg border-b pb-2">Informações Pessoais</h3>
                        <div className="space-y-3 text-sm">
                          <div><strong>Nome:</strong> {cliente.NOME}</div>
                          {cliente.NOME_FANTASIA && <div><strong>Nome Fantasia:</strong> {cliente.NOME_FANTASIA}</div>}
                          {cliente.CPF_CNPJ && <div><strong>CPF/CNPJ:</strong> {cliente.CPF_CNPJ}</div>}
                          {cliente.RG_IE && <div><strong>RG/IE:</strong> {cliente.RG_IE}</div>}
                          {cliente.DATA_NASCIMENTO && (
                            <div><strong>Data de Nascimento:</strong> {new Date(cliente.DATA_NASCIMENTO).toLocaleDateString('pt-BR')}</div>
                          )}
                          {cliente.DATA_CADASTRO && (
                            <div><strong>Data de Cadastro:</strong> {new Date(cliente.DATA_CADASTRO).toLocaleDateString('pt-BR')}</div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="font-semibold text-lg border-b pb-2">Contato</h3>
                        <div className="space-y-3 text-sm">
                          {cliente.TELEFONE ? (
                            <div><strong>Telefone:</strong> {cliente.TELEFONE}</div>
                          ) : (
                            <div className="text-slate-500">Telefone não informado</div>
                          )}
                          {cliente.CELULAR && <div><strong>Celular:</strong> {cliente.CELULAR}</div>}
                          {cliente.EMAIL ? (
                            <div><strong>Email:</strong> {cliente.EMAIL}</div>
                          ) : (
                            <div className="text-slate-500">Email não informado</div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="font-semibold text-lg border-b pb-2">Endereço</h3>
                        <div className="space-y-3 text-sm">
                          {cliente.ENDERECO ? (
                            <div><strong>Endereço:</strong> {cliente.ENDERECO}{cliente.NUMERO ? `, ${cliente.NUMERO}` : ''}</div>
                          ) : (
                            <div className="text-slate-500">Endereço não informado</div>
                          )}
                          {cliente.BAIRRO && <div><strong>Bairro:</strong> {cliente.BAIRRO}</div>}
                          {cliente.CIDADE && cliente.UF ? (
                            <div><strong>Cidade:</strong> {cliente.CIDADE}, {cliente.UF}</div>
                          ) : (
                            <div className="text-slate-500">Cidade não informada</div>
                          )}
                          {cliente.CEP && <div><strong>CEP:</strong> {cliente.CEP}</div>}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="font-semibold text-lg border-b pb-2">Status e Categoria</h3>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <strong>Status:</strong>
                            <Badge variant={cliente.ATIVO !== false ? 'default' : 'secondary'}>
                              {cliente.ATIVO !== false ? 'Ativo' : 'Inativo'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <strong>Categoria:</strong>
                            <Badge variant="outline">
                              {cliente.CATEGORIA || 'Não definida'}
                            </Badge>
                          </div>
                          {cliente.TOTAL_COMPRADO && cliente.TOTAL_COMPRADO > 0 && (
                            <div><strong>Total Comprado:</strong> R$ {Number(cliente.TOTAL_COMPRADO).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                          )}
                        </div>
                      </div>

                      {historico && (
                        <div className="space-y-4">
                          <h3 className="font-semibold text-lg border-b pb-2">Resumo de Compras</h3>
                          <div className="space-y-3 text-sm">
                            <div><strong>Total de Compras:</strong> {historico.estatisticas.totalCompras}</div>
                            <div><strong>Valor Total Gasto:</strong> R$ {Number(historico.estatisticas.valorTotalCompras || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                            <div><strong>Ticket Médio:</strong> R$ {Number(historico.estatisticas.ticketMedio || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                            {historico.estatisticas.ultimaCompra && (
                              <div><strong>Última Compra:</strong> {new Date(historico.estatisticas.ultimaCompra).toLocaleDateString('pt-BR')}</div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Analytics e Estatísticas */}
              <TabsContent value="analytics" className="h-full overflow-hidden">
                <div className="h-full overflow-y-auto">
                  <div className="space-y-6 pr-4">
                    {historico ? (
                      <ClienteHistoricoStats
                        estatisticas={historico.estatisticas}
                        loading={loadingHistorico}
                      />
                    ) : (
                      <div className="text-center py-12">
                        {loadingHistorico ? (
                          <div>Carregando estatísticas...</div>
                        ) : error ? (
                          <div className="text-red-600">Erro ao carregar estatísticas</div>
                        ) : (
                          <div className="text-slate-500">Nenhuma estatística disponível</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Histórico de Compras */}
              <TabsContent value="compras" className="h-full overflow-hidden">
                <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                  <div className="pr-4 pb-4">
                    {historico ? (
                      <ClienteComprasTable
                        compras={historico.comprasRecentes}
                        loading={loadingHistorico}
                      />
                    ) : (
                      <div className="text-center py-12">
                        {loadingHistorico ? (
                          <div>Carregando compras...</div>
                        ) : error ? (
                          <div className="text-red-600">Erro ao carregar compras</div>
                        ) : (
                          <div className="text-slate-500">Nenhuma compra encontrada</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Produtos Favoritos */}
              <TabsContent value="produtos" className="h-full overflow-hidden">
                <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                  <div className="pr-4 pb-4">
                    {historico ? (
                      <ClienteProdutosFavoritos
                        produtos={historico.produtosMaisComprados}
                        loading={loadingHistorico}
                      />
                    ) : (
                      <div className="text-center py-12">
                        {loadingHistorico ? (
                          <div>Carregando produtos...</div>
                        ) : error ? (
                          <div className="text-red-600">Erro ao carregar produtos</div>
                        ) : (
                          <div className="text-slate-500">Nenhum produto encontrado</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Evolução Temporal */}
              <TabsContent value="evolucao" className="h-full overflow-hidden">
                <div className="h-full overflow-y-auto">
                  <div className="pr-4">
                    {historico ? (
                      <ClienteHistoricoChart
                        comprasPorMes={historico.compraPorMes}
                        loading={loadingHistorico}
                      />
                    ) : (
                      <div className="text-center py-12">
                        {loadingHistorico ? (
                          <div>Carregando evolução...</div>
                        ) : error ? (
                          <div className="text-red-600">Erro ao carregar evolução</div>
                        ) : (
                          <div className="text-slate-500">Nenhum dado de evolução disponível</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  )
}