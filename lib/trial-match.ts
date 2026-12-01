export type AgeFit = 'meets' | 'outside' | 'unclear'

export type MatchLevel = 'promising' | 'review' | 'unlikely'

export type TrialMatch = {
  matchScore: number
  matchLevel: MatchLevel
  matchReason: string
  ageFit: AgeFit
  inclusionPreview: string
  exclusionPreview: string
}

export function ageFromDob(dob: string | null | undefined, now = new Date()): number | null {
  if (!dob) return null
  const birth = new Date(dob)
  if (Number.isNaN(birth.getTime())) return null
  let age = now.getFullYear() - birth.getFullYear()
  const monthDelta = now.getMonth() - birth.getMonth()
  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < birth.getDate())) age -= 1
  if (age < 0 || age > 120) return null
  return age
}

/** Parse strings like "18 Years", "6 Months", "65 Years". */
export function parseAgeBound(raw: string | null | undefined): number | null {
  if (!raw) return null
  const text = raw.trim()
  const match = text.match(/^(\d+(?:\.\d+)?)\s*(year|years|yr|yrs|month|months|mo|week|weeks|day|days)?/i)
  if (!match) return null
  const value = Number(match[1])
  if (!Number.isFinite(value)) return null
  const unit = (match[2] || 'years').toLowerCase()
  if (unit.startsWith('year') || unit.startsWith('yr')) return value
  if (unit.startsWith('month') || unit === 'mo') return value / 12
  if (unit.startsWith('week')) return value / 52
  if (unit.startsWith('day')) return value / 365.25
  return value
}

export function parseEligibility(text: string | null | undefined): {
  inclusion: string
  exclusion: string
  rest: string
} {
  const source = (text || '').replace(/\r/g, '').trim()
  if (!source) return { inclusion: '', exclusion: '', rest: '' }

  const exclusionSplit = source.split(/exclusion\s+criteria\s*:?/i)
  const afterInclusion = exclusionSplit[0] ?? source
  const exclusion = (exclusionSplit[1] ?? '').trim()
  const inclusionSplit = afterInclusion.split(/inclusion\s+criteria\s*:?/i)
  const rest = (inclusionSplit[0] ?? '').trim()
  const inclusion = (inclusionSplit[1] ?? (inclusionSplit.length > 1 ? '' : afterInclusion)).trim()

  return { inclusion, exclusion, rest }
}

function preview(text: string, max = 180): string {
  const compact = text.replace(/\s+/g, ' ').trim()
  if (compact.length <= max) return compact
  return `${compact.slice(0, max).trim()}…`
}

function noteTokens(notes: string | null | undefined): string[] {
  if (!notes) return []
  return notes
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4)
}

export function compareAge(
  patientAge: number | null,
  minimumAge: string | null | undefined,
  maximumAge: string | null | undefined,
): AgeFit {
  const min = parseAgeBound(minimumAge)
  const max = parseAgeBound(maximumAge)
  if (patientAge == null || (min == null && max == null)) return 'unclear'
  if (min != null && patientAge < min) return 'outside'
  if (max != null && patientAge > max) return 'outside'
  return 'meets'
}

export function scoreTrial(input: {
  status?: string | null
  phase?: string | null
  eligibilityText?: string | null
  minimumAge?: string | null
  maximumAge?: string | null
  locationText?: string | null
  patient: {
    city?: string | null
    condition?: string | null
    dateOfBirth?: string | null
    medicalNotes?: string | null
  }
  now?: Date
}): TrialMatch {
  const { inclusion, exclusion } = parseEligibility(input.eligibilityText)
  const age = ageFromDob(input.patient.dateOfBirth, input.now)
  const ageFit = compareAge(age, input.minimumAge, input.maximumAge)
  const status = (input.status || '').toUpperCase()
  const location = (input.locationText || '').toLowerCase()
  const city = (input.patient.city || '').trim().toLowerCase()
  const condition = (input.patient.condition || '').trim().toLowerCase()

  let score = 35
  const reasons: string[] = []

  if (status === 'RECRUITING') {
    score += 22
    reasons.push('Currently recruiting')
  } else if (status === 'NOT_YET_RECRUITING') {
    score += 12
    reasons.push('Not yet recruiting')
  } else if (status === 'ENROLLING_BY_INVITATION') {
    score += 10
    reasons.push('Enrolling by invitation')
  } else if (status === 'ACTIVE_NOT_RECRUITING') {
    score += 4
    reasons.push('Active, not recruiting')
  }

  if (ageFit === 'meets') {
    score += 28
    reasons.push(
      age != null
        ? `Meets stated age range (${Math.floor(age)} vs ${input.minimumAge || '—'}–${input.maximumAge || '—'})`
        : 'Meets stated age range',
    )
  } else if (ageFit === 'outside') {
    score -= 35
    reasons.push('Outside stated age range')
  } else if (age == null) {
    reasons.push('Age requirement unclear — add date of birth for a tighter match')
  } else {
    reasons.push('Age requirement unclear — needs review')
  }

  if (city && location.includes(city)) {
    score += 16
    reasons.push(`Location mentions ${input.patient.city}`)
  } else if (city) {
    reasons.push('Site city is not an exact match — check listed locations')
  }

  const haystack = `${inclusion} ${input.eligibilityText || ''}`.toLowerCase()
  if (condition && haystack.includes(condition)) {
    score += 8
  }

  const notes = noteTokens(input.patient.medicalNotes)
  const exclusionLow = exclusion.toLowerCase()
  const inclusionLow = inclusion.toLowerCase()
  let excludedHint = false
  for (const token of notes) {
    if (exclusionLow.includes(token)) {
      excludedHint = true
      break
    }
  }
  if (excludedHint) {
    score -= 18
    reasons.push('A profile note appears in exclusion language — clinician must review')
  } else if (notes.some((token) => inclusionLow.includes(token))) {
    score += 6
    reasons.push('Profile notes overlap inclusion language (still not a determination)')
  }

  score = Math.max(0, Math.min(99, Math.round(score)))

  let matchLevel: MatchLevel = 'review'
  if (ageFit === 'outside' || score < 35) matchLevel = 'unlikely'
  else if (score >= 70 && ageFit === 'meets' && !excludedHint) matchLevel = 'promising'

  reasons.push('Not a clinical eligibility decision — official criteria still apply.')

  return {
    matchScore: score,
    matchLevel,
    matchReason: reasons.join('. '),
    ageFit,
    inclusionPreview: preview(inclusion || input.eligibilityText || 'See official registry record.'),
    exclusionPreview: preview(exclusion || 'Exclusion section not clearly separated in the registry text.'),
  }
}

export function yearsOldLabel(dob: string | null | undefined): string {
  const age = ageFromDob(dob)
  return age == null ? 'Age unknown' : `${age} yrs`
}
