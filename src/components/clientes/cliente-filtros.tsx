'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { formatCurrency } from '@/lib/utils'
import type { FiltrosCliente, Cliente } from '@/types/cliente'
import { X, Filter, RotateCcw } from 'lucide-react'

interface ClienteFiltrosProps {
  filtros: FiltrosCliente
  onChange: (filtros: FiltrosCliente) => void
  onClose: () => void
}

// Lista de UFs brasileiras
const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
]

// Principais cidades (em um cenário real, viriam da API)
const CIDADES_PRINCIPAIS = [
  'São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Brasília',
  'Salvador', 'Fortaleza', 'Recife', 'Porto Alegre', 'Curitiba',
  'Goiânia', 'Belém', 'Guarulhos', 'Campinas', 'São Luís',
  'São Gonçalo', 'Maceió', 'Duque de Caxias', 'Natal'
]

export function ClienteFiltros({ filtros, onChange, onClose }: ClienteFiltrosProps) {
  const [filtrosLocal, setFiltrosLocal] = useState<FiltrosCliente>(filtros)

  const handleChange = (key: keyof FiltrosCliente, value: any) => {
    const novosFiltros = { ...filtrosLocal, [key]: value }
    setFiltrosLocal(novosFiltros)
  }

  const handleApply = () => {
    onChange(filtrosLocal)
  }

  const handleClear = () => {
    const filtrosVazios: FiltrosCliente = {}
    setFiltrosLocal(filtrosVazios)
    onChange(filtrosVazios)
  }

  const handleDateChange = (key: 'dataInicioUltimaCompra' | 'dataFimUltimaCompra', value: string) => {
    handleChange(key, value)
  }

  return (
    <Card className="border-2 border-blue-200 bg-blue-50/50">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-blue-900">Filtros Avançados</h3>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleClear}>
              <RotateCcw className="h-4 w-4 mr-1" />
              Limpar
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Localização */}
          <div className="space-y-4">
            <h4 className="font-medium text-slate-700 border-b pb-2">Localização</h4>

            <div>
              <Label htmlFor="cidade">Cidade</Label>
              <Select
                value={filtrosLocal.cidade || ''}
                onValueChange={(value) => handleChange('cidade', value === 'todas' ? undefined : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todas as cidades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas as cidades</SelectItem>
                  {CIDADES_PRINCIPAIS.map((cidade) => (
                    <SelectItem key={cidade} value={cidade}>
                      {cidade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="uf">Estado (UF)</Label>
              <Select
                value={filtrosLocal.uf || ''}
                onValueChange={(value) => handleChange('uf', value === 'todos' ? undefined : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todos os estados" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os estados</SelectItem>
                  {UFS.map((uf) => (
                    <SelectItem key={uf} value={uf}>
                      {uf}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status e Categoria */}
          <div className="space-y-4">
            <h4 className="font-medium text-slate-700 border-b pb-2">Status e Categoria</h4>

            <div>
              <Label htmlFor="categoria">Categoria</Label>
              <Select
                value={filtrosLocal.categoria || 'todas'}
                onValueChange={(value) => handleChange('categoria', value === 'todas' ? undefined : (value as Cliente['CATEGORIA']))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todas as categorias" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas as categorias</SelectItem>
                  <SelectItem value="VIP">VIP</SelectItem>
                  <SelectItem value="REGULAR">Regular</SelectItem>
                  <SelectItem value="OCASIONAL">Ocasional</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="ativo"
                checked={filtrosLocal.ativo === true}
                onCheckedChange={(checked) =>
                  handleChange('ativo', checked ? true : undefined)
                }
              />
              <Label htmlFor="ativo">Apenas clientes ativos</Label>
            </div>
          </div>

          {/* Faixa de Valores */}
          <div className="space-y-4">
            <h4 className="font-medium text-slate-700 border-b pb-2">Valor de Compras</h4>

            <div>
              <Label>Valor Mínimo: {formatCurrency(filtrosLocal.valorMinimo || 0)}</Label>
              <Slider
                value={[filtrosLocal.valorMinimo || 0]}
                onValueChange={(value) => handleChange('valorMinimo', value[0])}
                max={10000}
                step={100}
                className="mt-2"
              />
            </div>

            <div>
              <Label>Valor Máximo: {formatCurrency(filtrosLocal.valorMaximo || 50000)}</Label>
              <Slider
                value={[filtrosLocal.valorMaximo || 50000]}
                onValueChange={(value) => handleChange('valorMaximo', value[0])}
                min={1000}
                max={50000}
                step={500}
                className="mt-2"
              />
            </div>
          </div>

          {/* Período da Última Compra */}
          <div className="space-y-4">
            <h4 className="font-medium text-slate-700 border-b pb-2">Última Compra</h4>

            <div>
              <Label htmlFor="dataInicioUltimaCompra">Data Início</Label>
              <Input
                id="dataInicioUltimaCompra"
                type="date"
                value={filtrosLocal.dataInicioUltimaCompra || ''}
                onChange={(e) => handleDateChange('dataInicioUltimaCompra', e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="dataFimUltimaCompra">Data Fim</Label>
              <Input
                id="dataFimUltimaCompra"
                type="date"
                value={filtrosLocal.dataFimUltimaCompra || ''}
                onChange={(e) => handleDateChange('dataFimUltimaCompra', e.target.value)}
              />
            </div>
          </div>

          {/* Presença de Contato */}
          <div className="space-y-4">
            <h4 className="font-medium text-slate-700 border-b pb-2">Contato</h4>

            <div className="flex items-center space-x-2">
              <Switch
                id="temContato"
                checked={filtrosLocal.temContato === true}
                onCheckedChange={(checked) =>
                  handleChange('temContato', checked ? true : undefined)
                }
              />
              <Label htmlFor="temContato">Tem telefone cadastrado</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="temEmail"
                checked={filtrosLocal.temEmail === true}
                onCheckedChange={(checked) =>
                  handleChange('temEmail', checked ? true : undefined)
                }
              />
              <Label htmlFor="temEmail">Tem email cadastrado</Label>
            </div>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleApply} className="bg-blue-600 hover:bg-blue-700">
            <Filter className="h-4 w-4 mr-2" />
            Aplicar Filtros
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}