import { randomBytes } from 'crypto';

const RANDOM_BYTES = 8;
const SEP = '-';

/**
 * Generate a self-expiring token of the form:
 *   <expiryMs in base36>-<randomHex>
 * @param ttlSec Time-to-live in seconds
 */
export function createExpiringToken(ttlSec = 1000): string {
  const expiresMs = Date.now() + ttlSec * 1000;
  const expiresEnc = expiresMs.toString(36);
  const randomHex = randomBytes(RANDOM_BYTES).toString('hex');
  return `${expiresEnc}${SEP}${randomHex}`;
}

/**
 * Parse out the expiry timestamp (in ms since epoch) from a token.
 * @throws if token format is invalid or expiry part is not a base-36 number
 */
export function parseTokenExpiry(token: string): boolean {
  const [expiresEnc] = token.split(SEP);
  if (!expiresEnc) {
    return false;
  }
  const expiresMs = parseInt(expiresEnc, 36);
  if (Number.isNaN(expiresMs)) {
    return false;
  }
  return Date.now() < expiresMs;
}
