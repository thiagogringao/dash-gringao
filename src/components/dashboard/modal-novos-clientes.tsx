'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, Calendar, MapPin, Phone, Mail, X, Loader2 } from 'lucide-react'

interface NovoCliente {
  codigo: string
  nome: string
  cidade?: string
  uf?: string
  telefone?: string
  email?: string
  dataCadastro: string
  diasCadastrado: number
}

interface ModalNovosClientesProps {
  isOpen: boolean
  onClose: () => void
  periodo?: 'mes' | 'semana' | 'hoje'
}

export default function ModalNovosClientes({
  isOpen,
  onClose,
  periodo = 'mes'
}: ModalNovosClientesProps) {
  const [novosClientes, setNovosClientes] = useState<NovoCliente[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const periodoTexto = {
    mes: 'este mês',
    semana: 'esta semana',
    hoje: 'hoje'
  }

  const formatarData = (dataISO: string) => {
    return new Date(dataISO).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (dias: number) => {
    if (dias === 0) {
      return <Badge variant="default" className="bg-green-100 text-green-800">Hoje</Badge>
    } else if (dias <= 7) {
      return <Badge variant="secondary" className="bg-gray-100 text-gray-800">Esta semana</Badge>
    } else if (dias <= 30) {
      return <Badge variant="outline" className="bg-gray-100 text-gray-800">Este mês</Badge>
    }
    return <Badge variant="outline">{dias} dias atrás</Badge>
  }

  useEffect(() => {
    if (isOpen) {
      fetchNovosClientes()
    }
  }, [isOpen, periodo])

  const fetchNovosClientes = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/clientes/mongodb?periodo=${periodo}`)

      if (!response.ok) {
        throw new Error('Erro ao buscar novos clientes')
      }

      const data = await response.json()
      setNovosClientes(data.clientes || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      console.error('Erro ao buscar novos clientes:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-100 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl max-h-[80vh] w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                Novos Clientes Cadastrados {periodoTexto[periodo]}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
              <span className="ml-2 text-gray-600">Carregando novos clientes...</span>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="text-red-600 mb-4">
                <X className="h-12 w-12 mx-auto mb-2" />
                <p className="text-lg font-medium">Erro ao carregar dados</p>
                <p className="text-sm text-gray-600">{error}</p>
              </div>
              <Button onClick={fetchNovosClientes} variant="outline">
                Tentar Novamente
              </Button>
            </div>
          ) : novosClientes.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium text-gray-900">
                Nenhum cliente novo {periodoTexto[periodo]}
              </p>
              <p className="text-gray-600">
                Não há registros de novos clientes para o período selecionado.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-600">
                  Encontrados {novosClientes.length} novos clientes {periodoTexto[periodo]}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {novosClientes.map((cliente) => (
                  <Card key={cliente.codigo} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 text-lg">
                            {cliente.nome}
                          </h3>
                          <p className="text-sm text-gray-500">
                            Cliente #{cliente.codigo}
                          </p>
                        </div>
                        {getStatusBadge(cliente.diasCadastrado)}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          <span>Cadastrado em: {formatarData(cliente.dataCadastro)}</span>
                        </div>

                        {cliente.cidade && cliente.uf && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin className="h-4 w-4" />
                            <span>{cliente.cidade}, {cliente.uf}</span>
                          </div>
                        )}

                        {cliente.telefone && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone className="h-4 w-4" />
                            <span>{cliente.telefone}</span>
                          </div>
                        )}

                        {cliente.email && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail className="h-4 w-4" />
                            <span className="truncate">{cliente.email}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
          <Button onClick={onClose} variant="outline">
            Fechar
          </Button>
        </div>
      </div>
    </div>
  )
}