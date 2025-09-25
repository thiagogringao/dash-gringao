'use client'

import * as React from 'react'
import { Calendar as CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface SimpleDatePickerProps {
  date?: Date
  onDateChange: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
}

const meses = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

export function SimpleDatePicker({ date, onDateChange, placeholder = 'Selecione uma data', disabled }: SimpleDatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [selectedDay, setSelectedDay] = React.useState(date?.getDate() || 1)
  const [selectedMonth, setSelectedMonth] = React.useState(date?.getMonth() || 0)
  const [selectedYear, setSelectedYear] = React.useState(date?.getFullYear() || new Date().getFullYear())

  const anos = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i)
  const dias = Array.from({ length: 31 }, (_, i) => i + 1)

  const handleApply = () => {
    const newDate = new Date(selectedYear, selectedMonth, selectedDay)
    onDateChange(newDate)
    setOpen(false)
  }

  const formatDate = (date: Date) => {
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`
  }

  React.useEffect(() => {
    if (date) {
      setSelectedDay(date.getDate())
      setSelectedMonth(date.getMonth())
      setSelectedYear(date.getFullYear())
    }
  }, [date])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={'outline'}
          className={cn(
            'w-[280px] justify-start text-left font-normal',
            !date && 'text-muted-foreground'
          )}
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? formatDate(date) : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-4 bg-white border border-gray-200 shadow-lg rounded-lg">
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-black">Selecione a data</h3>
          
          <div className="grid grid-cols-3 gap-3">
            {/* Dia */}
            <div>
              <label className="block text-xs font-medium text-black mb-1">Dia</label>
              <select 
                value={selectedDay}
                onChange={(e) => setSelectedDay(Number(e.target.value))}
                className="w-full px-2 py-1 text-sm text-black border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                {dias.map(dia => (
                  <option key={dia} value={dia}>{dia}</option>
                ))}
              </select>
            </div>

            {/* Mês */}
            <div>
              <label className="block text-xs font-medium text-black mb-1">Mês</label>
              <select 
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="w-full px-2 py-1 text-sm text-black border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                {meses.map((mes, index) => (
                  <option key={`mes-${mes}`} value={index}>{mes}</option>
                ))}
              </select>
            </div>

            {/* Ano */}
            <div>
              <label className="block text-xs font-medium text-black mb-1">Ano</label>
              <select 
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="w-full px-2 py-1 text-sm text-black border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                {anos.map(ano => (
                  <option key={ano} value={ano}>{ano}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button 
              onClick={handleApply}
              size="sm" 
              className="flex-1 bg-gray-400 hover:bg-gray-500 text-white"
            >
              Aplicar
            </Button>
            <Button 
              onClick={() => setOpen(false)}
              size="sm" 
              variant="outline"
              className="flex-1"
            >
              Cancelar
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}