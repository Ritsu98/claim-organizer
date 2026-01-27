/**
 * Utility to extract common fields from Excel JSON data
 * Handles various column name variations and data type conversions
 */

export interface ExtractedFields {
  companyName?: string | null
  nip?: string | null
  amount?: number | null
  currency?: string | null
  dueDate?: Date | null
  issueDate?: Date | null
}

/**
 * Extract common fields from Excel row data
 * Handles Polish financial data structure and common variations
 */
export function extractFields(data: Record<string, unknown>): ExtractedFields {
  const fields: ExtractedFields = {}

  // Extract company name - try multiple possible column names
  const companyNameKeys = [
    'Nazwa kontahenta (pełna)',
    'Nazwa kontahenta',
    'Company Name',
    'Company',
    'Kontrahent',
    'Nazwa',
  ]
  for (const key of companyNameKeys) {
    if (data[key] != null) {
      fields.companyName = String(data[key]).trim() || null
      break
    }
  }

  // Extract NIP (Tax ID)
  const nipKeys = ['NIP', 'Tax ID', 'TaxID', 'NIP Number']
  for (const key of nipKeys) {
    if (data[key] != null) {
      const nip = String(data[key]).trim()
      fields.nip = nip || null
      break
    }
  }

  // Extract amount - try multiple column names
  const amountKeys = [
    'SUMA (do spisu)',
    'SUMA',
    'razem',
    'Amount',
    'Total',
    'Sum',
    'Kwota',
  ]
  for (const key of amountKeys) {
    if (data[key] != null) {
      const amount = parseNumber(data[key])
      if (amount !== null) {
        fields.amount = amount
        break
      }
    }
  }

  // Extract currency
  const currencyKeys = ['waluta', 'Currency', 'Waluta']
  for (const key of currencyKeys) {
    if (data[key] != null) {
      fields.currency = String(data[key]).trim().toUpperCase() || null
      break
    }
  }

  // Extract due date
  const dueDateKeys = [
    'data wymagalności',
    'Due Date',
    'DueDate',
    'Termin płatności',
    'Data wymagalności',
  ]
  for (const key of dueDateKeys) {
    if (data[key] != null) {
      const date = parseDate(data[key])
      if (date) {
        fields.dueDate = date
        break
      }
    }
  }

  // Extract issue date
  const issueDateKeys = [
    'data wystawienia',
    'Issue Date',
    'IssueDate',
    'Data wystawienia',
    'Invoice Date',
  ]
  for (const key of issueDateKeys) {
    if (data[key] != null) {
      const date = parseDate(data[key])
      if (date) {
        fields.issueDate = date
        break
      }
    }
  }

  return fields
}

/**
 * Parse number from various formats
 * Handles strings with commas, dots, spaces, etc.
 */
function parseNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return isNaN(value) ? null : value
  }

  if (typeof value !== 'string') {
    return null
  }

  // Remove spaces and common formatting
  let cleaned = value.trim().replace(/\s+/g, '')
  
  // Handle European format (1.234,56) vs US format (1,234.56)
  const hasComma = cleaned.includes(',')
  const hasDot = cleaned.includes('.')
  
  if (hasComma && hasDot) {
    // Determine format by position
    const lastComma = cleaned.lastIndexOf(',')
    const lastDot = cleaned.lastIndexOf('.')
    if (lastComma > lastDot) {
      // European: 1.234,56
      cleaned = cleaned.replace(/\./g, '').replace(',', '.')
    } else {
      // US: 1,234.56
      cleaned = cleaned.replace(/,/g, '')
    }
  } else if (hasComma && !hasDot) {
    // Could be European decimal or US thousands separator
    // If comma is near the end, treat as decimal
    const parts = cleaned.split(',')
    if (parts.length === 2 && parts[1].length <= 2) {
      cleaned = cleaned.replace(',', '.')
    } else {
      cleaned = cleaned.replace(/,/g, '')
    }
  } else if (hasDot && !hasComma) {
    // Likely US format, remove thousands separators if any
    const parts = cleaned.split('.')
    if (parts.length > 2) {
      // Multiple dots = thousands separator
      cleaned = cleaned.replace(/\./g, '')
    }
  }

  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? null : parsed
}

/**
 * Parse date from various formats
 * Handles common date formats: YYYY-MM-DD, DD.MM.YYYY, DD/MM/YYYY, etc.
 */
function parseDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value
  }

  if (typeof value !== 'string') {
    return null
  }

  const cleaned = value.trim()
  if (!cleaned) {
    return null
  }

  // Try ISO format first (YYYY-MM-DD)
  if (/^\d{4}-\d{2}-\d{2}/.test(cleaned)) {
    const date = new Date(cleaned)
    if (!isNaN(date.getTime())) {
      return date
    }
  }

  // Try European format (DD.MM.YYYY or DD/MM/YYYY)
  const europeanMatch = cleaned.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})/)
  if (europeanMatch) {
    const [, day, month, year] = europeanMatch
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
    if (!isNaN(date.getTime())) {
      return date
    }
  }

  // Try US format (MM/DD/YYYY)
  const usMatch = cleaned.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (usMatch) {
    const [, month, day, year] = usMatch
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
    if (!isNaN(date.getTime())) {
      return date
    }
  }

  // Fallback to Date constructor
  const date = new Date(cleaned)
  return isNaN(date.getTime()) ? null : date
}
