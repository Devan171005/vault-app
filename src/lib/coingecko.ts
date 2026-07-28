import type { PriceMap } from './types';

const BASE = 'https://api.coingecko.com/api/v3/simple/price';
const TIMEOUT_MS = 12_000;

export class PriceFetchError extends Error {
  constructor(
    message: string,
    readonly kind: 'network' | 'rate-limit' | 'parse' | 'http',
    readonly status?: number,
  ) {
    super(message);
    this.name = 'PriceFetchError';
  }
}

function withTimeout(ms: number): { signal: AbortSignal; cancel: () => void } {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  return { signal: ctrl.signal, cancel: () => clearTimeout(id) };
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

// Fetch live USD prices + 24h change for a batch of CoinGecko coin ids.
// Single request — all ids are batched into one query string.
// Returns only the ids we actually got valid data for; callers should
// retain previously-known prices for any ids missing from the response
// rather than blanking them to $0.00.
export async function fetchPrices(ids: string[]): Promise<PriceMap> {
  if (ids.length === 0) return {};
  const url = `${BASE}?ids=${encodeURIComponent(ids.join(','))}&vs_currencies=usd&include_24hr_change=true`;

  const { signal, cancel } = withTimeout(TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { accept: 'application/json' },
      signal,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') {
      throw new PriceFetchError('Request timed out', 'network');
    }
    throw new PriceFetchError(
      'Network error — check your connection',
      'network',
    );
  } finally {
    cancel();
  }

  if (res.status === 429) {
    throw new PriceFetchError('Rate limited by CoinGecko', 'rate-limit', 429);
  }
  if (!res.ok) {
    throw new PriceFetchError(`CoinGecko error ${res.status}`, 'http', res.status);
  }

  let json: unknown;
  try {
    json = await res.json();
  } catch {
    throw new PriceFetchError('Bad response from CoinGecko', 'parse');
  }

  const out: PriceMap = {};
  if (json && typeof json === 'object' && !Array.isArray(json)) {
    const obj = json as Record<string, unknown>;
    for (const id of ids) {
      const row = obj[id];
      if (row && typeof row === 'object' && !Array.isArray(row)) {
        const r = row as Record<string, unknown>;
        const usd = r.usd;
        const change = r.usd_24h_change;
        if (isFiniteNumber(usd)) {
          out[id] = {
            usd,
            usd24hChange: isFiniteNumber(change) ? change : 0,
          };
        }
      }
    }
  }
  return out;
}
