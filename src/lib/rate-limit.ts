type Bucket = {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

interface RateLimitOptions {
  windowMs: number
  maxRequests: number
}

export function checkRateLimit(key: string, options: RateLimitOptions) {
  const now = Date.now()
  const existing = buckets.get(key)

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + options.windowMs })
    return {
      limited: false as const,
      remaining: options.maxRequests - 1,
      resetAt: now + options.windowMs,
    }
  }

  if (existing.count >= options.maxRequests) {
    return {
      limited: true as const,
      remaining: 0,
      resetAt: existing.resetAt,
    }
  }

  existing.count += 1
  buckets.set(key, existing)

  return {
    limited: false as const,
    remaining: options.maxRequests - existing.count,
    resetAt: existing.resetAt,
  }
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) {
    return forwardedFor.split(',')[0]?.trim() || 'unknown'
  }

  const realIp = request.headers.get('x-real-ip')
  if (realIp) return realIp.trim()

  return 'unknown'
}
