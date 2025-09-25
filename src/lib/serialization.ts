// Utility functions for handling BigInt serialization in API responses

/**
 * Converts BigInt values to numbers recursively in an object
 * This is necessary because JSON.stringify cannot handle BigInt values
 */
export function convertBigIntToNumber(obj: unknown): unknown {
  if (obj === null || obj === undefined) {
    return obj
  }

  if (typeof obj === 'bigint') {
    return Number(obj)
  }

  if (Array.isArray(obj)) {
    return obj.map(convertBigIntToNumber)
  }

  if (typeof obj === 'object') {
    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(obj)) {
      result[key] = convertBigIntToNumber(value)
    }
    return result
  }

  return obj
}

/**
 * Safely serializes an object to JSON, converting BigInt values to numbers
 */
export function safeJsonStringify(obj: unknown, space?: string | number): string {
  const converted = convertBigIntToNumber(obj)
  return JSON.stringify(converted, null, space)
}

/**
 * Creates a safe NextResponse.json that handles BigInt serialization
 */
export function createSafeJsonResponse(data: unknown, options?: ResponseInit) {
  const converted = convertBigIntToNumber(data)
  return Response.json(converted, options)
}

/**
 * Processes MySQL/Prisma query results to convert BigInt values to numbers
 * and ensures all numeric fields are properly typed
 */
export function processMysqlResult<T = Record<string, unknown>>(result: unknown[]): T[] {
  if (!Array.isArray(result)) {
    return [convertBigIntToNumber(result) as T]
  }

  return result.map(row => {
    if (!row || typeof row !== 'object') {
      return convertBigIntToNumber(row) as T
    }

    const processed: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(row)) {
      // Convert BigInt to number
      if (typeof value === 'bigint') {
        processed[key] = Number(value)
      }
      // Convert string numbers to actual numbers for common fields
      else if (typeof value === 'string' && isNumericField(key) && isNumericString(value)) {
        processed[key] = Number(value)
      }
      // Keep other values as-is
      else {
        processed[key] = value
      }
    }

    return processed as T
  })
}

/**
 * Checks if a field name is typically numeric
 */
function isNumericField(fieldName: string): boolean {
  const numericPatterns = [
    /total/i,
    /valor/i,
    /quantidade/i,
    /count/i,
    /sum/i,
    /avg/i,
    /min/i,
    /max/i,
    /codigo/i,
    /id$/i,
    /preco/i,
    /custo/i,
    /desconto/i,
    /margem/i,
    /ticket/i
  ]

  return numericPatterns.some(pattern => pattern.test(fieldName))
}

/**
 * Checks if a string represents a numeric value
 */
function isNumericString(str: string): boolean {
  if (typeof str !== 'string' || str.trim() === '') {
    return false
  }
  return !isNaN(Number(str)) && !isNaN(parseFloat(str))
}