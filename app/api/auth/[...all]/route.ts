import { auth } from "@/lib/auth"
import { clientKey, rateLimit } from "@/lib/rate-limit"
import { NextResponse } from "next/server"
import { ApiError, apiError, readBody } from '@/lib/api-error'
import { db } from '@/lib/db'
import { appProfile } from '@/lib/db/schema'

function checkRateLimit(request: Request) {
  // Only rate limit sign-in and sign-up attempts
  const url = new URL(request.url)
  if (url.pathname.includes('/sign-in') || url.pathname.includes('/sign-up')) {
    if (!rateLimit(`auth:${clientKey(request)}`, 12, 60_000)) {
      return NextResponse.json(
        { error: 'Too many attempts. Wait a minute and try again.' },
        { status: 429 }
      )
    }
  }
  return null
}

export async function GET(request: Request) {
  return auth.handler(request)
}

export async function POST(request: Request) {
  const rateLimitResponse = checkRateLimit(request)
  if (rateLimitResponse) return rateLimitResponse

  try {
    const pathname = new URL(request.url).pathname
    if (pathname.endsWith('/sign-up/email')) {
      const body = await readBody(request.clone())
      const role = body.role === 'doctor' ? 'doctor' : 'patient'
      if (role === 'patient' && body.consent !== true) throw new ApiError('Please confirm profile-sharing consent.')
      if (role === 'doctor' && (!process.env.REVIEWER_ACCESS_CODE || body.reviewerCode !== process.env.REVIEWER_ACCESS_CODE)) {
        throw new ApiError('A valid reviewer access code is required.', 403)
      }
      const response = await auth.handler(request)
      if (response.ok) {
        const data = await response.clone().json() as { user?: { id: string } }
        if (data.user) await db.insert(appProfile).values({
          userId: data.user.id, role, consentedAt: role === 'patient' ? new Date() : null,
        }).onConflictDoNothing()
      }
      return response
    }
    return await auth.handler(request)
  } catch (error) { return apiError(error) }
}
