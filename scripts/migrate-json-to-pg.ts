import { readFileSync } from 'fs'
import { join } from 'path'
import { db } from '../lib/db'
import { user, appProfile, account } from '../lib/db/schema'

async function migrate() {
  console.log('Starting migration from JSON to PostgreSQL...')
  
  try {
    const usersJson = readFileSync(join(process.cwd(), 'data', 'users.json'), 'utf-8')
    const users = JSON.parse(usersJson)
    
    const profilesJson = readFileSync(join(process.cwd(), 'data', 'profiles.json'), 'utf-8')
    const profiles = JSON.parse(profilesJson)

    for (const u of users) {
      console.log(`Migrating user: ${u.email}`)
      // Insert user
      await db.insert(user).values({
        id: u.id,
        name: u.name,
        email: u.email,
        emailVerified: false,
        createdAt: new Date(u.createdAt),
        updatedAt: new Date(),
      }).onConflictDoNothing()

      // Insert account (Better Auth expects password here)
      // Note: The hash is SHA-256. BetterAuth uses scrypt by default, so existing users 
      // may need to reset their passwords if they try to log in, unless a custom verifier is used.
      await db.insert(account).values({
        id: u.id,
        userId: u.id,
        accountId: u.id,
        providerId: 'credential',
        password: u.passwordHash,
        createdAt: new Date(u.createdAt),
        updatedAt: new Date(),
      }).onConflictDoNothing()
    }

    for (const p of profiles) {
      console.log(`Migrating profile for user: ${p.userId}`)
      await db.insert(appProfile).values({
        userId: p.userId,
        role: p.role,
        city: p.city,
        condition: p.condition,
        dateOfBirth: p.dateOfBirth,
        medicalNotes: p.medicalNotes,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).onConflictDoNothing()
    }

    console.log('Migration completed successfully.')
  } catch (err) {
    console.error('Migration failed:', err)
  }
}

migrate().then(() => process.exit(0)).catch(() => process.exit(1))
