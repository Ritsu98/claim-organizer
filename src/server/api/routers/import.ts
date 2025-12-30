import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc'

export const importRouter = createTRPCRouter({
  list: protectedProcedure
    .input(z.object({ projectId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Verify project ownership
      const project = await ctx.db.project.findFirst({
        where: {
          id: input.projectId,
          userId: ctx.session.user.id,
        },
      })

      if (!project) {
        throw new Error('Project not found')
      }

      return ctx.db.import.findMany({
        where: { projectId: input.projectId },
        orderBy: { uploadedAt: 'desc' },
        include: {
          _count: {
            select: { dataRows: true },
          },
        },
      })
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const importRecord = await ctx.db.import.findFirst({
        where: { id: input.id },
        include: { project: true },
      })

      if (!importRecord || importRecord.project.userId !== ctx.session.user.id) {
        throw new Error('Import not found')
      }

      return ctx.db.import.delete({
        where: { id: input.id },
      })
    }),
})

