import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { appProfile } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

// In a full transition to Better Auth, the session cookie is managed by Better Auth itself.
// We just need a helper to read the authenticated session and fetch the joined profile from Postgres.

import type { AppUser, Profile } from '@/lib/types'
import { cache } from 'react'

export type AuthContext = {
  user: AppUser
  profile: Profile | null
  session: { id: string }
}

export const getAuthContext = cache(async (): Promise<AuthContext | null> => {
  const sessionResult = await auth.api.getSession({
    headers: await headers(),
  })
  
  if (!sessionResult || !sessionResult.session || !sessionResult.user) {
    return null
  }

  const profileRecord = await db.query.appProfile.findFirst({
    where: eq(appProfile.userId, sessionResult.user.id),
  })

  return {
    user: {
      id: sessionResult.user.id,
      name: sessionResult.user.name,
      email: sessionResult.user.email,
    },
    profile: profileRecord ? {
      role: profileRecord.role as Profile['role'],
      city: profileRecord.city,
      condition: profileRecord.condition,
      dateOfBirth: profileRecord.dateOfBirth,
      medicalNotes: profileRecord.medicalNotes,
      consentedAt: profileRecord.consentedAt?.toISOString() || null,
    } : null,
    session: sessionResult.session,
  }
})

