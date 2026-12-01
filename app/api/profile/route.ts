import { NextResponse } from 'next/server'
import { eq, or } from 'drizzle-orm'
import { getAuthContext } from '@/lib/session'
import { db } from '@/lib/db'
import { account, appProfile, auditLog, session, shortlist, user } from '@/lib/db/schema'
import { ApiError, apiError, readBody } from '@/lib/api-error'
import { ageFromDob } from '@/lib/trial-match'

export async function GET() {
  try {
    const auth = await getAuthContext()
    if (!auth) throw new ApiError('Please sign in.', 401)
    return NextResponse.json({ user: auth.user, profile: auth.profile })
  } catch (error) { return apiError(error) }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthContext()
    if (!auth) throw new ApiError('Please sign in.', 401)
    const body = await readBody(request)
    const role = auth.profile?.role || (body.role === 'doctor' ? 'doctor' : 'patient')
    if (auth.profile && body.role && body.role !== role) throw new ApiError('Account roles cannot be changed here.', 403)
    if (!auth.profile && role === 'doctor' &&
      (!process.env.REVIEWER_ACCESS_CODE || body.reviewerCode !== process.env.REVIEWER_ACCESS_CODE)) {
      throw new ApiError('A valid reviewer access code is required.', 403)
    }
    if (!auth.profile && role === 'patient' && body.consent !== true) {
      throw new ApiError('Please confirm consent to share your profile before completing registration.')
    }
    const text = (key: string, limit: number, fallback: string | null | undefined) => {
      if (!(key in body)) return fallback || null
      if (typeof body[key] !== 'string') throw new ApiError(`Invalid ${key}.`)
      return (body[key] as string).trim().slice(0, limit) || null
    }
    const dateOfBirth = text('dateOfBirth', 10, auth.profile?.dateOfBirth)
    if (dateOfBirth && (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) ||
      ageFromDob(dateOfBirth) == null || new Date(dateOfBirth).toISOString().slice(0, 10) !== dateOfBirth)) {
      throw new ApiError('Enter a valid date of birth within the last 120 years.')
    }
    const consentedAt = role === 'patient'
      ? body.consent === true ? new Date(auth.profile?.consentedAt || Date.now())
        : body.consent === false ? null : auth.profile?.consentedAt ? new Date(auth.profile.consentedAt) : null
      : null
    const profileData = {
      userId: auth.user.id, role, dateOfBirth, consentedAt,
      city: text('city', 120, auth.profile?.city),
      condition: text('condition', 160, auth.profile?.condition),
      medicalNotes: text('medicalNotes', 2000, auth.profile?.medicalNotes),
    }
    const [profile] = await db.insert(appProfile).values(profileData).onConflictDoUpdate({
      target: appProfile.userId,
      set: { ...profileData, updatedAt: new Date() },
    }).returning()
    return NextResponse.json({ profile })
  } catch (error) { return apiError(error) }
}

export async function DELETE(request: Request) {
  try {
    const auth = await getAuthContext()
    if (!auth) throw new ApiError('Please sign in.', 401)
    const body = await readBody(request)
    if (body.confirm !== 'DELETE') throw new ApiError('Confirm account deletion.')
    await db.transaction(async (tx) => {
      await tx.delete(shortlist).where(or(eq(shortlist.patientId, auth.user.id), eq(shortlist.doctorId, auth.user.id)))
      await tx.delete(auditLog).where(or(eq(auditLog.patientId, auth.user.id), eq(auditLog.doctorId, auth.user.id)))
      await tx.delete(appProfile).where(eq(appProfile.userId, auth.user.id))
      await tx.delete(session).where(eq(session.userId, auth.user.id))
      await tx.delete(account).where(eq(account.userId, auth.user.id))
      await tx.delete(user).where(eq(user.id, auth.user.id))
    })
    return NextResponse.json({ success: true })
  } catch (error) { return apiError(error) }
}
