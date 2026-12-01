import { loadEnvConfig } from '@next/env'
import { randomBytes } from 'node:crypto'
import { appendFileSync, existsSync, readFileSync } from 'node:fs'

loadEnvConfig(process.cwd())
const changes: string[] = []
if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32 || process.env.BETTER_AUTH_SECRET === 'your-secret-key-here') changes.push(`BETTER_AUTH_SECRET="${randomBytes(32).toString('hex')}"`)
if (!process.env.BETTER_AUTH_URL) changes.push('BETTER_AUTH_URL="http://localhost:3000"')
if (!process.env.REVIEWER_ACCESS_CODE) changes.push(`REVIEWER_ACCESS_CODE="${randomBytes(12).toString('hex')}"`)
if (changes.length) {
  const existing = existsSync('.env.local') ? readFileSync('.env.local', 'utf8') : ''
  appendFileSync('.env.local', `${existing.endsWith('\n') || !existing ? '' : '\n'}\n# ClinAgent local configuration\n${changes.join('\n')}\n`)
  console.log('Saved missing local authentication settings to .env.local. Existing settings were preserved.')
}
if (!process.env.DATABASE_URL) {
  console.error('Add DATABASE_URL to .env.local before initializing the database. See .env.example.')
  process.exitCode = 1
} else {
  console.log('Database connection is configured. Run npm run db:push, then npm run demo:seed.')
  console.log('The application uses the separate clinagent database schema.')
}
