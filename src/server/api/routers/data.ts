import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc'

export const dataRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z.object({
        importId: z.string(),
        groupId: z.string().optional(),
        // Filter by extracted fields
        companyName: z.string().optional(),
        nip: z.string().optional(),
        currency: z.string().optional(),
        minAmount: z.number().optional(),
        maxAmount: z.number().optional(),
        // Sorting
        sortBy: z.enum(['rowIndex', 'companyName', 'amount', 'dueDate']).optional(),
        sortOrder: z.enum(['asc', 'desc']).optional(),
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

      const where: any = {
        importId: input.importId,
        ...(input.groupId ? { groupId: input.groupId } : {}),
        ...(input.companyName
          ? { companyName: { contains: input.companyName, mode: 'insensitive' } }
          : {}),
        ...(input.nip ? { nip: { contains: input.nip, mode: 'insensitive' } } : {}),
        ...(input.currency ? { currency: input.currency.toUpperCase() } : {}),
        ...(input.minAmount !== undefined || input.maxAmount !== undefined
          ? {
              amount: {
                ...(input.minAmount !== undefined ? { gte: input.minAmount } : {}),
                ...(input.maxAmount !== undefined ? { lte: input.maxAmount } : {}),
              },
            }
          : {}),
      }

      const orderBy: any = {}
      if (input.sortBy) {
        orderBy[input.sortBy] = input.sortOrder || 'asc'
      } else {
        orderBy.rowIndex = 'asc'
      }

      const [dataRows, total] = await Promise.all([
        ctx.db.dataRow.findMany({
          where,
          orderBy,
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

  filterByCompany: protectedProcedure
    .input(
      z.object({
        importId: z.string(),
        companyName: z.string(),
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

      return ctx.db.dataRow.findMany({
        where: {
          importId: input.importId,
          companyName: { contains: input.companyName, mode: 'insensitive' },
        },
        orderBy: { rowIndex: 'asc' },
      })
    }),

  groupByCompany: protectedProcedure
    .input(
      z.object({
        importId: z.string(),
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

      // Use raw SQL for efficient grouping with aggregations
      const results = await ctx.db.$queryRaw<
        Array<{
          companyName: string | null
          count: bigint
          totalAmount: number | null
          avgAmount: number | null
        }>
      >`
        SELECT 
          "companyName",
          COUNT(*)::bigint as count,
          SUM("amount")::numeric as "totalAmount",
          AVG("amount")::numeric as "avgAmount"
        FROM "DataRow"
        WHERE "importId" = ${input.importId}
          AND "companyName" IS NOT NULL
        GROUP BY "companyName"
        ORDER BY "companyName" ASC
      `

      return results.map((row) => ({
        companyName: row.companyName,
        count: Number(row.count),
        totalAmount: row.totalAmount ? Number(row.totalAmount) : null,
        avgAmount: row.avgAmount ? Number(row.avgAmount) : null,
      }))
    }),

  search: protectedProcedure
    .input(
      z.object({
        importId: z.string(),
        query: z.string().min(1),
        limit: z.number().min(1).max(100).default(50),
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

      const searchTerm = `%${input.query}%`

      return ctx.db.dataRow.findMany({
        where: {
          importId: input.importId,
          OR: [
            { companyName: { contains: input.query, mode: 'insensitive' } },
            { nip: { contains: input.query, mode: 'insensitive' } },
          ],
        },
        take: input.limit,
        orderBy: { rowIndex: 'asc' },
      })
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

