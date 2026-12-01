'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Download, Users, X } from 'lucide-react'
import { TrialSearch } from '@/components/dashboard/trial-search'
import { downloadCsv } from '@/lib/export'
import type { Patient, ShortlistEntry, Trial } from '@/lib/types'

async function directoryData() {
  const responses = await Promise.all([fetch('/api/patients'), fetch('/api/shortlist')])
  const data = await Promise.all(responses.map((res) => res.json()))
  responses.forEach((res, i) => { if (!res.ok) throw new Error(data[i].error || 'Could not load the directory.') })
  return { patients: data[0].patients as Patient[], shortlist: data[1].entries as ShortlistEntry[] }
}

export function PatientDirectory() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [shortlist, setShortlist] = useState<ShortlistEntry[]>([])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Patient | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState<Trial | null>(null)
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [dialogError, setDialogError] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)

  async function load() {
    setLoading(true)
    try {
      const data = await directoryData()
      setPatients(data.patients)
      setShortlist(data.shortlist)
      setError('')
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load the directory.') }
    finally { setLoading(false) }
  }
  useEffect(() => {
    let active = true
    directoryData().then((data) => {
      if (active) { setPatients(data.patients); setShortlist(data.shortlist) }
    }).catch((err: Error) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  useEffect(() => { if (pending) dialog.current?.showModal() }, [pending])

  async function review(patient: Patient) {
    setError('')
    try {
      const res = await fetch('/api/patients/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ patientId: patient.id }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSelected(patient)
      setMessage('')
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to open this profile.') }
  }
  async function save() {
    if (!selected || !pending) return
    setSaving(true)
    setDialogError('')
    try {
      const res = await fetch('/api/shortlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ patientId: selected.id, trialNctId: pending.id, notes }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      dialog.current?.close()
      setPending(null)
      setNotes('')
      setMessage(`${pending.id} saved for ${selected.name}.`)
      await load()
    } catch (err) { setDialogError(err instanceof Error ? err.message : 'Unable to save shortlist.') }
    finally { setSaving(false) }
  }
  async function remove(id: string) {
    try {
      const res = await fetch('/api/shortlist', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
      if (!res.ok) throw new Error('Could not remove shortlist entry.')
      setShortlist((entries) => entries.filter((entry) => entry.id !== id))
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to remove entry.') }
  }
  const visible = patients.filter((p) => `${p.name} ${p.city} ${p.condition} ${p.age}`.toLowerCase().includes(query.toLowerCase().trim()))

  return (
    <>
      <div className="welcome-row"><div><div className="eyebrow">REVIEWER WORKSPACE</div><h1>Patient directory</h1><p className="muted">Review consenting profiles, compare studies and curate a shortlist.</p></div><span className="profile-complete"><Users size={15} /> {patients.length} sharing profiles</span></div>
      {error && <div className="panel form-error" role="alert">{error} <button className="text-button" onClick={load}>Retry</button></div>}
      {message && <div className="panel notice" role="status">{message}</div>}
      {selected ? (
        <>
          <button className="outline-button" onClick={() => setSelected(null)}><ArrowLeft size={15} /> Back to directory</button>
          <TrialSearch key={selected.id} user={selected} profile={selected} patientId={selected.id} onShortlist={(trial) => { setNotes(''); setDialogError(''); setPending(trial) }} />
        </>
      ) : (
        <section className="panel table-panel">
          <div className="panel-heading"><div><div className="eyebrow">CONSENTED PROFILES</div><h3>Patients available for review</h3></div><button className="outline-button" onClick={load} disabled={loading}>Refresh</button></div>
          <label className="directory-label">Search patients<input className="directory-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, condition, country or age" /></label>
          {loading ? <p role="status">Loading patient directory…</p> : visible.length ? <div className="appointment-list">{visible.map((patient) => (
            <div className="appointment" key={patient.id}>
              <div className="small-avatar">{patient.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
              <div style={{ flex: 1 }}><strong>{patient.name}</strong><p className="muted">{patient.condition || 'Profile incomplete'} · {patient.city || 'Location unspecified'} · {patient.age == null ? 'Age unspecified' : `${patient.age} years`}</p></div>
              <button className="outline-button" onClick={() => review(patient)} disabled={!patient.condition}>Review matches</button>
            </div>
          ))}</div> : <div className="empty-state"><h3>{patients.length ? 'No profiles match your search' : 'No shared profiles yet'}</h3><p className="muted">Patients appear here after registering and consenting to reviewer access.</p></div>}
        </section>
      )}
      <section className="panel" style={{ marginTop: 24 }}>
        <div className="panel-heading"><div><div className="eyebrow">SAVED FOR REVIEW</div><h3>Your shortlist ({shortlist.length})</h3></div>
          <button className="outline-button" disabled={!shortlist.length} onClick={() => downloadCsv('clinagent-shortlist.csv', [
            ['Patient', 'Trial ID', 'Review notes', 'Saved at', 'Registry link'],
            ...shortlist.map((entry) => [entry.patientName, entry.trialNctId, entry.notes, entry.createdAt, `https://clinicaltrials.gov/study/${entry.trialNctId}`]),
          ])}><Download size={15} /> Export shortlist</button>
        </div>
        {shortlist.length ? <div className="appointment-list">{shortlist.map((entry) => <div className="appointment" key={entry.id}>
          <div style={{ flex: 1 }}><strong>{entry.patientName}</strong><p className="muted"><Link href={`/trials/${entry.trialNctId}?patientId=${encodeURIComponent(entry.patientId)}`}>{entry.trialNctId}</Link>{entry.notes ? ` · ${entry.notes}` : ''}</p></div>
          <button className="text-button" onClick={() => remove(entry.id)}>Remove</button>
        </div>)}</div> : <p className="muted">Open a patient&apos;s matches and save a study here. A shortlist records review interest and does not enroll a patient.</p>}
      </section>
      <dialog ref={dialog} className="shortlist-dialog" onCancel={() => setPending(null)} onClose={() => setPending(null)}>
        <form onSubmit={(e) => { e.preventDefault(); void save() }}>
          <div className="panel-heading"><h3>Save {pending?.id} for review</h3><button type="button" className="text-button" aria-label="Close" onClick={() => dialog.current?.close()}><X size={20} /></button></div>
          <p className="muted">{pending?.title}</p>
          <label>Review notes<textarea autoFocus value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} rows={4} placeholder="Optional follow-up or criteria to verify" /></label>
          {dialogError && <p className="form-error" role="alert">{dialogError}</p>}
          <button className="primary-button" disabled={saving}>{saving ? 'Saving…' : 'Save study'}</button>
        </form>
      </dialog>
    </>
  )
}
