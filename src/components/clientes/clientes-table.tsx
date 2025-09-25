'use client'

import { useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  createColumnHelper,
  flexRender,
} from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatNumber, truncateText } from '@/lib/utils'
import type { Cliente } from '@/types/cliente'
import {
  Eye,
  Phone,
  Mail,
  MapPin,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  ChevronUp,
  ChevronDown,
} from 'lucide-react'

interface ClientesTableProps {
  clientes: Cliente[]
  loading: boolean
  error: Error | null
  onViewCliente: (cliente: Cliente) => void
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  hasNextPage: boolean
  hasPrevPage: boolean
  pageSize: number
  onPageSizeChange: (size: number) => void
  totalItems: number
  orderBy: 'nome' | 'total_comprado' | 'categoria'
  onOrderByChange: (orderBy: 'nome' | 'total_comprado' | 'categoria') => void
}

const columnHelper = createColumnHelper<Cliente>()



export function ClientesTable({
  clientes,
  loading,
  error,
  onViewCliente,
  currentPage,
  totalPages,
  onPageChange,
  hasNextPage,
  hasPrevPage,
  pageSize,
  onPageSizeChange,
  totalItems,
  orderBy,
  onOrderByChange
}: ClientesTableProps) {

  // Função para mapear coluna para orderBy
  const getOrderByFromColumn = (columnId: string): 'nome' | 'total_comprado' | 'categoria' | null => {
    switch (columnId) {
      case 'NOME':
        return 'nome'
      case 'CATEGORIA':
        return 'categoria'
      case 'TOTAL_COMPRADO':
        return 'total_comprado'
      default:
        return null
    }
  }

  // Função para determinar se a coluna está ordenada e em que direção
  const getColumnSortDirection = (columnId: string): 'asc' | 'desc' | null => {
    const orderByValue = getOrderByFromColumn(columnId)
    if (!orderByValue || orderBy !== orderByValue) {
      return null
    }
    // Para nome sempre asc, para total_comprado sempre desc, para categoria sempre asc
    switch (orderByValue) {
      case 'nome':
      case 'categoria':
        return 'asc'
      case 'total_comprado':
        return 'desc'
      default:
        return null
    }
  }

  // Função para lidar com clique no cabeçalho
  const handleColumnHeaderClick = (columnId: string) => {
    const orderByValue = getOrderByFromColumn(columnId)
    if (orderByValue) {
      onOrderByChange(orderByValue)
    }
  }

  const getCategoriaColor = (categoria?: string) => {
    switch (categoria) {
      case 'VIP':
        return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'REGULAR':
        return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'OCASIONAL':
        return 'bg-gray-100 text-gray-700 border-gray-200'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  // Definir colunas com filtros
  const columns = useMemo(
    () => [
      columnHelper.accessor('NOME', {
        header: 'Cliente',
        cell: (info) => (
          <div className="flex flex-col">
            <div className="font-medium text-slate-900">
              {truncateText(info.getValue(), 25)}
            </div>
            {info.row.original.NOME_FANTASIA && (
              <div className="text-sm text-slate-500">
                {truncateText(info.row.original.NOME_FANTASIA, 30)}
              </div>
            )}
            <div className="text-xs text-slate-400 mt-1">
              ID: {info.row.original.CODIGO_CLIENTE}
            </div>
          </div>
        ),
      }),
      columnHelper.accessor('CPF_CNPJ', {
        header: 'Documento',
        cell: (info) => (
          <div className="text-sm">
            {info.getValue() ? (
              <div className="font-mono">
                {info.getValue()}
              </div>
            ) : (
              <span className="text-slate-400">Não informado</span>
            )}
            {info.row.original.RG_IE && (
              <div className="text-xs text-slate-500 mt-1">
                RG/IE: {info.row.original.RG_IE}
              </div>
            )}
          </div>
        ),
      }),
      columnHelper.accessor((row) => `${row.TELEFONE || row.CELULAR || ''} ${row.EMAIL || ''}`, {
        id: 'contato',
        header: 'Contato',
        cell: (info) => {
          const cliente = info.row.original
          return (
            <div className="space-y-1">
              {cliente.TELEFONE || cliente.CELULAR ? (
                <div className="flex items-center gap-1 text-sm">
                  <Phone className="h-3 w-3 text-slate-400" />
                  <span>{cliente.TELEFONE || cliente.CELULAR}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-sm text-slate-400">
                  <Phone className="h-3 w-3" />
                  <span>Não informado</span>
                </div>
              )}

              {cliente.EMAIL ? (
                <div className="flex items-center gap-1 text-sm">
                  <Mail className="h-3 w-3 text-slate-400" />
                  <span className="truncate max-w-[150px]">{cliente.EMAIL}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-sm text-slate-400">
                  <Mail className="h-3 w-3" />
                  <span>Não informado</span>
                </div>
              )}
            </div>
          )
        },
      }),
      columnHelper.accessor((row) => `${row.CIDADE || ''}, ${row.UF || ''} ${row.BAIRRO || ''}`, {
        id: 'localizacao',
        header: 'Localização',
        cell: (info) => {
          const cliente = info.row.original
          return (
            <div className="text-sm">
              {cliente.CIDADE && cliente.UF ? (
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-slate-400" />
                  <span>{truncateText(`${cliente.CIDADE}, ${cliente.UF}`, 20)}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-slate-400">
                  <MapPin className="h-3 w-3" />
                  <span>Não informado</span>
                </div>
              )}
              {cliente.BAIRRO && (
                <div className="text-xs text-slate-500 mt-1">
                  {truncateText(cliente.BAIRRO, 20)}
                </div>
              )}
            </div>
          )
        },
      }),
      columnHelper.accessor('CATEGORIA', {
        header: 'Categoria',
        cell: (info) => (
          <Badge className={getCategoriaColor(info.getValue())}>
            {info.getValue() || 'NÃO DEFINIDA'}
          </Badge>
        ),
      }),
      columnHelper.accessor((row) => row.ATIVO !== false ? 'Ativo' : 'Inativo', {
        id: 'status',
        header: 'Status',
        cell: (info) => {
          const isActive = info.row.original.ATIVO !== false
          return (
            <div className="flex items-center gap-2">
              {isActive ? (
                <>
                  <UserCheck className="h-4 w-4 text-green-600" />
                  <Badge variant="outline" className="text-green-700 border-green-200">
                    Ativo
                  </Badge>
                </>
              ) : (
                <>
                  <UserX className="h-4 w-4 text-red-600" />
                  <Badge variant="outline" className="text-red-700 border-red-200">
                    Inativo
                  </Badge>
                </>
              )}
            </div>
          )
        },
      }),
      columnHelper.accessor('TOTAL_COMPRADO', {
        header: 'Total Comprado',
        cell: (info) => (
          <div className="text-sm">
            {info.getValue() && info.getValue()! > 0 ? (
              <span className="font-medium text-green-600">
                {formatCurrency(info.getValue())}
              </span>
            ) : (
              <span className="text-slate-400">Sem compras</span>
            )}
          </div>
        ),
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Detalhes',
        cell: (info) => (
          <div className="text-right">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewCliente(info.row.original)}
            >
              <Eye className="h-4 w-4 mr-2" />
              Ver Detalhes
            </Button>
          </div>
        ),
      }),
    ],
    [onViewCliente]
  )

  const table = useReactTable({
    data: clientes,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  })

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-slate-200 animate-pulse rounded" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-red-700 font-medium">Erro ao carregar clientes</p>
          <p className="text-red-600 text-sm mt-1">{error.message}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">

      {/* Tabela */}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b bg-slate-50">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-left text-sm font-medium text-slate-500"
                  >
                    {header.isPlaceholder ? null : (
                      <button
                        className="flex items-center space-x-1 cursor-pointer hover:text-slate-900 w-full text-left"
                        onClick={() => handleColumnHeaderClick(header.column.id)}
                      >
                        <span>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </span>
                        {getOrderByFromColumn(header.column.id) && (
                          <span className="ml-1">
                            {getColumnSortDirection(header.column.id) === 'asc' ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : getColumnSortDirection(header.column.id) === 'desc' ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <div className="h-4 w-4 opacity-30">
                                <ChevronUp className="h-4 w-4" />
                              </div>
                            )}
                          </span>
                        )}
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-b hover:bg-slate-50">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Rodapé da tabela */}
      <div className="flex items-center justify-between p-4 border-t bg-slate-50">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <span>
            Mostrando {clientes.length} clientes
          </span>
        </div>

        {/* Controles de paginação */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">Itens por página:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="border border-slate-300 rounded px-2 py-1 text-sm"
            >
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={!hasPrevPage}
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>

            <span className="text-sm text-slate-600">
              Página {currentPage} de {totalPages}
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={!hasNextPage}
            >
              Próximo
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}