export interface RateLimitPolicy {
  keyPrefix: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export const RATE_LIMIT_POLICIES = {
  login: { keyPrefix: 'rl:login', limit: 5, windowMs: 15 * 60 * 1000 },
  rsvp: { keyPrefix: 'rl:rsvp', limit: 10, windowMs: 10 * 60 * 1000 },
  songs: { keyPrefix: 'rl:songs', limit: 10, windowMs: 10 * 60 * 1000 },
  guestbook: { keyPrefix: 'rl:guestbook', limit: 5, windowMs: 15 * 60 * 1000 },
  uploadSignGuest: { keyPrefix: 'rl:upload-guest', limit: 15, windowMs: 10 * 60 * 1000 },
  uploadSignAdmin: { keyPrefix: 'rl:upload-admin', limit: 60, windowMs: 10 * 60 * 1000 },
} as const satisfies Record<string, RateLimitPolicy>;

const memoryBuckets = new Map<string, number[]>();

export function resetRateLimitStoreForTests(): void {
  memoryBuckets.clear();
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return headers.get('x-real-ip')?.trim() || '127.0.0.1';
}

/**
 * In-memory sliding window (dev/tests) with optional Upstash Redis REST backend in production.
 */
export async function checkRateLimit(
  policy: RateLimitPolicy,
  identifier: string,
  now = Date.now()
): Promise<RateLimitResult> {
  const bucketKey = `${policy.keyPrefix}:${identifier}`;
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    try {
      const windowSec = Math.ceil(policy.windowMs / 1000);
      const res = await fetch(`${upstashUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', bucketKey],
          ['EXPIRE', bucketKey, windowSec, 'NX'],
        ]),
      });
      if (res.ok) {
        const data = (await res.json()) as Array<{ result?: number }>;
        const count = Number(data[0]?.result ?? 1);
        return {
          allowed: count <= policy.limit,
          remaining: Math.max(0, policy.limit - count),
          resetAt: now + policy.windowMs,
        };
      }
    } catch {
      // Safe fallback to in-memory store if Redis is unreachable
    }
  }

  const windowStart = now - policy.windowMs;
  const timestamps = (memoryBuckets.get(bucketKey) ?? []).filter((ts) => ts > windowStart);

  if (timestamps.length >= policy.limit) {
    const oldest = timestamps[0] ?? now;
    memoryBuckets.set(bucketKey, timestamps);
    return {
      allowed: false,
      remaining: 0,
      resetAt: oldest + policy.windowMs,
    };
  }

  timestamps.push(now);
  memoryBuckets.set(bucketKey, timestamps);

  return {
    allowed: true,
    remaining: Math.max(0, policy.limit - timestamps.length),
    resetAt: now + policy.windowMs,
  };
}
