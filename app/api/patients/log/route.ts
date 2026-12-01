import { NextResponse } from 'next/server'
import { getAuthContext } from '@/lib/session'
import { db } from '@/lib/db'
import { auditLog } from '@/lib/db/schema'
import { ApiError, apiError, readBody } from '@/lib/api-error'
import { matchingContext } from '@/lib/matching-context'

export async function POST(request: Request) {
  try {
    const auth = await getAuthContext()
    if (!auth) throw new ApiError('Please sign in.', 401)
    if (auth.profile?.role !== 'doctor') throw new ApiError('Reviewer access required.', 403)
    const body = await readBody(request)
    if (typeof body.patientId !== 'string' || body.patientId === auth.user.id) throw new ApiError('Select a patient.')
    await matchingContext(auth, body.patientId)
    await db.insert(auditLog).values({ id: crypto.randomUUID(), doctorId: auth.user.id, patientId: body.patientId })
    return NextResponse.json({ success: true })
  } catch (error) { return apiError(error) }
}
