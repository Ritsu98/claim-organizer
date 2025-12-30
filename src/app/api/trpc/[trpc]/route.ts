import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { appRouter } from '@/server/api/root'
import { createTRPCContext } from '@/server/api/trpc'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/server/auth'
import { type Session } from 'next-auth'

const handler = async (req: Request) => {
  // Get session from cookies in the request
  const session = await getServerSession(authOptions) as Session | null
  
  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req,
    router: appRouter,
    createContext: async () => {
      return createTRPCContext({ 
        req, 
        resHeaders: new Headers(),
        session,
      })
    },
    onError:
      process.env.NODE_ENV === 'development'
        ? ({ path, error }) => {
            console.error(
              `❌ tRPC failed on ${path ?? '<no-path>'}: ${error.message}`,
            )
          }
        : undefined,
  })
}

export { handler as GET, handler as POST }
