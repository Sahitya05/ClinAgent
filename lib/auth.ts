import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'

const originCandidates = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  process.env.BETTER_AUTH_URL,
  process.env.V0_RUNTIME_URL,
  process.env.V0_DEV_APP_URL,
  process.env.V0_BUILD_URL,
  process.env.V0_SANDBOX_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined,
].filter(Boolean) as string[]

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      const { sendResetPassword } = await import('@/lib/email')
      await sendResetPassword(user.email, url)
    },
  },
  emailVerification: {
    sendOnSignUp: Boolean(process.env.RESEND_API_KEY),
    sendVerificationEmail: async ({ user, url }) => {
      const { sendVerificationEmail } = await import('@/lib/email')
      await sendVerificationEmail(user.email, url)
    },
  },
  baseURL: process.env.BETTER_AUTH_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined),
  trustedOrigins: originCandidates,
})

