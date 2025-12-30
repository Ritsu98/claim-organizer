import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc'

export const groupRouter = createTRPCRouter({
  list: protectedProcedure
    .input(z.object({ projectId: z.string() }))
    .query(async ({ ctx, input }) => {
      const project = await ctx.db.project.findFirst({
        where: {
          id: input.projectId,
          userId: ctx.session.user.id,
        },
      })

      if (!project) {
        throw new Error('Project not found')
      }

      return ctx.db.group.findMany({
        where: { projectId: input.projectId },
        orderBy: { order: 'asc' },
        include: {
          _count: {
            select: { dataRows: true },
          },
        },
      })
    }),

  create: protectedProcedure
    .input(
      z.object({
        projectId: z.string(),
        name: z.string().min(1).max(255),
        color: z.string().default('#3b82f6'),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.db.project.findFirst({
        where: {
          id: input.projectId,
          userId: ctx.session.user.id,
        },
      })

      if (!project) {
        throw new Error('Project not found')
      }

      // Get max order value
      const maxOrder = await ctx.db.group.aggregate({
        where: { projectId: input.projectId },
        _max: { order: true },
      })

      return ctx.db.group.create({
        data: {
          projectId: input.projectId,
          name: input.name,
          color: input.color,
          order: (maxOrder._max.order ?? -1) + 1,
        },
      })
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(1).max(255).optional(),
        color: z.string().optional(),
        order: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input

      const group = await ctx.db.group.findFirst({
        where: { id },
        include: { project: true },
      })

      if (!group || group.project.userId !== ctx.session.user.id) {
        throw new Error('Group not found')
      }

      return ctx.db.group.update({
        where: { id },
        data,
      })
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const group = await ctx.db.group.findFirst({
        where: { id: input.id },
        include: { project: true },
      })

      if (!group || group.project.userId !== ctx.session.user.id) {
        throw new Error('Group not found')
      }

      return ctx.db.group.delete({
        where: { id: input.id },
      })
    }),
})

