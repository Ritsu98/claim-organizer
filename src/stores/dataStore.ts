import { create } from 'zustand'

interface DataRow {
  id: string
  rowIndex: number
  originalData: Record<string, unknown>
  processedData?: Record<string, unknown>
  // Extracted fields for fast querying
  companyName?: string | null
  nip?: string | null
  amount?: number | null
  currency?: string | null
  dueDate?: Date | null
  issueDate?: Date | null
  groupId?: string | null
}

interface DataStore {
  selectedRows: Set<string>
  editingRow: string | null
  setSelectedRows: (rows: Set<string>) => void
  toggleRowSelection: (rowId: string) => void
  clearSelection: () => void
  setEditingRow: (rowId: string | null) => void
}

export const useDataStore = create<DataStore>((set) => ({
  selectedRows: new Set(),
  editingRow: null,
  setSelectedRows: (rows) => set({ selectedRows: rows }),
  toggleRowSelection: (rowId) =>
    set((state) => {
      const newSet = new Set(state.selectedRows)
      if (newSet.has(rowId)) {
        newSet.delete(rowId)
      } else {
        newSet.add(rowId)
      }
      return { selectedRows: newSet }
    }),
  clearSelection: () => set({ selectedRows: new Set() }),
  setEditingRow: (rowId) => set({ editingRow: rowId }),
}))

