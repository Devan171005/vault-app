import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, ShieldCheck, AlertCircle, LayoutGrid } from 'lucide-react';
import PortfolioHeader from '@/components/PortfolioHeader';
import AssetCard from '@/components/AssetCard';
import AddAssetModal from '@/components/AddAssetModal';
import WidgetsModal from '@/components/WidgetsModal';
import EmptyState from '@/components/EmptyState';
import OnboardingPaywall, { type Plan } from '@/components/OnboardingPaywall';
import { fetchPrices, PriceFetchError } from '@/lib/coingecko';
import {
  loadHoldings,
  saveHoldings,
  loadProStatus,
  saveProStatus,
  loadTrialStartedAt,
  saveTrialStartedAt,
} from '@/lib/storage';
import { computeSummary } from '@/lib/portfolio';
import { exportWidgetData } from '@/lib/widgetExport';
import { TOKEN_MAP } from '@/lib/tokens';
import type { Holding, PriceMap } from '@/lib/types';

const POLL_MS = 60_000;

function friendlyError(err: unknown): string {
  if (err instanceof PriceFetchError) {
    if (err.kind === 'rate-limit')
      return 'Price data is rate-limited. Showing last known prices — try again in a moment.';
    if (err.kind === 'network')
      return 'Network error — showing last known prices. Check your connection and retry.';
    return 'Could not fetch live prices. Showing last known prices.';
  }
  return 'Could not fetch live prices. Tap refresh to retry.';
}

