export interface TokenMeta {
  id: string; // CoinGecko coin id
  symbol: string;
  name: string;
  color: string; // brand accent for the icon disc
}

// Curated, searchable token catalog. CoinGecko ids verified against
// https://api.coingecko.com/api/v3/simple/price?ids=...
export const TOKEN_CATALOG: TokenMeta[] = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', color: '#f7931a' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', color: '#627eea' },
  { id: 'solana', symbol: 'SOL', name: 'Solana', color: '#14f195' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB', color: '#f3ba2f' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP', color: '#23292f' },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano', color: '#0033ad' },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin', color: '#c2a633' },
  { id: 'avalanche-2', symbol: 'AVAX', name: 'Avalanche', color: '#e84142' },
  { id: 'polkadot', symbol: 'DOT', name: 'Polkadot', color: '#e6007a' },
  { id: 'chainlink', symbol: 'LINK', name: 'Chainlink', color: '#2a5ada' },
  { id: 'matic-network', symbol: 'MATIC', name: 'Polygon', color: '#8247e5' },
  { id: 'litecoin', symbol: 'LTC', name: 'Litecoin', color: '#345d9d' },
  { id: 'uniswap', symbol: 'UNI', name: 'Uniswap', color: '#ff007a' },
  { id: 'stellar', symbol: 'XLM', name: 'Stellar', color: '#14b6e7' },
  { id: 'cosmos', symbol: 'ATOM', name: 'Cosmos', color: '#2e3148' },
  { id: 'tron', symbol: 'TRX', name: 'TRON', color: '#ff060a' },
  { id: 'shiba-inu', symbol: 'SHIB', name: 'Shiba Inu', color: '#f00500' },
  { id: 'filecoin', symbol: 'FIL', name: 'Filecoin', color: '#0090ff' },
  { id: 'aptos', symbol: 'APT', name: 'Aptos', color: '#1c1c1c' },
  { id: 'near', symbol: 'NEAR', name: 'NEAR', color: '#00ec97' },
];

export const TOKEN_MAP: Record<string, TokenMeta> = Object.fromEntries(
  TOKEN_CATALOG.map((t) => [t.id, t]),
);

export function searchTokens(query: string): TokenMeta[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOKEN_CATALOG;
  return TOKEN_CATALOG.filter(
    (t) =>
      t.name.toLowerCase().includes(q) || t.symbol.toLowerCase().includes(q),
  );
}
