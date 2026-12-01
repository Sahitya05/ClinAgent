import { ApiError } from '@/lib/api-error'
import { parseEligibility, scoreTrial } from '@/lib/trial-match'
import type { Profile } from '@/lib/types'

export const TRIAL_STATUSES = ['RECRUITING', 'NOT_YET_RECRUITING', 'ENROLLING_BY_INVITATION', 'ACTIVE_NOT_RECRUITING']
export const MATCH_DISCLAIMER = 'Rule-based ranking for research review. It does not confirm eligibility or enroll a participant.'

type Contact = { name?: string; role?: string; phone?: string; email?: string }
type Location = { facility?: string; city?: string; state?: string; country?: string; status?: string; contacts?: Contact[] }
export type RegistryStudy = {
  protocolSection?: {
    identificationModule?: { nctId?: string; briefTitle?: string; officialTitle?: string }
    statusModule?: { overallStatus?: string }
    designModule?: { phases?: string[] }
    sponsorCollaboratorsModule?: { leadSponsor?: { name?: string } }
    descriptionModule?: { briefSummary?: string }
    eligibilityModule?: { eligibilityCriteria?: string; minimumAge?: string; maximumAge?: string; sex?: string; healthyVolunteers?: boolean }
    contactsLocationsModule?: { locations?: Location[]; centralContacts?: Contact[] }
  }
}

async function registryFetch(url: string) {
  try {
    const response = await fetch(url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(20_000) })
    if (response.status === 404) throw new ApiError('Study not found.', 404)
    if (!response.ok) throw new ApiError('The trial registry is unavailable. Please retry shortly.', 502)
    return response
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError('Unable to reach ClinicalTrials.gov. Check your internet connection and retry.', 502)
  }
}

export async function searchRegistry(condition: string, status = ''): Promise<RegistryStudy[]> {
  const endpoint = new URL('https://clinicaltrials.gov/api/v2/studies')
  endpoint.searchParams.set('query.cond', condition)
  endpoint.searchParams.set('filter.overallStatus', status || TRIAL_STATUSES.join(','))
  endpoint.searchParams.set('pageSize', '40')
  endpoint.searchParams.set('format', 'json')
  const response = await registryFetch(endpoint.toString())
  const data = await response.json() as { studies?: RegistryStudy[] }
  return data.studies || []
}

export async function getRegistryStudy(id: string): Promise<RegistryStudy> {
  return (await registryFetch(`https://clinicaltrials.gov/api/v2/studies/${id}`)).json()
}

export function formatStudy(study: RegistryStudy, profile: Profile | null, condition = '') {
  const p = study.protocolSection || {}
  const id = p.identificationModule?.nctId
  if (!id) return null
  const eligibility = p.eligibilityModule || {}
  const locations = p.contactsLocationsModule?.locations || []
  const locationText = locations.map((loc) => [loc.city, loc.state, loc.country].filter(Boolean).join(', ')).join(' · ')
  const countries = [...new Set(locations.flatMap((loc) => loc.country ? [loc.country] : []))]
  const phase = p.designModule?.phases?.join(', ') || 'Not specified'
  const match = scoreTrial({
    status: p.statusModule?.overallStatus,
    eligibilityText: eligibility.eligibilityCriteria,
    minimumAge: eligibility.minimumAge,
    maximumAge: eligibility.maximumAge,
    locationText,
    patient: { ...profile, condition: condition || profile?.condition },
  })
  const parsed = parseEligibility(eligibility.eligibilityCriteria)
  return {
    id, title: p.identificationModule?.briefTitle || id,
    officialTitle: p.identificationModule?.officialTitle,
    status: p.statusModule?.overallStatus || 'UNKNOWN', phase,
    sponsor: p.sponsorCollaboratorsModule?.leadSponsor?.name || 'See registry',
    summary: p.descriptionModule?.briefSummary || '',
    eligibility: eligibility.eligibilityCriteria || 'See official registry record.',
    inclusion: parsed.inclusion, exclusion: parsed.exclusion,
    minimumAge: eligibility.minimumAge || null, maximumAge: eligibility.maximumAge || null,
    sex: eligibility.sex || null, healthyVolunteers: eligibility.healthyVolunteers ?? null,
    location: locations[0] ? [locations[0].city, locations[0].state, locations[0].country].filter(Boolean).join(', ') : 'See registry',
    locationText, countries,
    locations: locations.map((loc) => ({
      facility: loc.facility || '', city: loc.city || '', state: loc.state || '', country: loc.country || '',
      status: loc.status || '', phone: loc.contacts?.[0]?.phone || '', email: loc.contacts?.[0]?.email || '',
    })),
    contacts: p.contactsLocationsModule?.centralContacts || [],
    url: `https://clinicaltrials.gov/study/${id}`, ...match,
  }
}
