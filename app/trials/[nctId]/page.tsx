import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, ExternalLink, MapPin, ShieldAlert } from 'lucide-react'
import { getAuthContext } from '@/lib/session'
import { matchingContext } from '@/lib/matching-context'
import { formatStudy, getRegistryStudy, MATCH_DISCLAIMER } from '@/lib/registry'
import { PrintButton } from '@/components/shared/print-button'
import { ApiError } from '@/lib/api-error'

export default async function TrialDetailPage({ params, searchParams }: {
  params: Promise<{ nctId: string }>; searchParams: Promise<{ patientId?: string }>
}) {
  const auth = await getAuthContext()
  if (!auth) redirect('/login')
  const [{ nctId }, query] = await Promise.all([params, searchParams])
  const back = query.patientId ? '/dashboard/patients' : '/dashboard'
  let resolved: { study: NonNullable<ReturnType<typeof formatStudy>>; context: Awaited<ReturnType<typeof matchingContext>> } | undefined
  let message = ''
  try {
    const id = nctId.toUpperCase()
    if (!/^NCT\d{8}$/.test(id)) throw new ApiError('Invalid study identifier.')
    const context = await matchingContext(auth, query.patientId || null)
    const study = formatStudy(await getRegistryStudy(id), context.profile)
    if (!study) throw new ApiError('Study not found.')
    resolved = { study, context }
  } catch (error) {
    message = error instanceof ApiError ? error.message : 'Please retry from your search results.'
  }
  if (!resolved) return <main className="detail-shell"><Link className="text-button" href={back}><ArrowLeft size={16} /> Back to workspace</Link><section className="panel empty-state"><h1>Study could not load</h1><p className="muted">{message}</p></section></main>
  const { study, context } = resolved
  return (
      <main className="detail-shell">
        <div className="detail-actions"><Link href={back} className="text-button"><ArrowLeft size={16} /> Back to workspace</Link><PrintButton /></div>
        <header className="panel patient-hero">
          <div><div className="eyebrow">{study.id}</div><h1>{study.title}</h1><p className="muted">{study.phase} · {study.status.replaceAll('_', ' ')} · {study.sponsor}</p><p className="muted">Matching profile: {context.user.name}</p></div>
          <div className="big-score">{study.matchScore}<small>{study.matchLevel}</small></div>
        </header>
        <div className="clinical-banner"><ShieldAlert size={18} />{MATCH_DISCLAIMER}</div>
        <section className="panel"><div className="eyebrow">WHY THIS RANKING</div><p className="reason">{study.matchReason}</p><p className="muted">Stated ages: {study.minimumAge || 'not listed'} – {study.maximumAge || 'not listed'} · Sex: {study.sex || 'See registry'}</p></section>
        {study.summary && <section className="panel" style={{ marginTop: 16 }}><div className="eyebrow">STUDY SUMMARY</div><p className="study-summary">{study.summary}</p></section>}
        <div className="detail-split">
          <section className="panel"><div className="eyebrow">INCLUSION CRITERIA</div><pre className="criteria-block">{study.inclusion || study.eligibility}</pre></section>
          <section className="panel"><div className="eyebrow">EXCLUSION CRITERIA</div><pre className="criteria-block">{study.exclusion || 'No separate exclusion section. Review the complete official record.'}</pre></section>
        </div>
        <section className="panel" style={{ marginTop: 16 }}><div className="eyebrow">SITES & CONTACTS ({study.locations.length})</div><div className="appointment-list" style={{ marginTop: 12 }}>
          {study.locations.length ? study.locations.map((loc, index) => <div className="appointment" key={index}><MapPin size={17} /><div><strong>{loc.facility || 'Study site'}</strong><p className="muted">{[loc.city, loc.state, loc.country].filter(Boolean).join(', ')}{loc.phone ? ` · ${loc.phone}` : ''}{loc.email ? ` · ${loc.email}` : ''}</p></div></div>) : <p className="muted">Check the official record for study locations.</p>}
          {study.contacts.map((contact, index) => <p className="muted" key={`contact-${index}`}>{contact.name}{contact.phone ? ` · ${contact.phone}` : ''}{contact.email ? ` · ${contact.email}` : ''}</p>)}
        </div></section>
        <p className="registry-reference">Official source: <a href={study.url} target="_blank" rel="noreferrer">{study.url}</a></p>
        <a className="outline-button" href={study.url} target="_blank" rel="noreferrer">Open official registry record <ExternalLink size={15} /></a>
      </main>
    )
}
