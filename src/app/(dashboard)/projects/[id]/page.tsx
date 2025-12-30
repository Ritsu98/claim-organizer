'use client'

import { trpc } from '@/lib/trpc/react'
import { useParams } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function ProjectDetailPage() {
  const params = useParams()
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
          {project.imports.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-600">No imports yet</p>
                <Button className="mt-4">Import Excel File</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {project.imports.map((importItem) => (
                <Card key={importItem.id}>
                  <CardHeader>
                    <CardTitle>{importItem.originalName}</CardTitle>
                    <CardDescription>
                      Uploaded {new Date(importItem.uploadedAt).toLocaleString()}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="groups" className="space-y-4">
          {project.groups.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-600">No groups yet</p>
                <Button className="mt-4">Create Group</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {project.groups.map((group) => (
                <Card key={group.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: group.color }}
                      />
                      {group.name}
                    </CardTitle>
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

