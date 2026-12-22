import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function hashAdminPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyScryptHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const expected = Buffer.from(expectedHex, 'hex');
  const actual = scryptSync(password, salt, expected.length);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const configuredEmail = process.env.ADMIN_EMAIL ?? (process.env.NODE_ENV !== 'production' ? 'admin@invitapp.local' : '');
  const configuredHash = process.env.ADMIN_PASSWORD_HASH ?? '';

  if (!configuredEmail) return false;
  if (email.trim().toLowerCase() !== configuredEmail.trim().toLowerCase()) {
    return false;
  }

  if (configuredHash) {
    return verifyScryptHash(password, configuredHash);
  }

  if (process.env.NODE_ENV !== 'production') {
    const devPassword = process.env.ADMIN_DEV_PASSWORD ?? 'admin1234';
    return password === devPassword;
  }

  return false;
}
