import { initTRPC, TRPCError } from '@trpc/server'
import { type Session } from 'next-auth'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/server/auth'
import { db } from '@/server/db'

interface CreateContextOptions {
  session: Session | null
}

const createInnerTRPCContext = (opts: CreateContextOptions) => {
  return {
    session: opts.session,
    db,
  }
}

export const createTRPCContext = async (opts: { req: Request; resHeaders: Headers; session: Session | null }) => {
  return createInnerTRPCContext({
    session: opts.session,
  })
}

const t = initTRPC.context<typeof createTRPCContext>().create({
  errorFormatter(opts) {
    return {
      ...opts.shape,
      data: {
        ...opts.shape.data,
        zodError:
          opts.error.cause instanceof Error && opts.error.cause.name === 'ZodError'
            ? (opts.error.cause as unknown as { flatten: () => unknown }).flatten()
            : null,
      },
    }
  },
})

export const createTRPCRouter = t.router
export const publicProcedure = t.procedure

const enforceUserIsAuthed = t.middleware(({ ctx, next }) => {
  if (!ctx.session || !ctx.session.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }
  return next({
    ctx: {
      session: { ...ctx.session, user: ctx.session.user },
    },
  })
})

export const protectedProcedure = t.procedure.use(enforceUserIsAuthed)

