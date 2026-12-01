'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Download, FlaskConical, MapPin, RefreshCw, ShieldAlert } from 'lucide-react'
import { ProfileForm } from '@/components/shared/profile-form'
import { TrialCardGrid } from '@/components/trials/trial-card-grid'
import { downloadCsv } from '@/lib/export'
import type { AppUser, Profile, Trial } from '@/lib/types'

export function TrialSearch({ user, profile: initialProfile, patientId, onShortlist }: {
  user: AppUser; profile: Profile | null; patientId?: string; onShortlist?: (trial: Trial) => void
}) {
  const router = useRouter()
  const [profile, setProfile] = useState(initialProfile)
  const [editing, setEditing] = useState(false)
  const [result, setResult] = useState<{ key: string; trials: Trial[]; error: string }>({ key: '', trials: [], error: '' })
  const [phase, setPhase] = useState('')
  const [status, setStatus] = useState('')
  const [location, setLocation] = useState('')
  const [retry, setRetry] = useState(0)
  const requestKey = JSON.stringify([profile?.condition, profile?.dateOfBirth, profile?.city, profile?.medicalNotes, patientId, phase, status, retry])
  const loading = Boolean(profile?.condition && result.key !== requestKey)
  const trials = loading ? [] : result.trials
  const error = loading ? '' : result.error

  useEffect(() => {
    if (!profile?.condition) return
    const controller = new AbortController()
    const params = new URLSearchParams({ condition: profile.condition })
    if (patientId) params.set('patientId', patientId)
    if (phase) params.set('phase', phase)
    if (status) params.set('status', status)
    fetch(`/api/trials?${params}`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Unable to load trials.')
        if (!controller.signal.aborted) setResult({ key: requestKey, trials: data.studies || [], error: '' })
      })
      .catch((err: Error) => { if (!controller.signal.aborted) setResult({ key: requestKey, trials: [], error: err.message }) })
    return () => controller.abort()
  }, [profile?.condition, patientId, phase, status, requestKey])

  const locationQuery = location.trim().toLowerCase()
  const visible = trials.filter((trial) => !locationQuery || `${trial.locationText} ${trial.location} ${trial.countries?.join(' ')}`.toLowerCase().includes(locationQuery))
  const exportResults = () => downloadCsv('clinagent-trial-matches.csv', [
    ['NCT ID', 'Study title', 'Status', 'Phase', 'Match score (0–99)', 'Match level', 'Age fit', 'Countries', 'Matching reasons', 'Registry link'],
    ...visible.map((trial) => [trial.id, trial.title, trial.status, trial.phase, trial.matchScore, trial.matchLevel, trial.ageFit, trial.countries?.join('; '), trial.matchReason, trial.url]),
  ])

  return (
    <div>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">{patientId ? 'PATIENT REVIEW' : profile?.role === 'doctor' ? 'REVIEWER WORKSPACE' : 'PATIENT WORKSPACE'}</div>
          <h1>{patientId ? `Matches for ${user.name}` : `Welcome, ${user.name}`}</h1>
          <p className="muted">Search the official trial registry and understand why each study may be relevant.</p>
        </div>
        <span className="profile-complete"><Check size={14} /> {patientId ? 'Sharing consent confirmed' : 'Signed in'}</span>
      </div>

      {!patientId && (editing || !profile?.condition) ? (
        <>
          <ProfileForm role={profile?.role || 'patient'} profile={profile} onSaved={(saved) => { setProfile(saved); setEditing(false); router.refresh() }} />
          {editing && <button className="text-button" onClick={() => setEditing(false)}>Cancel editing</button>}
        </>
      ) : (
        <>
          <section className="panel patient-hero">
            <div className="patient-hero-avatar">{patientId || profile?.role === 'patient' ? 'PT' : 'DR'}</div>
            <div>
              <div className="eyebrow">MATCHING PROFILE</div>
              <h2>{profile?.condition || 'Add a condition to search'}</h2>
              <p><MapPin size={14} style={{ display: 'inline' }} /> {profile?.city || 'Location unspecified'} · {profile?.dateOfBirth ? `DOB ${profile.dateOfBirth}` : 'Add date of birth for age matching'}</p>
              {profile?.role === 'patient' && <p className="muted">Reviewer sharing: {profile.consentedAt ? 'Enabled' : 'Disabled'}</p>}
            </div>
            {!patientId && <button className="outline-button" onClick={() => setEditing(true)}>Edit profile</button>}
          </section>
          <div className="clinical-banner"><ShieldAlert size={18} /> Scores summarize rules for age, location, recruitment and keywords. They are not eligibility probabilities or enrollment decisions.</div>
          <div className="summary-grid">
            <div className="panel"><span className="eyebrow">RESULTS SHOWN</span><strong>{loading ? '…' : visible.length}</strong><span className="muted">From up to 40 registry studies</span></div>
            <div className="panel"><span className="eyebrow">PROMISING</span><strong>{loading ? '…' : visible.filter((t) => t.matchLevel === 'promising').length}</strong><span className="muted">Still requires criteria review</span></div>
            <div className="panel"><span className="eyebrow">DATA SOURCE</span><strong className="source-label">ClinicalTrials.gov</strong><span className="muted">Public registry · refreshed every 15 min</span></div>
          </div>
          <div className="section-title" style={{ marginTop: 28 }}>
            <div><div className="eyebrow"><FlaskConical size={13} style={{ display: 'inline' }} /> MATCHED STUDIES</div><h2>Explore clinical trials</h2></div>
            <div className="action-row">
              <button className="outline-button" onClick={() => setRetry((n) => n + 1)} disabled={loading}><RefreshCw size={15} /> Retry search</button>
              <button className="outline-button" onClick={exportResults} disabled={!visible.length || loading}><Download size={15} /> Export CSV</button>
            </div>
          </div>
          <div className="filter-bar">
            <label>Phase<select value={phase} onChange={(e) => setPhase(e.target.value)}><option value="">Any phase</option>{[1, 2, 3, 4].map((n) => <option key={n} value={`PHASE${n}`}>Phase {n}</option>)}</select></label>
            <label>Recruitment<select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Recruiting + related</option><option value="RECRUITING">Recruiting</option><option value="NOT_YET_RECRUITING">Not yet recruiting</option><option value="ENROLLING_BY_INVITATION">By invitation</option><option value="ACTIVE_NOT_RECRUITING">Active, not recruiting</option></select></label>
            <label>Location contains<input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Country, state or city" /></label>
          </div>
          {loading ? <div className="panel empty-state" role="status"><div className="loading-shimmer" /><p>Searching the official registry…</p></div>
            : error ? <div className="panel empty-state" role="alert"><h3>Search could not complete</h3><p className="muted">{error}</p><button className="primary-button" onClick={() => setRetry((n) => n + 1)}>Try again</button></div>
            : visible.length ? <TrialCardGrid trials={visible} patientId={patientId} onShortlist={onShortlist} />
            : <div className="panel empty-state"><h3>No studies match these filters</h3><p className="muted">Clear the filters or try a broader condition in your profile.</p><button className="outline-button" onClick={() => { setPhase(''); setStatus(''); setLocation('') }}>Clear filters</button></div>}
        </>
      )}
    </div>
  )
}
