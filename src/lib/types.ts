export interface Holding {
  id: string; // CoinGecko coin id
  quantity: number;
  addedAt: number;
}

export interface PriceData {
  usd: number;
  usd24hChange: number; // percentage, e.g. 2.34
}

export type PriceMap = Record<string, PriceData>;

export interface PortfolioSummary {
  totalValue: number;
  change24hUsd: number;
  change24hPct: number;
  topHoldingId: string | null;
  topHoldingValue: number;
}

export type ErrorKind = 'network' | 'rate-limit' | 'parse' | 'http' | 'empty';

export interface PortfolioError {
  kind: ErrorKind;
  message: string;
}
