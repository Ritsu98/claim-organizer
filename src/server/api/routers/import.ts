import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc'
import { parseExcelBuffer } from '@/lib/excel-parser'
import { extractFields } from '@/lib/field-extractor'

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

  upload: protectedProcedure
    .input(
      z.object({
        projectId: z.string(),
        filename: z.string(),
        originalName: z.string(),
        fileSize: z.number(),
        fileData: z.string(), // Base64 encoded file
      }),
    )
    .mutation(async ({ ctx, input }) => {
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

      // Decode base64 file
      const buffer = Buffer.from(input.fileData, 'base64')

      // Parse Excel file
      const parseResult = parseExcelBuffer(buffer)

      if (parseResult.sheets.length === 0) {
        throw new Error('Excel file has no sheets')
      }

      // Use first sheet (can be extended to handle multiple sheets)
      const sheet = parseResult.sheets[0]

      // Create import record
      const importRecord = await ctx.db.import.create({
        data: {
          projectId: input.projectId,
          filename: input.filename,
          originalName: input.originalName,
          fileSize: input.fileSize,
          metadata: {
            sheetNames: parseResult.metadata.sheetNames,
            totalRows: parseResult.metadata.totalRows,
            fileSize: parseResult.metadata.fileSize,
          },
        },
      })

      // Create data rows with extracted fields
      const dataRows = sheet.data.map((row, index) => {
        const extracted = extractFields(row)
        return {
          importId: importRecord.id,
          rowIndex: index,
          originalData: row,
          ...extracted,
        }
      })

      // Batch insert data rows (Prisma supports up to 1000 per batch)
      const batchSize = 1000
      for (let i = 0; i < dataRows.length; i += batchSize) {
        const batch = dataRows.slice(i, i + batchSize)
        await ctx.db.dataRow.createMany({
          data: batch,
        })
      }

      return {
        id: importRecord.id,
        rowCount: dataRows.length,
        message: `Successfully imported ${dataRows.length} rows`,
      }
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

