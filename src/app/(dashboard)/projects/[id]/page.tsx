'use client'

import { trpc } from '@/lib/trpc/react'
import { useParams, useRouter } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ExcelUploadDialog } from '@/components/data-import/ExcelUploadDialog'
import { FileText, Calendar, Database } from 'lucide-react'

export default function ProjectDetailPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const { data: project, isLoading } = trpc.project.get.useQuery({
    id: projectId,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div>Loading project...</div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center py-12">
        <div>Project not found</div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{project.name}</h1>
        <p className="mt-2 text-gray-600">
          Manage imports, groups, and data for this project
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="imports">Imports</TabsTrigger>
          <TabsTrigger value="groups">Groups</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Imports</CardTitle>
                <CardDescription>Excel files imported</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{project.imports.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Groups</CardTitle>
                <CardDescription>Custom data groups</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{project.groups.length}</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="imports" className="space-y-4">
          <div className="flex justify-end">
            <ExcelUploadDialog
              projectId={projectId}
              onSuccess={() => {
                // Refresh project data
              }}
            />
          </div>

          {project.imports.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600 mb-4">No imports yet</p>
                <ExcelUploadDialog projectId={projectId} />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {project.imports.map((importItem) => {
                const rowCount = (importItem as any)._count?.dataRows || 0
                return (
                  <Card
                    key={importItem.id}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => router.push(`/projects/${projectId}/imports/${importItem.id}`)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            {importItem.originalName}
                          </CardTitle>
                          <CardDescription className="mt-2 flex items-center gap-4">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {new Date(importItem.uploadedAt).toLocaleString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Database className="h-4 w-4" />
                              {rowCount} row{rowCount !== 1 ? 's' : ''}
                            </span>
                            <span>
                              {(importItem.fileSize / 1024 / 1024).toFixed(2)} MB
                            </span>
                          </CardDescription>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/projects/${projectId}/imports/${importItem.id}`)
                          }}
                        >
                          View Data
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="groups" className="space-y-4">
          <div className="flex justify-end">
            <GroupDialog projectId={projectId} />
          </div>

          {project.groups.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-600 mb-4">No groups yet</p>
                <GroupDialog projectId={projectId} />
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {project.groups.map((group) => (
                <Card key={group.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <div
                          className="h-4 w-4 rounded-full"
                          style={{ backgroundColor: group.color }}
                        />
                        {group.name}
                      </CardTitle>
                      <GroupDialog projectId={projectId} group={group} />
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

