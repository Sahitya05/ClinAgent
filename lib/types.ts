export type Role = 'doctor' | 'patient' | 'admin'

export type Profile = {
  role: Role
  city?: string | null
  condition?: string | null
  dateOfBirth?: string | null
  medicalNotes?: string | null
  consentedAt?: string | null
}

export type AppUser = { id: string; name: string; email: string }

export type Patient = AppUser & Profile & { age: number | null }

export type ShortlistEntry = {
  id: string
  patientId: string
  trialNctId: string
  notes: string | null
  patientName: string
  patientEmail: string
  createdAt: string
}

export type Trial = {
  id: string
  title: string
  status: string
  phase: string
  eligibility: string
  location: string
  url: string
  matchScore?: number
  matchReason?: string
  matchLevel?: 'promising' | 'review' | 'unlikely'
  countries?: string[]
  locationText?: string
  minimumAge?: string | null
  maximumAge?: string | null
  ageFit?: 'meets' | 'outside' | 'unclear'
  inclusionPreview?: string
  exclusionPreview?: string
}
