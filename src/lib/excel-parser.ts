import * as XLSX from 'xlsx'

export interface ExcelSheet {
  name: string
  data: Record<string, unknown>[]
}

export interface ExcelParseResult {
  sheets: ExcelSheet[]
  metadata: {
    sheetNames: string[]
    totalRows: number
    fileSize: number
  }
}

export function parseExcelFile(file: File | Buffer): Promise<ExcelParseResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    const processBuffer = (buffer: ArrayBuffer) => {
      try {
        const workbook = XLSX.read(buffer, { type: 'array' })
        const sheets: ExcelSheet[] = []
        let totalRows = 0

        workbook.SheetNames.forEach((sheetName) => {
          const worksheet = workbook.Sheets[sheetName]
          const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet)
          sheets.push({
            name: sheetName,
            data: jsonData,
          })
          totalRows += jsonData.length
        })

        resolve({
          sheets,
          metadata: {
            sheetNames: workbook.SheetNames,
            totalRows,
            fileSize: buffer.byteLength,
          },
        })
      } catch (error) {
        reject(new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`))
      }
    }

    if (file instanceof File) {
      reader.onload = (e) => {
        if (!e.target?.result) {
          reject(new Error('Failed to read file'))
          return
        }
        processBuffer(e.target.result as ArrayBuffer)
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsArrayBuffer(file)
    } else {
      // Buffer case
      processBuffer(file.buffer)
    }
  })
}

export function parseExcelBuffer(buffer: ArrayBuffer): ExcelParseResult {
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sheets: ExcelSheet[] = []
  let totalRows = 0

  workbook.SheetNames.forEach((sheetName) => {
    const worksheet = workbook.Sheets[sheetName]
    const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet)
    sheets.push({
      name: sheetName,
      data: jsonData,
    })
    totalRows += jsonData.length
  })

  return {
    sheets,
    metadata: {
      sheetNames: workbook.SheetNames,
      totalRows,
      fileSize: buffer.byteLength,
    },
  }
}