export default function App() {
  const [holdings, setHoldings] = useState<Holding[]>(() => loadHoldings());
  const [isPro, setIsPro] = useState<boolean>(() => loadProStatus());
  const [trialStartedAt, setTrialStartedAt] = useState<number | null>(() =>
    loadTrialStartedAt(),
  );
  const [prices, setPrices] = useState<PriceMap>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  
  const toastTimer = useRef<number | null>(null);
  const reqIdRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const refresh = useCallback(async () => {
    if (holdings.length === 0) {
      setPrices({});
      setLastUpdated(null);
      setError('');
      return;
    }
    const reqId = ++reqIdRef.current;
    setLoading(true);
    setError('');

    try {
      const ids = holdings.map((h) => h.id);
      const data = await fetchPrices(ids);
      if (reqId !== reqIdRef.current) return;
      
      setPrices((prev) => ({ ...prev, ...data }));
      setLastUpdated(Date.now());
      setError('');
    } catch (e) {
      if (reqId !== reqIdRef.current) return;
      setError(friendlyError(e));
    } finally {
      if (reqId === reqIdRef.current) setLoading(false);
    }
  }, [holdings]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (holdings.length === 0) return;
    const t = window.setInterval(refresh, POLL_MS);
    return () => window.clearInterval(t);
  }, [refresh, holdings.length]);

  useEffect(() => {
    saveHoldings(holdings);
  }, [holdings]);

  useEffect(() => {
    saveProStatus(isPro);
  }, [isPro]);

  useEffect(() => {
    if (trialStartedAt !== null) saveTrialStartedAt(trialStartedAt);
  }, [trialStartedAt]);

  function addHolding(tokenId: string, quantity: number) {
    setHoldings((prev) => {
      const existing = prev.find((h) => h.id === tokenId);
      if (existing) {
        return prev.map((h) =>
          h.id === tokenId ? { ...h, quantity: h.quantity + quantity } : h,
        );
      }
      return [...prev, { id: tokenId, quantity, addedAt: Date.now() }];
    });
    showToast('Asset added to your vault');
  }

  function removeHolding(id: string) {
    setHoldings((prev) => prev.filter((h) => h.id !== id));
    showToast('Asset removed');
  }

  function startTrial(plan: Plan) {
    void plan;
    const now = Date.now();
    setIsPro(true);
    setTrialStartedAt(now);
    saveProStatus(true);
    saveTrialStartedAt(now);
    showToast('7-day free trial started — enjoy Vault Pro!');
  }

  function restorePurchases() {
    const ts = loadTrialStartedAt();
    if (ts) {
      setIsPro(true);
      saveProStatus(true);
      showToast('Purchases restored');
    } else {
      showToast('No purchases found to restore');
    }
  }

  const summary = computeSummary(holdings, prices);
  const hasHoldings = holdings.length > 0;

  // Export widget data to localStorage whenever portfolio data changes
  useEffect(() => {
    const topSymbol = summary.topHoldingId
      ? (TOKEN_MAP[summary.topHoldingId]?.symbol ?? null)
      : null;
    exportWidgetData(summary, topSymbol);
  }, [summary]);

  if (!isPro) {
    return (
      <>
        <OnboardingPaywall
          onTrial={startTrial}
          onRestore={restorePurchases}
        />
        {toast && (
          <div className="pointer-events-none fixed inset-x-0 bottom-10 z-[110] flex justify-center px-4">
            <div className="animate-slide-up rounded-full border border-white/10 bg-[#0a0a0b]/90 px-4 py-2 text-sm font-medium text-white/90 shadow-xl backdrop-blur">
              {toast}
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="mx-auto flex min-h-screen max-w-md flex-col px-4 pb-28 pt-6 sm:px-5">
        {/* Header Bar */}
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/10">
              <ShieldCheck size={18} className="text-emerald-400" />
            </div>
            <div>
              <div className="text-sm font-bold leading-tight tracking-tight">Vault</div>
              <div className="text-[10px] font-medium uppercase tracking-widest text-white/50">
                Crypto Portfolio
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setWidgetsOpen(true)}
              aria-label="Preview home screen widgets"
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/70 transition hover:border-emerald-400/40 hover:text-emerald-300 active:scale-95"
            >
              <LayoutGrid size={13} />
              Widgets
            </button>
          </div>
        </div>

        <PortfolioHeader
          totalValue={summary.totalValue}
          change24hUsd={summary.change24hUsd}
          change24hPct={summary.change24hPct}
          lastUpdated={lastUpdated}
          loading={loading}
          hasHoldings={hasHoldings}
          onRefresh={refresh}
        />

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2.5 text-xs text-red-300">
            <AlertCircle size={14} className="mt-0.5 flex-none" />
            <span>{error}</span>
          </div>
        )}

        <div className="mb-3 mt-6 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/50">
            Your Assets
          </h2>
          {hasHoldings && (
            <span className="text-xs text-white/40">{holdings.length} held</span>
          )}
        </div>

        {hasHoldings ? (
          <div className="space-y-2.5">
            {holdings.map((h, i) => (
              <div
                key={h.id}
                className="animate-card-in"
                style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}
              >
                <AssetCard
                  holding={h}
                  price={prices[h.id]}
                  loading={loading}
                  onRemove={removeHolding}
                />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState onAdd={() => setAddOpen(true)} />
        )}
      </div>

      {/* Floating Add Button */}
      <button
        onClick={() => setAddOpen(true)}
        aria-label="Add asset"
        className="fixed bottom-6 left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-emerald-500 text-black shadow-[0_10px_30px_-6px_rgba(34,197,94,0.6)] transition hover:bg-emerald-400 active:scale-90"
      >
        <Plus size={26} />
      </button>

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex justify-center px-4">
          <div className="animate-slide-up rounded-full border border-white/10 bg-[#0a0a0b]/90 px-4 py-2 text-sm font-medium text-white/90 shadow-xl backdrop-blur">
            {toast}
          </div>
        </div>
      )}

      <AddAssetModal
        open={addOpen}
        holdings={holdings}
        onAdd={addHolding}
        onClose={() => setAddOpen(false)}
      />
      <WidgetsModal
        open={widgetsOpen}
        holdings={holdings}
        prices={prices}
        summary={summary}
        loading={loading}
        onClose={() => setWidgetsOpen(false)}
      />
    </div>
  );
}