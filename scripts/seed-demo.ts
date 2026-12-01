import { loadEnvConfig } from '@next/env'
import { randomUUID } from 'node:crypto'

loadEnvConfig(process.cwd())

async function main() {
  const { db, pool } = await import('../lib/db')
  const { user, account, appProfile } = await import('../lib/db/schema')
  const { eq } = await import('drizzle-orm')
  const { hashPassword } = await import('better-auth/crypto')
  const demos = [
    { name: 'Aarav Sharma (Demo)', email: 'patient@clinagent.demo', role: 'patient', condition: 'Type 2 Diabetes', city: 'India', dateOfBirth: '1990-01-01' },
    { name: 'Dr. Maya Rao (Demo)', email: 'doctor@clinagent.demo', role: 'doctor', condition: 'Type 2 Diabetes', city: 'India', dateOfBirth: null },
    { name: 'Project Administrator (Demo)', email: 'admin@clinagent.demo', role: 'admin', condition: null, city: null, dateOfBirth: null },
  ]
  try {
    for (const demo of demos) {
      const existing = await db.query.user.findFirst({ where: eq(user.email, demo.email) })
      if (existing) { console.log(`Already exists: ${demo.email} (preserved)`); continue }
      const id = randomUUID()
      const password = await hashPassword('ClinAgent2026!')
      await db.transaction(async (tx) => {
        await tx.insert(user).values({ id, name: demo.name, email: demo.email, emailVerified: true, createdAt: new Date(), updatedAt: new Date() })
        await tx.insert(account).values({ id: randomUUID(), userId: id, accountId: id, providerId: 'credential', password, createdAt: new Date(), updatedAt: new Date() })
        await tx.insert(appProfile).values({
          userId: id, role: demo.role, condition: demo.condition, city: demo.city,
          dateOfBirth: demo.dateOfBirth, consentedAt: demo.role === 'patient' ? new Date() : null,
          medicalNotes: demo.role === 'patient' ? 'Fictional profile for the academic demonstration.' : null,
        })
      })
      console.log(`Created fictional demo account: ${demo.email}`)
    }
    console.log('Demo password: ClinAgent2026! — use these accounts only for the local academic demonstration.')
  } finally { await pool.end() }
}

main().catch((error: Error) => { console.error('Demo setup failed:', error.message); process.exitCode = 1 })
