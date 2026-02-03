'use client'

import { trpc } from '@/lib/trpc/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'

interface GroupByCompanyViewProps {
  importId: string
}

export function GroupByCompanyView({ importId }: GroupByCompanyViewProps) {
  const { data, isLoading } = trpc.data.groupByCompany.useQuery({ importId })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-600">No data grouped by company</p>
        </CardContent>
      </Card>
    )
  }

  const totalRows = data.reduce((sum, item) => sum + item.count, 0)
  const totalAmount = data.reduce((sum, item) => sum + (item.totalAmount || 0), 0)

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
          <CardDescription>Aggregated data by company</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-2xl font-bold">{data.length}</div>
              <div className="text-sm text-gray-600">Companies</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{totalRows}</div>
              <div className="text-sm text-gray-600">Total Rows</div>
            </div>
            <div>
              <div className="text-2xl font-bold">
                {totalAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="text-sm text-gray-600">Total Amount</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Companies</CardTitle>
          <CardDescription>Data grouped by company name</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company Name</TableHead>
                <TableHead className="text-right">Row Count</TableHead>
                <TableHead className="text-right">Total Amount</TableHead>
                <TableHead className="text-right">Average Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((item, index) => (
                <TableRow key={item.companyName || `unknown-${index}`}>
                  <TableCell className="font-medium">
                    {item.companyName || <span className="text-gray-400">Unknown</span>}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="secondary">{item.count}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {item.totalAmount
                      ? item.totalAmount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                      : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    {item.avgAmount
                      ? item.avgAmount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                      : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
