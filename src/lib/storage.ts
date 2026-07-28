import type { Holding } from './types';

const KEY = 'vault.holdings.v1';
const PRO_KEY = 'vault.pro.v1';
const TRIAL_KEY = 'vault.trial.v1';

// Defensive load: malformed data (truncated JSON, schema drift, corrupted
// entries) is silently dropped so a bad localStorage blob can never crash
// the app on startup.
export function loadHoldings(): Holding[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((h): Holding | null => {
        if (!h || typeof h !== 'object') return null;
        const obj = h as Record<string, unknown>;
        if (typeof obj.id !== 'string' || !obj.id) return null;
        const qty = Number(obj.quantity);
        if (!Number.isFinite(qty) || qty <= 0) return null;
        const addedAt =
          typeof obj.addedAt === 'number' && Number.isFinite(obj.addedAt)
            ? obj.addedAt
            : Date.now();
        return { id: obj.id, quantity: qty, addedAt };
      })
      .filter((h): h is Holding => h !== null);
  } catch {
    return [];
  }
}

export function saveHoldings(holdings: Holding[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(holdings));
  } catch {
    /* ignore quota / privacy-mode errors */
  }
}

export function loadProStatus(): boolean {
  try {
    return localStorage.getItem(PRO_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveProStatus(isPro: boolean): void {
  try {
    localStorage.setItem(PRO_KEY, isPro ? 'true' : 'false');
  } catch {
    /* ignore */
  }
}

export function loadTrialStartedAt(): number | null {
  try {
    const raw = localStorage.getItem(TRIAL_KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

export function saveTrialStartedAt(ts: number): void {
  try {
    localStorage.setItem(TRIAL_KEY, String(ts));
  } catch {
    /* ignore */
  }
}

export function clearAppData(): void {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(PRO_KEY);
    localStorage.removeItem(TRIAL_KEY);
    localStorage.removeItem('vault.widget.v1');
  } catch {
    /* ignore */
  }
}
