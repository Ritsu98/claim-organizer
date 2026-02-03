'use client'

import { useState, useMemo, useEffect } from 'react'
import { trpc } from '@/lib/trpc/react'
import { useParams, useRouter } from 'next/navigation'
import { DataTable } from '@/components/data-import/DataTable'
import { DataFilters, type FilterState } from '@/components/data-import/DataFilters'
import { GroupByCompanyView } from '@/components/data-grouping/GroupByCompanyView'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Loader2 } from 'lucide-react'

export default function ImportDataPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string
  const importId = params.importId as string

  const [offset, setOffset] = useState(0)
  const [filters, setFilters] = useState<FilterState>({})
  const [sortBy, setSortBy] = useState<'rowIndex' | 'companyName' | 'amount' | 'dueDate'>('rowIndex')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const pageSize = 50

  const { data: project } = trpc.project.get.useQuery({
    id: projectId,
  })

  const { data, isLoading, error } = trpc.data.list.useQuery({
    importId,
    limit: pageSize,
    offset,
    companyName: filters.companyName,
    nip: filters.nip,
    currency: filters.currency,
    minAmount: filters.minAmount,
    maxAmount: filters.maxAmount,
    sortBy,
    sortOrder,
  })

  // Reset offset when filters or sorting change
  useEffect(() => {
    setOffset(0)
  }, [filters, sortBy, sortOrder])

  // Get unique currencies from data for filter dropdown
  const currencies = useMemo(() => {
    const currencySet = new Set<string>()
    data?.dataRows.forEach((row) => {
      if (row.currency) {
        currencySet.add(row.currency)
      }
    })
    return Array.from(currencySet).sort()
  }, [data?.dataRows])

  const currentImport = project?.imports.find((imp) => imp.id === importId)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (error || !currentImport) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-gray-600 mb-4">Import not found</p>
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{currentImport.originalName}</h1>
          <p className="text-gray-600 mt-1">
            Imported {new Date(currentImport.uploadedAt).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Rows</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.total || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">File Size</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(currentImport.fileSize / 1024 / 1024).toFixed(2)} MB
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Uploaded</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-600">
              {new Date(currentImport.uploadedAt).toLocaleDateString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Views */}
      {data && data.dataRows.length > 0 ? (
        <Tabs defaultValue="table" className="space-y-4">
          <TabsList>
            <TabsTrigger value="table">Data Table</TabsTrigger>
            <TabsTrigger value="grouped">Grouped by Company</TabsTrigger>
          </TabsList>

          <TabsContent value="table" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Imported Data</CardTitle>
                    <CardDescription>
                      View and manage the imported Excel data. Select rows to assign them to groups.
                    </CardDescription>
                  </div>
                  <DataFilters onFilterChange={setFilters} currencies={currencies} />
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  dataRows={data.dataRows}
                  total={data.total}
                  hasMore={data.hasMore}
                  onPageChange={(newOffset) => {
                    setOffset(newOffset)
                  }}
                  currentOffset={offset}
                  pageSize={pageSize}
                  importId={importId}
                  projectId={projectId}
                  onSortChange={(field, order) => {
                    setSortBy(field)
                    setSortOrder(order)
                    setOffset(0) // Reset to first page when sorting changes
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="grouped" className="space-y-4">
            <GroupByCompanyView importId={importId} />
          </TabsContent>
        </Tabs>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600">No data rows found in this import</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
