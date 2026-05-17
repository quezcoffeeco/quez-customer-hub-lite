import type { OfferState } from '../types';

const KEY_REVEALED_AT = 'quez_offer_revealed_at';
const KEY_USED = 'quez_offer_used';
const KEY_CODE = 'quez_offer_code';

const REVEAL_WINDOW_MS = 24 * 60 * 60 * 1000; // 24h after reveal

export function getOfferState(): OfferState {
  if (localStorage.getItem(KEY_USED)) return 'expired';

  const revealedAtStr = localStorage.getItem(KEY_REVEALED_AT);
  if (revealedAtStr) {
    if (Date.now() - Number(revealedAtStr) > REVEAL_WINDOW_MS) return 'expired';
    return 'revealed';
  }

  return 'fresh';
}

export function reveal(): void {
  localStorage.setItem(KEY_REVEALED_AT, String(Date.now()));
}

export function markUsed(): void {
  localStorage.setItem(KEY_USED, String(Date.now()));
}

export function getRevealMsRemaining(): number {
  const s = localStorage.getItem(KEY_REVEALED_AT);
  if (!s) return 0;
  return Math.max(0, REVEAL_WINDOW_MS - (Date.now() - Number(s)));
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `QZ-${code}`;
}

export function getOfferCode(): string {
  let code = localStorage.getItem(KEY_CODE);
  if (!code) {
    code = generateCode();
    localStorage.setItem(KEY_CODE, code);
  }
  return code;
}

export function resetOfferState(): void {
  localStorage.removeItem(KEY_REVEALED_AT);
  localStorage.removeItem(KEY_USED);
  localStorage.removeItem(KEY_CODE);
}

export type ExpirationReason = 'used' | 'timed-out' | 'none';

export function getExpirationReason(): ExpirationReason {
  if (localStorage.getItem(KEY_USED)) return 'used';
  const revealedAtStr = localStorage.getItem(KEY_REVEALED_AT);
  if (revealedAtStr && Date.now() - Number(revealedAtStr) > REVEAL_WINDOW_MS) {
    return 'timed-out';
  }
  return 'none';
}
