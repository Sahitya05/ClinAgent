import { NextResponse } from 'next/server'
import { getAuthContext } from '@/lib/session'
import { ApiError, apiError } from '@/lib/api-error'
import { matchingContext } from '@/lib/matching-context'
import { formatStudy, getRegistryStudy, MATCH_DISCLAIMER } from '@/lib/registry'

export async function GET(request: Request, context: { params: Promise<{ nctId: string }> }) {
  try {
    const auth = await getAuthContext()
    if (!auth) throw new ApiError('Please sign in.', 401)
    const { nctId } = await context.params
    const id = nctId.trim().toUpperCase()
    if (!/^NCT\d{8}$/.test(id)) throw new ApiError('Invalid NCT identifier.')
    const patient = await matchingContext(auth, new URL(request.url).searchParams.get('patientId'))
    const study = formatStudy(await getRegistryStudy(id), patient.profile)
    return NextResponse.json({ study, disclaimer: MATCH_DISCLAIMER, patientName: patient.user.name })
  } catch (error) { return apiError(error) }
}
