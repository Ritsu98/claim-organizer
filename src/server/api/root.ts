import { createTRPCRouter } from '@/server/api/trpc'
import { projectRouter } from '@/server/api/routers/project'
import { importRouter } from '@/server/api/routers/import'
import { groupRouter } from '@/server/api/routers/group'
import { dataRouter } from '@/server/api/routers/data'

export const appRouter = createTRPCRouter({
  project: projectRouter,
  import: importRouter,
  group: groupRouter,
  data: dataRouter,
})

export type AppRouter = typeof appRouter

