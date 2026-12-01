'use client'

import { FormEvent, useState } from 'react'
import { Activity, ArrowRight } from 'lucide-react'
import { Profile, Role } from '@/lib/types'
import { useRouter } from 'next/navigation'

const COUNTRIES = [
  'India', 'United States', 'United Kingdom', 'Canada', 'Australia',
  'Germany', 'France', 'Brazil', 'Japan', 'South Korea',
  'China', 'Singapore', 'United Arab Emirates', 'South Africa', 'Mexico',
  'Italy', 'Spain', 'Netherlands', 'Sweden', 'Switzerland',
  'New Zealand', 'Ireland', 'Israel', 'Saudi Arabia', 'Nigeria',
]

const COMMON_CONDITIONS = [
  'Type 2 Diabetes',
  'Hypertension',
  'Breast Cancer',
  'Lung Cancer',
  'Asthma',
  'COPD (Chronic Obstructive Pulmonary Disease)',
  'Alzheimer\'s Disease',
  'Parkinson\'s Disease',
  'Chronic Kidney Disease',
  'Heart Failure',
  'Rheumatoid Arthritis',
  'Depression',
  'Anxiety Disorder',
  'Multiple Sclerosis',
  'Epilepsy',
  'HIV/AIDS',
  'Hepatitis B',
  'Hepatitis C',
  'Stroke',
  'Obesity',
  'Osteoporosis',
  'Psoriasis',
  'Crohn\'s Disease',
  'Ulcerative Colitis',
  'Leukemia',
]

export function ProfileForm({
  role,
  profile,
  onSaved,
}: {
  role: Role
  profile: Profile | null
  onSaved: (p: Profile) => void
}) {
  const router = useRouter()
  const [country, setCountry] = useState(profile?.city || '')
  const [selectedCondition, setSelectedCondition] = useState(() => {
    if (!profile?.condition) return ''
    return COMMON_CONDITIONS.includes(profile.condition) ? profile.condition : 'Other'
  })
  const [customCondition, setCustomCondition] = useState(() => {
    if (!profile?.condition) return ''
    return COMMON_CONDITIONS.includes(profile.condition) ? '' : profile.condition
  })
  const [dateOfBirth, setDateOfBirth] = useState(profile?.dateOfBirth || '')
  const [medicalNotes, setMedicalNotes] = useState(profile?.medicalNotes || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [consent, setConsent] = useState(Boolean(profile?.consentedAt))

  const condition = selectedCondition === 'Other' ? customCondition : selectedCondition

  async function save(event: FormEvent) {
    event.preventDefault()
    if (role === 'patient' && (!country || !condition))
      return setError('Country and condition are required to find relevant trials.')
    setBusy(true)
    setError('')
    try {
    const response = await fetch('/api/profile', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, city: country, condition, dateOfBirth, medicalNotes, consent }),
    })
    const data = await response.json()
    if (!response.ok) setError(data.error || 'Unable to save profile')
    else onSaved(data.profile)
    } catch { setError('Unable to connect. Please try again.') }
    finally { setBusy(false) }
  }

  return (
    <form className="profile-form panel" onSubmit={save}>
      <div className="panel-heading">
        <div>
          <div className="eyebrow">
            {role === 'patient' ? 'YOUR PROFILE' : 'REVIEWER PROFILE'}
          </div>
          <h3>Tell us what you need</h3>
        </div>
        <Activity size={20} />
      </div>
      <p className="muted">
        Only information you enter is used for matching. Do not enter names or identifiable health
        information for someone else.
      </p>
      <div className="form-grid">
        <label>
          Country *
          <select
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            <option value="" disabled>Select your country</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        {role === 'patient' && (
          <>
            <label>
              Primary condition *
              <select
                required
                value={selectedCondition}
                onChange={(e) => {
                  setSelectedCondition(e.target.value)
                  if (e.target.value !== 'Other') setCustomCondition('')
                }}
              >
                <option value="" disabled>Select a condition</option>
                {COMMON_CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="Other">Other (type your own)</option>
              </select>
            </label>
            {selectedCondition === 'Other' && (
              <label>
                Specify condition *
                <input
                  required
                  value={customCondition}
                  onChange={(e) => setCustomCondition(e.target.value)}
                  placeholder="Enter your condition"
                />
              </label>
            )}
          </>
        )}
        {role === 'doctor' && (
          <label>
            Registry search condition
            <input
              value={selectedCondition === 'Other' ? customCondition : selectedCondition}
              onChange={(e) => {
                setSelectedCondition('Other')
                setCustomCondition(e.target.value)
              }}
              placeholder="Condition to search on ClinicalTrials.gov"
            />
          </label>
        )}
        <label>
          Date of birth
          <input
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            value={dateOfBirth || ''}
            onChange={(e) => setDateOfBirth(e.target.value)}
          />
        </label>
        <label className="full">
          Relevant notes
          <textarea
            value={medicalNotes || ''}
            onChange={(e) => setMedicalNotes(e.target.value)}
            placeholder="Optional eligibility context"
            rows={3}
          />
        </label>
      </div>
      {role === 'patient' && (
        <label className="sharing-consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>Share my profile with authorized reviewers for trial matching. I can withdraw sharing at any time.</span>
        </label>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      
      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
        <button type="submit" className="primary-button" disabled={busy}>
          {busy ? 'Saving…' : 'Save profile'} <ArrowRight size={16} />
        </button>

        {role === 'patient' && profile && (
          <button 
            type="button" 
            className="text-button" 
            style={{ color: 'var(--terracotta)' }}
            onClick={async () => {
              if (window.confirm("Are you sure you want to permanently delete your account and all associated profile data? This action cannot be undone.")) {
                setBusy(true)
                try {
                  const res = await fetch('/api/profile', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: 'DELETE' }) })
                  if (!res.ok) throw new Error('Could not delete the account. Please try again.')
                  router.replace('/login')
                  router.refresh()
                } catch (err) { setError(err instanceof Error ? err.message : 'Deletion failed.'); setBusy(false) }
              }
            }}
          >
            Delete account
          </button>
        )}
      </div>
    </form>
  )
}

