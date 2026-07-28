import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, Check, Plus } from 'lucide-react';
import TokenIcon from './TokenIcon';
import { searchTokens, type TokenMeta } from '@/lib/tokens';
import type { Holding } from '@/lib/types';

interface Props {
  open: boolean;
  holdings: Holding[];
  onAdd: (tokenId: string, quantity: number) => void;
  onClose: () => void;
}

const MAX_QTY = 1_000_000_000; // sane upper bound to reject absurd typos

// Sanitize raw input into a finite, positive number. Returns null when the
// input is empty, non-numeric, negative, zero, or absurdly large.
function parseQuantity(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Reject anything that isn't digits / single dot (no "1e3", "1,2", "1-2")
  if (!/^\d*\.?\d+$/.test(trimmed)) return null;
  const n = parseFloat(trimmed);
  if (!Number.isFinite(n) || n <= 0 || n > MAX_QTY) return null;
  // Reject trailing-only dot noise like "000" leading zeros edge cases are fine
  return n;
}

export default function AddAssetModal({ open, holdings, onAdd, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<TokenMeta | null>(null);
  const [qty, setQty] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const heldIds = useMemo(() => new Set(holdings.map((h) => h.id)), [holdings]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(null);
      setQty('');
      setError('');
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const results = searchTokens(query);

  function submit() {
    if (!selected) {
      setError('Select a token first');
      return;
    }
    const n = parseQuantity(qty);
    if (n === null) {
      setError('Enter a quantity greater than 0');
      return;
    }
    onAdd(selected.id, n);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md animate-fade-in"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md animate-slide-up rounded-t-3xl border border-white/10 bg-[#0a0a0b] p-5 shadow-2xl sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Add Asset</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-white/50 transition hover:bg-white/5 hover:text-white active:scale-90"
          >
            <X size={18} />
          </button>
        </div>

        {!selected ? (
          <>
            <div className="relative mb-3">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40"
              />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Bitcoin, ETH, SOL…"
                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-3 text-sm text-white placeholder-white/30 outline-none transition focus:border-emerald-400/50 focus:bg-white/[0.07]"
              />
            </div>

            <div className="max-h-[50vh] space-y-1 overflow-y-auto pr-1">
              {results.length === 0 && (
                <p className="py-8 text-center text-sm text-white/40">
                  No tokens match “{query}”.
                </p>
              )}
              {results.map((t) => {
                const held = heldIds.has(t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => !held && setSelected(t)}
                    disabled={held}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition enabled:hover:bg-white/5 enabled:active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <TokenIcon tokenId={t.id} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-white">{t.name}</div>
                      <div className="text-xs uppercase tracking-wide text-white/50">{t.symbol}</div>
                    </div>
                    {held ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
                        <Check size={13} /> Added
                      </span>
                    ) : (
                      <Plus size={16} className="text-white/40" />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="animate-fade-in">
            <button
              onClick={() => setSelected(null)}
              className="mb-4 flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2 pr-3 transition hover:bg-white/10 active:scale-[0.99]"
            >
              <TokenIcon tokenId={selected.id} size={32} />
              <div className="text-left">
                <div className="text-sm font-medium text-white">{selected.name}</div>
                <div className="text-xs uppercase tracking-wide text-white/50">{selected.symbol}</div>
              </div>
              <span className="ml-auto text-xs font-medium text-emerald-400">Selected</span>
            </button>

            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
              Quantity held
            </label>
            <input
              autoFocus
              value={qty}
              inputMode="decimal"
              onChange={(e) => {
                setQty(e.target.value);
                setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="0.00"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-3.5 font-mono text-lg text-white placeholder-white/25 outline-none transition focus:border-emerald-400/50 focus:bg-white/[0.07]"
            />
            {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

            <button
              onClick={submit}
              className="mt-4 w-full rounded-xl bg-emerald-500 py-3.5 font-semibold text-black transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              Add to Portfolio
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
