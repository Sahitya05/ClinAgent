import { describe, it, expect } from 'vitest'
import { ageFromDob, parseEligibility, scoreTrial, parseAgeBound, compareAge } from '../lib/trial-match'

describe('ageFromDob', () => {
  it('computes correct age', () => {
    const dob = '2000-01-01'
    const now = new Date('2024-01-01')
    expect(ageFromDob(dob, now)).toBe(24)
  })

  it('handles leap years correctly', () => {
    const dob = '2000-02-29'
    const now = new Date('2024-02-28')
    expect(ageFromDob(dob, now)).toBe(23)
  })
})

describe('parseAgeBound', () => {
  it('parses years', () => {
    expect(parseAgeBound('18 Years')).toBe(18)
    expect(parseAgeBound('18.5 yrs')).toBe(18.5)
  })

  it('parses months', () => {
    expect(parseAgeBound('6 Months')).toBe(0.5)
  })
})

describe('compareAge', () => {
  it('checks if patient meets minimum age', () => {
    expect(compareAge(20, '18 Years', '65 Years')).toBe('meets')
    expect(compareAge(17, '18 Years', '65 Years')).toBe('outside')
    expect(compareAge(70, '18 Years', '65 Years')).toBe('outside')
  })
})

describe('parseEligibility', () => {
  it('splits inclusion and exclusion', () => {
    const text = 'Inclusion Criteria: Must be sick. Exclusion Criteria: Must not be too sick.'
    const result = parseEligibility(text)
    expect(result.inclusion).toBe('Must be sick.')
    expect(result.exclusion).toBe('Must not be too sick.')
  })
})

describe('scoreTrial', () => {
  const input = {
    status: 'RECRUITING', minimumAge: '18 Years', maximumAge: '65 Years',
    eligibilityText: 'Inclusion Criteria: Adults with asthma. Exclusion Criteria: Pregnancy.',
    locationText: 'Mumbai, India',
    patient: { city: 'India', condition: 'asthma', dateOfBirth: '1990-01-01', medicalNotes: '' },
    now: new Date('2026-10-30T12:00:00Z'),
  }

  it('explains and bounds a promising match', () => {
    const result = scoreTrial(input)
    expect(result.matchScore).toBe(99)
    expect(result.matchLevel).toBe('promising')
    expect(result.ageFit).toBe('meets')
    expect(result.matchReason).toContain('Currently recruiting')
    expect(result.matchReason).toContain('Not a clinical eligibility decision')
  })

  it('never labels an out-of-age patient promising', () => {
    const result = scoreTrial({ ...input, patient: { ...input.patient, dateOfBirth: '2015-01-01' } })
    expect(result.ageFit).toBe('outside')
    expect(result.matchLevel).toBe('unlikely')
  })

  it('requires review if age is unknown', () => {
    const result = scoreTrial({ ...input, patient: { ...input.patient, dateOfBirth: '' } })
    expect(result.ageFit).toBe('unclear')
    expect(result.matchLevel).toBe('review')
  })

  it('requires review when a note overlaps exclusion criteria despite a high score', () => {
    const result = scoreTrial({ ...input, patient: { ...input.patient, medicalNotes: 'Pregnancy' } })
    expect(result.matchScore).toBeGreaterThanOrEqual(70)
    expect(result.matchLevel).toBe('review')
    expect(result.matchReason).toContain('exclusion language')
  })
})
