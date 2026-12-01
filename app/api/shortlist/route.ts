import { NextResponse } from 'next/server'
import { and, desc, eq, isNotNull } from 'drizzle-orm'
import { getAuthContext } from '@/lib/session'
import { db } from '@/lib/db'
import { appProfile, shortlist, user } from '@/lib/db/schema'
import { ApiError, apiError, readBody } from '@/lib/api-error'
import { matchingContext } from '@/lib/matching-context'
import { getRegistryStudy } from '@/lib/registry'

async function reviewer() {
  const auth = await getAuthContext()
  if (!auth) throw new ApiError('Please sign in.', 401)
  if (auth.profile?.role !== 'doctor') throw new ApiError('Reviewer access required.', 403)
  return auth
}

export async function GET() {
  try {
    const auth = await reviewer()
    const entries = await db.select({
      id: shortlist.id, patientId: shortlist.patientId, trialNctId: shortlist.trialNctId,
      notes: shortlist.notes, createdAt: shortlist.createdAt, patientName: user.name, patientEmail: user.email,
    }).from(shortlist).innerJoin(user, eq(shortlist.patientId, user.id))
      .innerJoin(appProfile, eq(shortlist.patientId, appProfile.userId))
      .where(and(eq(shortlist.doctorId, auth.user.id), isNotNull(appProfile.consentedAt)))
      .orderBy(desc(shortlist.createdAt))
    return NextResponse.json({ entries })
  } catch (error) { return apiError(error) }
}

export async function POST(request: Request) {
  try {
    const auth = await reviewer()
    const body = await readBody(request)
    const patientId = String(body.patientId || '').trim()
    const trialNctId = String(body.trialNctId || '').trim().toUpperCase()
    const notes = String(body.notes || '').trim().slice(0, 500)
    if (!patientId || patientId === auth.user.id || !/^NCT\d{8}$/.test(trialNctId)) throw new ApiError('Select a patient and valid NCT identifier.')
    await matchingContext(auth, patientId)
    const existing = await db.query.shortlist.findFirst({ where: and(
      eq(shortlist.doctorId, auth.user.id), eq(shortlist.patientId, patientId), eq(shortlist.trialNctId, trialNctId),
    ) })
    if (existing) {
      const [entry] = await db.update(shortlist).set({ notes }).where(eq(shortlist.id, existing.id)).returning()
      return NextResponse.json({ entry })
    }
    await getRegistryStudy(trialNctId)
    const [entry] = await db.insert(shortlist).values({
      id: crypto.randomUUID(), doctorId: auth.user.id, patientId, trialNctId, notes,
    }).returning()
    return NextResponse.json({ entry }, { status: 201 })
  } catch (error) { return apiError(error) }
}

export async function DELETE(request: Request) {
  try {
    const auth = await reviewer()
    const body = await readBody(request)
    const deleted = await db.delete(shortlist).where(and(eq(shortlist.id, String(body.id || '')), eq(shortlist.doctorId, auth.user.id))).returning({ id: shortlist.id })
    if (!deleted.length) throw new ApiError('Shortlist entry not found.', 404)
    return NextResponse.json({ success: true })
  } catch (error) { return apiError(error) }
}
