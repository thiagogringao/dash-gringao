import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number | null | undefined, abbreviate: boolean = false): string {
  if (value === null || value === undefined) return 'N/A'

  if (abbreviate && value >= 1000) {
    const units = ['', 'K', 'M', 'B', 'T']
    const unitIndex = Math.floor(Math.log10(Math.abs(value)) / 3)
    const scaledValue = value / Math.pow(1000, unitIndex)

    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: unitIndex > 0 ? 1 : 2,
      maximumFractionDigits: unitIndex > 0 ? 1 : 2
    }).format(scaledValue) + units[unitIndex]
  }

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'N/A'
  
  return new Intl.NumberFormat('pt-BR').format(value)
}

export function truncateText(text: string | null | undefined, maxLength: number = 30): string {
  if (!text) return 'N/A'
  
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text
}