import { createHmac, timingSafeEqual } from 'node:crypto';

function getQrSecret(): string {
  const secret = process.env.QR_SIGNING_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('QR_SIGNING_SECRET debe configurarse en producción (mínimo 16 caracteres).');
  }
  return 'dev-only-invitapp-qr-signing-secret';
}

function computeSignature(eventId: string, guestToken: string): string {
  return createHmac('sha256', getQrSecret())
    .update(`${eventId}:${guestToken}`)
    .digest('hex')
    .slice(0, 24);
}

/**
 * Genera un token QR compacto y firmado con HMAC-SHA256:
 * formato: v1.<eventId>.<guestToken>.<signature24>
 */
export function signGuestQrToken(eventId: string, guestToken: string): string {
  const sig = computeSignature(eventId, guestToken);
  return `v1.${eventId}.${guestToken}.${sig}`;
}

export interface VerifiedQrPayload {
  eventId: string;
  guestToken: string;
}

export function verifyGuestQrToken(qrToken: string): VerifiedQrPayload | null {
  const parts = qrToken.trim().split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    return null;
  }

  const [, eventId, guestToken, providedSig] = parts;
  if (!eventId || !guestToken || !providedSig) {
    return null;
  }

  const expectedSig = computeSignature(eventId, guestToken);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  return { eventId, guestToken };
}
