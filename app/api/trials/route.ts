import { NextResponse } from 'next/server'
import { getAuthContext } from '@/lib/session'
import { ApiError, apiError } from '@/lib/api-error'
import { matchingContext } from '@/lib/matching-context'
import { formatStudy, MATCH_DISCLAIMER, searchRegistry, TRIAL_STATUSES } from '@/lib/registry'

export async function GET(request: Request) {
  try {
    const auth = await getAuthContext()
    if (!auth) throw new ApiError('Please sign in.', 401)
    const params = new URL(request.url).searchParams
    const context = await matchingContext(auth, params.get('patientId'))
    const condition = (params.get('condition') || context.profile?.condition || '').trim().slice(0, 160)
    const status = params.get('status')?.trim().toUpperCase() || ''
    const phase = params.get('phase')?.trim().toLowerCase().replace(/\s/g, '') || ''
    const location = params.get('location')?.trim().toLowerCase() || ''
    if (status && !TRIAL_STATUSES.includes(status)) throw new ApiError('Invalid recruitment status.')
    if (!condition) return NextResponse.json({ studies: [], disclaimer: MATCH_DISCLAIMER })
    const records = await searchRegistry(condition, status)
    const studies = records.map((record) => formatStudy(record, context.profile, condition))
      .filter((study) => study !== null)
      .filter((study) => (!phase || study.phase.toLowerCase().replace(/\s/g, '').includes(phase)) &&
        (!location || study.locationText.toLowerCase().includes(location)))
      .sort((a, b) => b.matchScore - a.matchScore)
    return NextResponse.json({ studies, disclaimer: MATCH_DISCLAIMER, limit: 40, patientId: context.patientId })
  } catch (error) { return apiError(error) }
}
