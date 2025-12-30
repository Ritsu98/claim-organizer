import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc'

export const dataRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z.object({
        importId: z.string(),
        groupId: z.string().optional(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const importRecord = await ctx.db.import.findFirst({
        where: { id: input.importId },
        include: { project: true },
      })

      if (!importRecord || importRecord.project.userId !== ctx.session.user.id) {
        throw new Error('Import not found')
      }

      const where = {
        importId: input.importId,
        ...(input.groupId ? { groupId: input.groupId } : {}),
      }

      const [dataRows, total] = await Promise.all([
        ctx.db.dataRow.findMany({
          where,
          orderBy: { rowIndex: 'asc' },
          take: input.limit,
          skip: input.offset,
        }),
        ctx.db.dataRow.count({ where }),
      ])

      return {
        dataRows,
        total,
        hasMore: input.offset + input.limit < total,
      }
    }),

  assignToGroup: protectedProcedure
    .input(
      z.object({
        rowIds: z.array(z.string()),
        groupId: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Verify group ownership
      const group = await ctx.db.group.findFirst({
        where: { id: input.groupId },
        include: { project: true },
      })

      if (!group || group.project.userId !== ctx.session.user.id) {
        throw new Error('Group not found')
      }

      return ctx.db.dataRow.updateMany({
        where: {
          id: { in: input.rowIds },
        },
        data: {
          groupId: input.groupId,
        },
      })
    }),

  removeFromGroup: protectedProcedure
    .input(z.object({ rowIds: z.array(z.string()) }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership through import
      const rows = await ctx.db.dataRow.findMany({
        where: { id: { in: input.rowIds } },
        include: {
          import: {
            include: { project: true },
          },
        },
      })

      if (rows.some((row) => row.import.project.userId !== ctx.session.user.id)) {
        throw new Error('Unauthorized')
      }

      return ctx.db.dataRow.updateMany({
        where: {
          id: { in: input.rowIds },
        },
        data: {
          groupId: null,
        },
      })
    }),

  update: protectedProcedure
    .input(
      z.object({
        rowId: z.string(),
        data: z.record(z.unknown()),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const row = await ctx.db.dataRow.findFirst({
        where: { id: input.rowId },
        include: {
          import: {
            include: { project: true },
          },
        },
      })

      if (!row || row.import.project.userId !== ctx.session.user.id) {
        throw new Error('Data row not found')
      }

      return ctx.db.dataRow.update({
        where: { id: input.rowId },
        data: {
          processedData: input.data,
        },
      })
    }),
})

