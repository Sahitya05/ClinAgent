import { pgSchema, text, timestamp, boolean, date } from 'drizzle-orm/pg-core'

// Keep this application's demo data separate from existing public/Neon Auth tables.
export const clinagent = pgSchema('clinagent')

export const user = clinagent.table('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull(),
  updatedAt: timestamp('updatedAt').notNull(),
})

export const session = clinagent.table('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull(),
  updatedAt: timestamp('updatedAt').notNull(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull(),
})

export const account = clinagent.table('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull(),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull(),
  updatedAt: timestamp('updatedAt').notNull(),
})

export const verification = clinagent.table('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt'),
  updatedAt: timestamp('updatedAt'),
})

export const appProfile = clinagent.table('app_profile', {
  userId: text('userId').primaryKey(),
  role: text('role').notNull(),
  dateOfBirth: date('dateOfBirth'),
  city: text('city'),
  condition: text('condition'),
  medicalNotes: text('medicalNotes'),
  consentedAt: timestamp('consentedAt'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const shortlist = clinagent.table('shortlist', {
  id: text('id').primaryKey(),
  doctorId: text('doctorId').notNull(),
  patientId: text('patientId').notNull(),
  trialNctId: text('trialNctId').notNull(),
  notes: text('notes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const auditLog = clinagent.table('audit_log', {
  id: text('id').primaryKey(),
  doctorId: text('doctorId').notNull(),
  patientId: text('patientId').notNull(),
  viewedAt: timestamp('viewedAt').notNull().defaultNow(),
})

