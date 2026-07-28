import type { Holding, PriceMap, PortfolioSummary } from './types';

// Centralized portfolio math so App and Widgets share identical numbers.
// All computations guard against missing/partial price data so a partially
// failed CoinGecko response never produces NaN or Infinity.
export function computeSummary(
  holdings: Holding[],
  prices: PriceMap,
): PortfolioSummary {
  let totalValue = 0;
  let change24hUsd = 0;
  let totalPrev = 0;
  let topHoldingId: string | null = null;
  let topHoldingValue = 0;

  for (const h of holdings) {
    const p = prices[h.id];
    if (!p || !Number.isFinite(p.usd)) continue;
    const value = p.usd * h.quantity;
    if (!Number.isFinite(value)) continue;
    totalValue += value;
    const denom = 1 + p.usd24hChange / 100;
    const prev = denom !== 0 ? p.usd / denom : p.usd;
    const prevValue = prev * h.quantity;
    if (Number.isFinite(prevValue)) {
      change24hUsd += value - prevValue;
      totalPrev += prevValue;
    }
    if (value > topHoldingValue) {
      topHoldingValue = value;
      topHoldingId = h.id;
    }
  }

  const change24hPct =
    totalPrev > 0 && Number.isFinite(change24hUsd)
      ? (change24hUsd / totalPrev) * 100
      : 0;

  return {
    totalValue,
    change24hUsd,
    change24hPct,
    topHoldingId,
    topHoldingValue,
  };
}
