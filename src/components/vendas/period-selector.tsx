'use client'

import { Button } from '@/components/ui/button'
import { SimpleDatePicker } from './simple-date-picker'

interface PeriodSelectorProps {
  tipoPeriodo: 'dia' | 'mes' | 'ano'
  onTipoPeriodoChange: (tipo: 'dia' | 'mes' | 'ano') => void
  dataFiltro?: Date
  onDataChange?: (date: Date | undefined) => void
  mesSelecionado?: number
  onMesChange?: (mes: number) => void
  anoSelecionado?: number
  onAnoChange?: (ano: number) => void
  label?: string
  datePlaceholder?: string
  compact?: boolean
}

export function PeriodSelector({
  tipoPeriodo,
  onTipoPeriodoChange,
  dataFiltro,
  onDataChange,
  mesSelecionado,
  onMesChange,
  anoSelecionado,
  onAnoChange,
  label,
  datePlaceholder = "Selecione a data",
  compact = false
}: PeriodSelectorProps) {
  const buttonSize = compact ? "sm" : "sm"
  const gapClass = compact ? "gap-2" : "gap-4"

  return (
    <div className="space-y-3">
      {label && (
        <h4 className="text-sm font-medium text-black">{label}</h4>
      )}

      {/* Botões de Tipo de Período */}
      <div className={`flex items-center ${gapClass}`}>
        <Button
          variant={tipoPeriodo === 'dia' ? 'default' : 'outline'}
          size={buttonSize}
          onClick={() => onTipoPeriodoChange('dia')}
        >
          Dia
        </Button>
        <Button
          variant={tipoPeriodo === 'mes' ? 'default' : 'outline'}
          size={buttonSize}
          onClick={() => onTipoPeriodoChange('mes')}
        >
          Mês Completo
        </Button>
        <Button
          variant={tipoPeriodo === 'ano' ? 'default' : 'outline'}
          size={buttonSize}
          onClick={() => onTipoPeriodoChange('ano')}
        >
          Ano Completo
        </Button>
      </div>

      {/* Seletores de Período */}
      {tipoPeriodo === 'dia' && onDataChange && (
        <div>
          <SimpleDatePicker
            date={dataFiltro}
            onDateChange={onDataChange}
            placeholder={datePlaceholder}
          />
        </div>
      )}

      {tipoPeriodo === 'mes' && onMesChange && onAnoChange && (
        <div className={`flex items-center ${gapClass}`}>
          <div>
            <label className="block text-xs font-medium text-black mb-1">Mês</label>
            <select
              value={mesSelecionado}
              onChange={(e) => onMesChange(Number(e.target.value))}
              className="px-3 py-1 text-sm text-black border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={1}>Janeiro</option>
              <option value={2}>Fevereiro</option>
              <option value={3}>Março</option>
              <option value={4}>Abril</option>
              <option value={5}>Maio</option>
              <option value={6}>Junho</option>
              <option value={7}>Julho</option>
              <option value={8}>Agosto</option>
              <option value={9}>Setembro</option>
              <option value={10}>Outubro</option>
              <option value={11}>Novembro</option>
              <option value={12}>Dezembro</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-black mb-1">Ano</label>
            <select
              value={anoSelecionado}
              onChange={(e) => onAnoChange(Number(e.target.value))}
              className="px-3 py-1 text-sm text-black border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map(ano => (
                <option key={ano} value={ano}>{ano}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {tipoPeriodo === 'ano' && onAnoChange && (
        <div>
          <label className="block text-xs font-medium text-black mb-1">Ano</label>
          <select
            value={anoSelecionado}
            onChange={(e) => onAnoChange(Number(e.target.value))}
            className="px-3 py-1 text-sm text-black border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map(ano => (
              <option key={ano} value={ano}>{ano}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  )
}