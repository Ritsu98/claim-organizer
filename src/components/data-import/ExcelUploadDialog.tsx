'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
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
import { useToast } from '@/hooks/use-toast'
import { Upload, FileSpreadsheet, X, Loader2 } from 'lucide-react'

interface ExcelUploadDialogProps {
  projectId: string
  onSuccess?: () => void
}

export function ExcelUploadDialog({ projectId, onSuccess }: ExcelUploadDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const { toast } = useToast()

  const utils = trpc.useUtils()
  const uploadMutation = trpc.import.upload.useMutation({
    onSuccess: (data) => {
      toast({
        title: 'Success',
        description: `Successfully imported ${data.rowCount} rows`,
      })
      setIsOpen(false)
      setFile(null)
      utils.project.get.invalidate()
      utils.import.list.invalidate()
      onSuccess?.()
    },
    onError: (error) => {
      toast({
        title: 'Upload failed',
        description: error.message,
        variant: 'destructive',
      })
      setUploading(false)
    },
  })

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0]
      // Validate file type
      const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
        'text/csv',
      ]
      if (!validTypes.includes(selectedFile.type) && !selectedFile.name.match(/\.(xlsx|xls|csv)$/i)) {
        toast({
          title: 'Invalid file type',
          description: 'Please upload an Excel file (.xlsx, .xls) or CSV file',
          variant: 'destructive',
        })
        return
      }
      setFile(selectedFile)
    }
  }, [toast])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
    disabled: uploading,
  })

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    try {
      // Convert file to base64
      const reader = new FileReader()
      reader.onload = async (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer
        // Convert ArrayBuffer to base64
        const bytes = new Uint8Array(arrayBuffer)
        const binary = bytes.reduce((acc, byte) => acc + String.fromCharCode(byte), '')
        const base64 = btoa(binary)

        await uploadMutation.mutateAsync({
          projectId,
          filename: `${Date.now()}-${file.name}`,
          originalName: file.name,
          fileSize: file.size,
          fileData: base64,
        })
        setUploading(false)
      }
      reader.onerror = () => {
        toast({
          title: 'Error',
          description: 'Failed to read file',
          variant: 'destructive',
        })
        setUploading(false)
      }
      reader.readAsArrayBuffer(file)
    } catch (error) {
      setUploading(false)
    }
  }

  const handleRemoveFile = () => {
    setFile(null)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Upload className="mr-2 h-4 w-4" />
          Import Excel File
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Import Excel File</DialogTitle>
          <DialogDescription>
            Upload an Excel file (.xlsx, .xls) or CSV file to import data into this project
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {!file ? (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-300 hover:border-primary/50'
              } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <input {...getInputProps()} />
              <FileSpreadsheet className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              {isDragActive ? (
                <p className="text-sm text-gray-600">Drop the file here...</p>
              ) : (
                <>
                  <p className="text-sm text-gray-600 mb-2">
                    Drag and drop an Excel file here, or click to select
                  </p>
                  <p className="text-xs text-gray-500">
                    Supports .xlsx, .xls, and .csv files
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                {!uploading && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleRemoveFile}
                    className="h-8 w-8"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          )}

          {uploading && (
            <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Uploading and processing file...</span>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setIsOpen(false)
              setFile(null)
            }}
            disabled={uploading}
          >
            Cancel
          </Button>
          <Button onClick={handleUpload} disabled={!file || uploading}>
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
