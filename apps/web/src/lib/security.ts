/**
 * Client-side security helpers for Vyapro
 * - Hash local PINs using WebCrypto SHA-256 (never store plaintext PINs in localStorage)
 * - Neutralize CSV formula injection (Excel/Sheets cells starting with = + - @)
 */

export async function hashSecret(value: string): Promise<string> {
  if (!value) return '';
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    return '';
  }
  const data = new TextEncoder().encode(`vyapro_pin_v1:${value}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifySecret(input: string, storedHash: string): Promise<boolean> {
  if (!storedHash) return true;
  if (!input) return false;
  const inputHash = await hashSecret(input);
  return inputHash === storedHash;
}

/** Prevent CSV/Excel formula injection (OWASP recommendation) */
export function sanitizeCsvCell(raw: string | number): string {
  const str = String(raw ?? '');
  const trimmed = str.replace(/"/g, '""');
  const needsPrefix = /^[=+\-@\t\r]/.test(trimmed);
  const safe = needsPrefix ? `'${trimmed}` : trimmed;
  return `"${safe}"`;
}
