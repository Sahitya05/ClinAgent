import { NextResponse } from 'next/server'
import { and, eq, isNotNull } from 'drizzle-orm'
import { getAuthContext } from '@/lib/session'
import { ageFromDob } from '@/lib/trial-match'
import { db } from '@/lib/db'
import { appProfile, user } from '@/lib/db/schema'
import { ApiError, apiError } from '@/lib/api-error'

export async function GET() {
  try {
    const auth = await getAuthContext()
    if (!auth) throw new ApiError('Please sign in.', 401)
    if (auth.profile?.role !== 'doctor') throw new ApiError('Reviewer access required.', 403)
    const rows = await db.select({
      id: user.id, name: user.name, email: user.email,
      city: appProfile.city, condition: appProfile.condition, dateOfBirth: appProfile.dateOfBirth,
      medicalNotes: appProfile.medicalNotes, consentedAt: appProfile.consentedAt,
    }).from(appProfile).innerJoin(user, eq(appProfile.userId, user.id))
      .where(and(eq(appProfile.role, 'patient'), isNotNull(appProfile.consentedAt))).orderBy(user.name)
    return NextResponse.json({ patients: rows.map((r) => ({ ...r, role: 'patient', age: ageFromDob(r.dateOfBirth) })) })
  } catch (error) { return apiError(error) }
}
