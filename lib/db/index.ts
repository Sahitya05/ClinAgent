import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalDatabase = globalThis as unknown as { clinagentPool?: Pool }
export const pool = globalDatabase.clinagentPool || new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 10_000,
  idleTimeoutMillis: 30_000,
})
if (process.env.NODE_ENV !== 'production') globalDatabase.clinagentPool = pool
export const db = drizzle(pool, { schema })
