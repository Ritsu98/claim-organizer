'use client'

import { useState } from 'react'
import { trpc } from '@/lib/trpc/react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { useDataStore } from '@/stores/dataStore'
import { FolderPlus, Loader2 } from 'lucide-react'

interface AssignToGroupDialogProps {
  projectId: string
  onSuccess?: () => void
}

export function AssignToGroupDialog({ projectId, onSuccess }: AssignToGroupDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedGroupId, setSelectedGroupId] = useState<string>('')
  const { toast } = useToast()
  const { selectedRows, clearSelection } = useDataStore()

  const { data: groups } = trpc.group.list.useQuery({ projectId })
  const utils = trpc.useUtils()

  const assignMutation = trpc.data.assignToGroup.useMutation({
    onSuccess: () => {
      toast({
        title: 'Success',
        description: `Assigned ${selectedRows.size} row${selectedRows.size !== 1 ? 's' : ''} to group`,
      })
      setIsOpen(false)
      setSelectedGroupId('')
      clearSelection()
      utils.data.list.invalidate()
      onSuccess?.()
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    },
  })

  const handleAssign = () => {
    if (!selectedGroupId) {
      toast({
        title: 'Error',
        description: 'Please select a group',
        variant: 'destructive',
      })
      return
    }

    if (selectedRows.size === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one row',
        variant: 'destructive',
      })
      return
    }

    assignMutation.mutate({
      rowIds: Array.from(selectedRows),
      groupId: selectedGroupId,
    })
  }

  const selectedCount = selectedRows.size

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button disabled={selectedCount === 0}>
          <FolderPlus className="mr-2 h-4 w-4" />
          Assign to Group
          {selectedCount > 0 && ` (${selectedCount})`}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Rows to Group</DialogTitle>
          <DialogDescription>
            Assign {selectedCount} selected row{selectedCount !== 1 ? 's' : ''} to a group
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {!groups || groups.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No groups available. Create a group first.</p>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Group</label>
              <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a group..." />
                </SelectTrigger>
                <SelectContent>
                  {groups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: group.color }}
                        />
                        {group.name}
                        {group._count?.dataRows ? (
                          <span className="text-xs text-gray-500 ml-2">
                            ({group._count.dataRows} rows)
                          </span>
                        ) : null}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!selectedGroupId || assignMutation.isLoading || groups?.length === 0}
          >
            {assignMutation.isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Assigning...
              </>
            ) : (
              'Assign'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
