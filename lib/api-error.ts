import { NextResponse } from 'next/server'

export class ApiError extends Error {
  constructor(message: string, public status = 400) { super(message) }
}

export async function readBody(request: Request): Promise<Record<string, unknown>> {
  const origin = request.headers.get('origin')
  if (origin && ![new URL(request.url).origin, process.env.BETTER_AUTH_URL].includes(origin)) {
    throw new ApiError('Request origin is not allowed.', 403)
  }
  try {
    const body = await request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error()
    return body
  } catch { throw new ApiError('A valid JSON object is required.') }
}

export function apiError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status })
  }
  console.error('ClinAgent request failed:', error instanceof Error ? error.message : 'Unknown error')
  return NextResponse.json({ error: 'The service could not complete this request. Please try again.' }, { status: 503 })
}
