import { useEffect, useState } from 'react';
import { X, TrendingUp, TrendingDown, Minus, Sparkles } from 'lucide-react';
import TokenIcon from './TokenIcon';
import { TOKEN_MAP } from '@/lib/tokens';
import { formatUsd, formatUsdCompact, formatPercent } from '@/lib/format';
import { exportWidgetData } from '@/lib/widgetExport';
import type { Holding, PriceMap, PortfolioSummary } from '@/lib/types';

interface Props {
  open: boolean;
  holdings: Holding[];
  prices: PriceMap;
  summary: PortfolioSummary;
  loading: boolean;
  onClose: () => void;
}

type WidgetLayout = 'compact' | 'detailed';

export default function WidgetsModal({
  open,
  holdings,
  prices,
  summary,
  loading,
  onClose,
}: Props) {
  const [layout, setLayout] = useState<WidgetLayout>('detailed');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const up = summary.change24hPct > 0;
  const flat = summary.change24hPct === 0;
  const changeColor = flat ? 'text-white/70' : up ? 'text-emerald-400' : 'text-red-400';
  const ChangeIcon = flat ? Minus : up ? TrendingUp : TrendingDown;
  const topMeta = summary.topHoldingId ? TOKEN_MAP[summary.topHoldingId] : null;
  const topPrice = summary.topHoldingId ? prices[summary.topHoldingId] : undefined;

  return (
    <div className="fixed inset-0 z-[65] flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md animate-fade-in"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md animate-slide-up overflow-hidden rounded-t-3xl border border-white/10 bg-[#0a0a0b] p-5 shadow-2xl sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-white">Home Screen Widgets</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-white/50 transition hover:bg-white/5 hover:text-white active:scale-90"
          >
            <X size={18} />
          </button>
        </div>

        {/* Layout toggle */}
        <div className="mb-5 flex rounded-xl border border-white/10 bg-white/5 p-1">
          <button
            onClick={() => setLayout('compact')}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
              layout === 'compact'
                ? 'bg-white/10 text-white'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            Compact
          </button>
          <button
            onClick={() => setLayout('detailed')}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
              layout === 'detailed'
                ? 'bg-white/10 text-white'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            Detailed
          </button>
        </div>

        {/* Widget previews — wrapped so the Pro lock can overlay the whole set */}
        <div className="relative space-y-4">
          {layout === 'compact' ? (
            <CompactWidget
              summary={summary}
              changeColor={changeColor}
              ChangeIcon={ChangeIcon}
              loading={loading}
            />
          ) : (
            <DetailedWidget
              summary={summary}
              changeColor={changeColor}
              ChangeIcon={ChangeIcon}
              topMeta={topMeta}
              topPrice={topPrice}
              holdings={holdings}
              prices={prices}
              loading={loading}
            />
          )}
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-white/40">
          <Sparkles size={12} className="text-emerald-400/70" />
          Previews are simulated. Real widgets install via the iOS Home Screen.
        </p>
      </div>
    </div>
  );
}

interface WidgetProps {
  summary: PortfolioSummary;
  changeColor: string;
  ChangeIcon: typeof TrendingUp;
  loading: boolean;
}

function CompactWidget({ summary, changeColor, ChangeIcon, loading }: WidgetProps) {
  return (
    <div className="relative aspect-square w-44 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#1a1a1f] to-[#0a0a0b] p-5 shadow-xl">
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-emerald-500/15 blur-2xl" />
      <div className="relative flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/50">
        Vault
      </div>
      <div className="relative mt-3 text-xs text-white/50">Total Balance</div>
      {loading && summary.totalValue === 0 ? (
        <div className="skeleton mt-1 h-7 w-28 rounded" />
      ) : (
        <div className="relative mt-0.5 font-mono text-2xl font-bold tabular-nums text-white">
          {formatUsdCompact(summary.totalValue)}
        </div>
      )}
      <div className={`relative mt-2 flex items-center gap-1 font-mono text-xs font-medium tabular-nums ${changeColor}`}>
        <ChangeIcon size={12} />
        {formatPercent(summary.change24hPct)}
      </div>
    </div>
  );
}

interface DetailedWidgetProps extends WidgetProps {
  topMeta: { symbol: string; name: string; color: string } | null;
  topPrice?: { usd: number; usd24hChange: number };
  holdings: Holding[];
  prices: PriceMap;
}

function DetailedWidget({
  summary,
  changeColor,
  ChangeIcon,
  topMeta,
  topPrice,
  holdings,
  prices,
  loading,
}: DetailedWidgetProps) {
  return (
    <div className="relative aspect-[2/1] w-full overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#1a1a1f] to-[#0a0a0b] p-5 shadow-xl">
      <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-emerald-500/15 blur-2xl" />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-widest text-white/50">
            Vault
          </div>
          <div className="mt-2 text-xs text-white/50">Total Balance</div>
          {loading && summary.totalValue === 0 ? (
            <div className="skeleton mt-1 h-7 w-32 rounded" />
          ) : (
            <div className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-white">
              {formatUsd(summary.totalValue)}
            </div>
          )}
          <div className={`mt-1.5 flex items-center gap-1 font-mono text-xs font-medium tabular-nums ${changeColor}`}>
            <ChangeIcon size={12} />
            {formatPercent(summary.change24hPct)}
          </div>
        </div>
        {topMeta && summary.topHoldingId && (
          <div className="flex flex-col items-end">
            <TokenIcon tokenId={summary.topHoldingId} size={36} />
            <div className="mt-1.5 text-[10px] font-medium uppercase tracking-wide text-white/50">
              {topMeta.symbol}
            </div>
            <div className="font-mono text-xs font-semibold tabular-nums text-white">
              {topPrice ? formatUsdCompact(summary.topHoldingValue) : '—'}
            </div>
          </div>
        )}
      </div>
      <div className="relative mt-3 flex gap-1.5">
        {holdings.slice(0, 4).map((h) => {
          const p = prices[h.id];
          const c = p?.usd24hChange ?? 0;
          return (
            <div
              key={h.id}
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-1.5 py-1 text-center"
            >
              <div className="truncate text-[9px] uppercase tracking-wide text-white/50">
                {TOKEN_MAP[h.id]?.symbol ?? h.id}
              </div>
              <div
                className={`font-mono text-[10px] font-medium tabular-nums ${
                  c > 0 ? 'text-emerald-400' : c < 0 ? 'text-red-400' : 'text-white/60'
                }`}
              >
                {p ? formatPercent(c) : '—'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
