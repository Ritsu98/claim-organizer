'use client'

import { useState, useMemo } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useDataStore } from '@/stores/dataStore'
import { ChevronLeft, ChevronRight, Search, ArrowUpDown } from 'lucide-react'
import { AssignToGroupDialog } from '@/components/data-grouping/AssignToGroupDialog'
import { Button } from '@/components/ui/button'

interface DataRow {
  id: string
  rowIndex: number
  originalData: Record<string, unknown>
  processedData?: Record<string, unknown>
  companyName?: string | null
  nip?: string | null
  amount?: number | null
  currency?: string | null
  dueDate?: Date | null
  issueDate?: Date | null
  groupId?: string | null
}

type SortField = 'rowIndex' | 'companyName' | 'amount' | 'dueDate'
type SortOrder = 'asc' | 'desc'

interface DataTableProps {
  dataRows: DataRow[]
  total: number
  hasMore: boolean
  onPageChange: (offset: number) => void
  currentOffset: number
  pageSize: number
  importId: string
  projectId: string
  onSortChange?: (sortBy: SortField, sortOrder: SortOrder) => void
}

export function DataTable({
  dataRows,
  total,
  hasMore,
  onPageChange,
  currentOffset,
  pageSize,
  importId,
  projectId,
  onSortChange,
}: DataTableProps) {
  const { selectedRows, toggleRowSelection, clearSelection } = useDataStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortField>('rowIndex')
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')

  // Get all unique column names from the data
  const columns = useMemo(() => {
    const columnSet = new Set<string>()
    dataRows.forEach((row) => {
      Object.keys(row.originalData).forEach((key) => {
        columnSet.add(key)
      })
    })
    return Array.from(columnSet).sort()
  }, [dataRows])

  // Filter rows based on search
  const filteredRows = useMemo(() => {
    if (!searchQuery.trim()) return dataRows

    const query = searchQuery.toLowerCase()
    return dataRows.filter((row) => {
      // Search in extracted fields
      if (
        row.companyName?.toLowerCase().includes(query) ||
        row.nip?.toLowerCase().includes(query)
      ) {
        return true
      }

      // Search in original data
      return Object.values(row.originalData).some((value) =>
        String(value).toLowerCase().includes(query),
      )
    })
  }, [dataRows, searchQuery])

  const allSelected = filteredRows.length > 0 && filteredRows.every((row) => selectedRows.has(row.id))
  const someSelected = filteredRows.some((row) => selectedRows.has(row.id))

  const handleSelectAll = () => {
    if (allSelected) {
      filteredRows.forEach((row) => {
        if (selectedRows.has(row.id)) {
          toggleRowSelection(row.id)
        }
      })
    } else {
      filteredRows.forEach((row) => {
        if (!selectedRows.has(row.id)) {
          toggleRowSelection(row.id)
        }
      })
    }
  }

  const handleSort = (field: SortField) => {
    const newOrder = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc'
    setSortBy(field)
    setSortOrder(newOrder)
    onSortChange?.(field, newOrder)
  }

  const SortButton = ({ field, label }: { field: SortField; label: string }) => {
    const isActive = sortBy === field
    return (
      <Button
        variant="ghost"
        size="sm"
        className="h-8 gap-1"
        onClick={() => handleSort(field)}
      >
        {label}
        <ArrowUpDown className={`h-3 w-3 ${isActive ? 'text-primary' : ''}`} />
      </Button>
    )
  }

  const currentPage = Math.floor(currentOffset / pageSize) + 1
  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="space-y-4">
      {/* Search and Controls */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by company, NIP, or any field..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          {someSelected && (
            <>
              <AssignToGroupDialog projectId={projectId} />
              <Button
                variant="outline"
                size="sm"
                onClick={clearSelection}
              >
                Clear Selection
              </Button>
            </>
          )}
        </div>
        <div className="text-sm text-gray-600">
          Showing {currentOffset + 1}-{Math.min(currentOffset + pageSize, total)} of {total} rows
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={handleSelectAll}
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead className="w-16">
                  <SortButton field="rowIndex" label="#" />
                </TableHead>
                {columns.map((column) => {
                  // Check if this column matches extracted fields for sorting
                  const isSortable =
                    column === 'Nazwa kontahenta (pełna)' ||
                    column === 'SUMA (do spisu)' ||
                    column === 'data wymagalności'
                  const sortField: SortField | null =
                    column === 'Nazwa kontahenta (pełna)'
                      ? 'companyName'
                      : column === 'SUMA (do spisu)'
                        ? 'amount'
                        : column === 'data wymagalności'
                          ? 'dueDate'
                          : null

                  return (
                    <TableHead key={column} className="min-w-[150px]">
                      {isSortable && sortField ? (
                        <SortButton field={sortField} label={column} />
                      ) : (
                        column
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length + 2} className="text-center py-8 text-gray-500">
                    No data found
                  </TableCell>
                </TableRow>
              ) : (
                filteredRows.map((row) => {
                  const isSelected = selectedRows.has(row.id)
                  return (
                    <TableRow
                      key={row.id}
                      className={isSelected ? 'bg-primary/5' : ''}
                    >
                      <TableCell>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleRowSelection(row.id)}
                          aria-label={`Select row ${row.rowIndex}`}
                        />
                      </TableCell>
                      <TableCell className="font-mono text-xs text-gray-500">
                        {row.rowIndex + 1}
                      </TableCell>
                      {columns.map((column) => {
                        const value = row.originalData[column]
                        return (
                          <TableCell key={column} className="max-w-[200px] truncate">
                            {value != null ? String(value) : '-'}
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {someSelected && (
            <span>
              {Array.from(selectedRows).length} row{Array.from(selectedRows).length !== 1 ? 's' : ''} selected
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.max(0, currentOffset - pageSize))}
            disabled={currentOffset === 0}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentOffset + pageSize)}
            disabled={!hasMore}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
