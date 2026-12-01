const windows = new Map<string, number[]>()

/** Simple in-memory sliding window. Fine for a local/college demo. */
export function rateLimit(key: string, limit = 12, windowMs = 60_000): boolean {
  const now = Date.now()
  const stamps = (windows.get(key) ?? []).filter((t) => now - t < windowMs)
  if (stamps.length >= limit) {
    windows.set(key, stamps)
    return false
  }
  stamps.push(now)
  windows.set(key, stamps)
  return true
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') || 'local'
}
