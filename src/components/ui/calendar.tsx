'use client'

import * as React from 'react'
import { DayPicker } from 'react-day-picker'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      locale={ptBR}
      showOutsideDays={showOutsideDays}
      weekStartsOn={0}
      formatters={{
        formatWeekdayName: (day) => format(day, 'EEEEE', { locale: ptBR }).toUpperCase(),
        formatCaption: (date) => format(date, 'MMMM yyyy', { locale: ptBR }),
      }}
      className={cn('p-4 bg-white', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
        month: 'space-y-4 w-full',
        caption: 'flex justify-between items-center mb-4 px-1',
        caption_label: 'text-lg font-semibold text-gray-900 capitalize',
        nav: 'flex items-center space-x-1',
        nav_button: cn(
          'h-8 w-8 bg-transparent p-0 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md inline-flex items-center justify-center'
        ),
        nav_button_previous: '',
        nav_button_next: '',
        table: 'w-full table-fixed border-collapse',
        head_row: 'flex w-full mb-2',
        head_cell: 'text-gray-600 font-medium text-sm flex-1 h-8 flex items-center justify-center',
        row: 'flex w-full mb-1',
        cell: 'flex-1 h-10 text-center text-sm p-0 relative hover:bg-gray-100 rounded-md flex items-center justify-center',
        day: 'h-10 w-full p-0 font-normal text-gray-900 hover:bg-gray-100 rounded-md inline-flex items-center justify-center',
        day_range_end: 'day-range-end',
        day_selected: 'bg-gray-400 text-white hover:bg-gray-500 hover:text-white focus:bg-gray-400 focus:text-white rounded-md',
        day_today: 'bg-gray-100 text-gray-900 font-semibold',
        day_outside: 'text-gray-400 opacity-50 hover:bg-gray-100 hover:text-gray-400',
        day_disabled: 'text-gray-300 opacity-50',
        day_range_middle: 'aria-selected:bg-accent aria-selected:text-accent-foreground',
        day_hidden: 'invisible',
        ...classNames,
      }}
      components={{}}
      {...props}
    />
  )
}
Calendar.displayName = 'Calendar'

export { Calendar }