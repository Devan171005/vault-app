import { Trash2, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import TokenIcon from './TokenIcon';
import { TOKEN_MAP } from '@/lib/tokens';
import { formatPrice, formatUsdCompact, formatQuantity, formatPercent } from '@/lib/format';
import type { Holding, PriceData } from '@/lib/types';

interface Props {
  holding: Holding;
  price?: PriceData;
  loading?: boolean;
  onRemove: (id: string) => void;
}

export default function AssetCard({ holding, price, loading, onRemove }: Props) {
  const meta = TOKEN_MAP[holding.id];
  const name = meta?.name ?? holding.id;
  const symbol = meta?.symbol ?? '';
  const hasPrice = !!price && Number.isFinite(price.usd);
  const usd = price?.usd ?? 0;
  const change = price?.usd24hChange ?? 0;
  const value = hasPrice ? usd * holding.quantity : 0;
  const up = change > 0;
  const flat = change === 0;
  const changeColor = flat
    ? 'text-white/50'
    : up
      ? 'text-emerald-400'
      : 'text-red-400';
  const ChangeIcon = flat ? Minus : up ? TrendingUp : TrendingDown;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-all duration-300 hover:border-white/20 hover:bg-white/[0.06] active:scale-[0.99]">
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 w-0.5 ${
          flat ? 'bg-white/20' : up ? 'bg-emerald-400' : 'bg-red-400'
        }`}
      />
      <div className="flex items-center gap-3">
        <TokenIcon tokenId={holding.id} size={44} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-semibold text-white">{name}</div>
              <div className="text-xs font-medium uppercase tracking-wide text-white/50">
                {symbol}
              </div>
            </div>
            <div className="flex flex-none flex-col items-end">
              {hasPrice ? (
                <div className="font-mono font-semibold tabular-nums text-white">
                  {formatUsdCompact(value)}
                </div>
              ) : loading ? (
                <div className="skeleton h-4 w-16 rounded" />
              ) : (
                <div className="font-mono text-sm text-white/40">—</div>
              )}
              {hasPrice ? (
                <div className={`flex items-center justify-end gap-0.5 font-mono text-xs font-medium tabular-nums ${changeColor}`}>
                  <ChangeIcon size={11} />
                  {formatPercent(change)}
                </div>
              ) : (
                <div className="mt-1 h-3 w-10" />
              )}
            </div>
          </div>
        </div>
        <button
          onClick={() => onRemove(holding.id)}
          aria-label={`Remove ${name}`}
          className="flex-none rounded-full p-2 text-white/40 transition hover:bg-red-500/10 hover:text-red-400 active:scale-90"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
        <div className="min-w-0 truncate text-white/50">
          <span className="font-mono font-medium tabular-nums text-white/80">
            {formatQuantity(holding.quantity)}
          </span>{' '}
          {symbol}
        </div>
        <div className="flex-none pl-2 text-white/50">
          @{' '}
          {hasPrice ? (
            <span className="font-mono font-medium tabular-nums text-white/80">
              {formatPrice(usd)}
            </span>
          ) : loading ? (
            <span className="skeleton inline-block h-3 w-12 rounded align-middle" />
          ) : (
            <span className="text-white/40">—</span>
          )}
        </div>
      </div>
    </article>
  );
}
