import { and, eq, isNotNull } from 'drizzle-orm'
import { db } from '@/lib/db'
import { appProfile, user } from '@/lib/db/schema'
import { ApiError } from '@/lib/api-error'
import type { AuthContext } from '@/lib/session'
import type { Profile } from '@/lib/types'

export async function matchingContext(auth: AuthContext, patientId: string | null) {
  if (!patientId || patientId === auth.user.id) {
    return { profile: auth.profile, user: auth.user, patientId: null }
  }
  if (auth.profile?.role !== 'doctor') throw new ApiError('Only reviewers can match another patient.', 403)
  const [row] = await db.select({ profile: appProfile, user: { id: user.id, name: user.name, email: user.email } })
    .from(appProfile).innerJoin(user, eq(user.id, appProfile.userId))
    .where(and(eq(appProfile.userId, patientId), eq(appProfile.role, 'patient'), isNotNull(appProfile.consentedAt)))
    .limit(1)
  if (!row) throw new ApiError('Patient unavailable or sharing consent has been withdrawn.', 404)
  const profile: Profile = { ...row.profile, role: 'patient', consentedAt: row.profile.consentedAt?.toISOString() }
  return { profile, user: row.user, patientId }
}
