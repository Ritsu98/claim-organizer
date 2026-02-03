'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Filter, X } from 'lucide-react'

interface DataFiltersProps {
  onFilterChange: (filters: FilterState) => void
  currencies?: string[]
}

export interface FilterState {
  companyName?: string
  nip?: string
  currency?: string
  minAmount?: number
  maxAmount?: number
}

export function DataFilters({ onFilterChange, currencies = [] }: DataFiltersProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [filters, setFilters] = useState<FilterState>({})

  const hasActiveFilters = Object.values(filters).some((v) => v !== undefined && v !== '')

  const handleFilterChange = (key: keyof FilterState, value: string | number | undefined) => {
    const newFilters = { ...filters, [key]: value }
    if (value === '' || value === undefined) {
      delete newFilters[key]
    }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleClear = () => {
    const emptyFilters: FilterState = {}
    setFilters(emptyFilters)
    onFilterChange(emptyFilters)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className={hasActiveFilters ? 'border-primary' : ''}>
          <Filter className="mr-2 h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <span className="ml-2 rounded-full bg-primary text-primary-foreground px-2 py-0.5 text-xs">
              {Object.keys(filters).length}
            </span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Filter Data</DialogTitle>
          <DialogDescription>
            Filter imported data by company, NIP, currency, or amount range
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              placeholder="Search by company name..."
              value={filters.companyName || ''}
              onChange={(e) => handleFilterChange('companyName', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nip">NIP (Tax ID)</Label>
            <Input
              id="nip"
              placeholder="Search by NIP..."
              value={filters.nip || ''}
              onChange={(e) => handleFilterChange('nip', e.target.value)}
            />
          </div>

          {currencies.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={filters.currency || ''}
                onValueChange={(value) => handleFilterChange('currency', value || undefined)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All currencies" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All currencies</SelectItem>
                  {currencies.map((currency) => (
                    <SelectItem key={currency} value={currency}>
                      {currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="minAmount">Min Amount</Label>
              <Input
                id="minAmount"
                type="number"
                placeholder="0"
                value={filters.minAmount || ''}
                onChange={(e) =>
                  handleFilterChange('minAmount', e.target.value ? parseFloat(e.target.value) : undefined)
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxAmount">Max Amount</Label>
              <Input
                id="maxAmount"
                type="number"
                placeholder="No limit"
                value={filters.maxAmount || ''}
                onChange={(e) =>
                  handleFilterChange('maxAmount', e.target.value ? parseFloat(e.target.value) : undefined)
                }
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          {hasActiveFilters && (
            <Button variant="outline" onClick={handleClear}>
              <X className="mr-2 h-4 w-4" />
              Clear All
            </Button>
          )}
          <Button onClick={() => setIsOpen(false)}>Apply Filters</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
