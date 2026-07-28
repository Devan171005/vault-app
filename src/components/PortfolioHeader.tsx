import { RefreshCw, Wallet, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { formatUsd, formatPercent, timeAgo } from '@/lib/format';
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber';

interface Props {
  totalValue: number;
  change24hUsd: number;
  change24hPct: number;
  lastUpdated: number | null;
  loading: boolean;
  hasHoldings: boolean;
  onRefresh: () => void;
}

export default function PortfolioHeader({
  totalValue,
  change24hUsd,
  change24hPct,
  lastUpdated,
  loading,
  hasHoldings,
  onRefresh,
}: Props) {
  const animated = useAnimatedNumber(totalValue);
  const up = change24hPct > 0;
  const flat = change24hPct === 0;
  const changeColor = flat ? 'text-white/60' : up ? 'text-emerald-400' : 'text-red-400';
  const ChangeIcon = flat ? Minus : up ? TrendingUp : TrendingDown;

  return (
    <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-6 shadow-[0_20px_60px_-30px_rgba(34,197,94,0.25)]">
      <div className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-emerald-500/5 blur-3xl" />

      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-white/60">
          <Wallet size={16} className="text-emerald-400" />
          Total Portfolio Value
        </div>
        <button
          onClick={onRefresh}
          disabled={loading || !hasHoldings}
          aria-label="Refresh prices"
          className="group flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/70 transition hover:border-emerald-400/40 hover:text-emerald-300 active:scale-95 disabled:opacity-40"
        >
          <RefreshCw
            size={13}
            className={loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}
          />
          {loading ? 'Updating' : 'Refresh'}
        </button>
      </div>

      <div className="relative mt-3">
        <div className="font-mono text-4xl font-bold tracking-tight text-white tabular-nums sm:text-5xl">
          {formatUsd(animated)}
        </div>
      </div>

      <div className="relative mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {hasHoldings ? (
          <>
            <span className={`flex items-center gap-1 font-mono text-base font-semibold tabular-nums ${changeColor}`}>
              <ChangeIcon size={16} />
              {up ? '+' : flat ? '' : '−'}
              {formatUsd(Math.abs(change24hUsd))}
            </span>
            <span className={`font-mono text-sm font-medium tabular-nums ${changeColor}`}>
              {formatPercent(change24hPct)}
            </span>
            <span className="text-xs text-white/50">
              {lastUpdated ? `updated ${timeAgo(lastUpdated)}` : '24h change'}
            </span>
          </>
        ) : (
          <span className="text-sm text-white/50">Add an asset to see live changes</span>
        )}
      </div>
    </header>
  );
}
