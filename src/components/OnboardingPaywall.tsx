import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  LayoutGrid,
  EyeOff,
  Check,
  ChevronRight,
  Zap,
} from 'lucide-react';

export type Plan = 'yearly' | 'monthly';

interface Props {
  onTrial: (plan: Plan) => void;
  onRestore: () => void;
}

interface CarouselStep {
  icon: typeof ShieldCheck;
  title: string;
  body: string;
  accent: string;
}

const STEPS: CarouselStep[] = [
  {
    icon: ShieldCheck,
    title: 'Track Your Portfolio Privately',
    body: 'Add Bitcoin, Ethereum, Solana and more. Your holdings stay on your device — no account, no tracking.',
    accent: '#22c55e',
  },
  {
    icon: LayoutGrid,
    title: 'Live iOS Home Screen Widgets',
    body: 'Glance at your total balance and 24h change right from your home screen, updated in real time.',
    accent: '#3b82f6',
  },
  {
    icon: EyeOff,
    title: 'Zero Ads & Zero Data Tracking',
    body: 'No ads, no analytics, no selling your data. Just a clean, fast portfolio tracker that respects you.',
    accent: '#f59e0b',
  },
];

const PERKS = [
  'Unlimited asset tracking',
  'Live iOS home screen widgets',
  'Zero ads & zero tracking',
];

export default function OnboardingPaywall({ onTrial, onRestore }: Props) {
  const [step, setStep] = useState(0); // 0..2 carousel, 3 = paywall
  const [plan, setPlan] = useState<Plan>('yearly');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const isPaywall = step >= STEPS.length;
  const current = STEPS[Math.min(step, STEPS.length - 1)];
  const Icon = current.icon;

  function next() {
    setStep((s) => Math.min(s + 1, STEPS.length));
  }

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black">
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full blur-3xl transition-colors duration-700"
        style={{ background: `${current.accent}22` }}
      />

      {/* Brand */}
      <div className="relative flex items-center justify-between px-5 pt-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
            <ShieldCheck size={18} className="text-emerald-400" />
          </div>
          <span className="text-sm font-bold tracking-tight text-white">Vault</span>
        </div>
        {/* Progress dots */}
        <div className="flex items-center gap-1.5">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isPaywall
                  ? 'w-1.5 bg-white/20'
                  : i === step
                    ? 'w-6 bg-emerald-400'
                    : i < step
                      ? 'w-1.5 bg-emerald-400/50'
                      : 'w-1.5 bg-white/20'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Carousel / Paywall body */}
      <div className="relative flex flex-1 flex-col overflow-y-auto px-5 pb-6 pt-4">
        {!isPaywall ? (
          <div key={step} className="flex flex-1 flex-col animate-fade-in">
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div
                className="mb-7 flex h-24 w-24 items-center justify-center rounded-3xl border"
                style={{
                  borderColor: `${current.accent}40`,
                  background: `${current.accent}12`,
                  boxShadow: `0 20px 60px -20px ${current.accent}66`,
                }}
              >
                <Icon size={42} style={{ color: current.accent }} />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {current.title}
              </h1>
              <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-white/60">
                {current.body}
              </p>
            </div>

            <button
              onClick={next}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-white py-4 text-base font-semibold text-black transition hover:bg-white/90 active:scale-[0.98]"
            >
              {step < STEPS.length - 1 ? 'Continue' : 'See Plans'}
              <ChevronRight size={18} />
            </button>
            {step > 0 && (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="mt-3 text-sm font-medium text-white/40 transition hover:text-white/70"
              >
                Back
              </button>
            )}
          </div>
        ) : (
          <div key="paywall" className="flex flex-1 flex-col animate-fade-in">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/10">
                <Zap size={28} className="fill-emerald-400 text-emerald-400" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Start 7-Day Free Trial
              </h1>
              <p className="mt-2 max-w-xs text-sm text-white/60">
                Unlock the full Vault experience. No charge today.
              </p>
            </div>

            {/* Perks */}
            <ul className="mt-6 space-y-2.5">
              {PERKS.map((p) => (
                <li key={p} className="flex items-center gap-2.5 text-sm text-white/80">
                  <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-500/15">
                    <Check size={12} className="text-emerald-400" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>

            {/* Plan selector */}
            <div className="mt-6 space-y-2.5">
              <PlanOption
                selected={plan === 'yearly'}
                onSelect={() => setPlan('yearly')}
                badge="Save 37%"
                title="Yearly Access"
                price="£29.99"
                period="/ year"
                sub="£2.50/mo equivalent"
                trial
              />
              <PlanOption
                selected={plan === 'monthly'}
                onSelect={() => setPlan('monthly')}
                title="Monthly Access"
                price="£3.99"
                period="/ month"
                sub="7 days free, then £3.99/mo"
                trial
              />
            </div>

            {/* CTA */}
            <button
              onClick={() => onTrial(plan)}
              className="mt-6 w-full rounded-2xl bg-emerald-500 py-4 text-base font-semibold text-black transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              Start 7-Day Free Trial
            </button>
            <p className="mt-3 text-center text-xs leading-relaxed text-white/40">
              Cancel anytime in Apple ID Settings at least 24h before trial ends. £0 today.
            </p>

            {/* Footer links */}
            <div className="mt-4 flex items-center justify-center gap-4 text-xs font-medium text-white/40">
              <button
                onClick={onRestore}
                className="transition hover:text-white/70"
              >
                Restore Purchases
              </button>
              <span className="text-white/20">·</span>
              <button className="transition hover:text-white/70">Terms of Service</button>
              <span className="text-white/20">·</span>
              <button className="transition hover:text-white/70">Privacy Policy</button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

interface PlanOptionProps {
  selected: boolean;
  onSelect: () => void;
  title: string;
  price: string;
  period: string;
  sub: string;
  badge?: string;
  trial?: boolean;
}

function PlanOption({
  selected,
  onSelect,
  title,
  price,
  period,
  sub,
  badge,
}: PlanOptionProps) {
  return (
    <button
      onClick={onSelect}
      className={`relative flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition active:scale-[0.99] ${
        selected
          ? 'border-emerald-400/60 bg-emerald-500/[0.07]'
          : 'border-white/10 bg-white/[0.03] hover:border-white/20'
      }`}
    >
      <span
        className={`flex h-5 w-5 flex-none items-center justify-center rounded-full border transition ${
          selected ? 'border-emerald-400 bg-emerald-400' : 'border-white/30'
        }`}
      >
        {selected && <Check size={12} className="text-black" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-white">{title}</span>
          {badge && (
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
              {badge}
            </span>
          )}
        </div>
        <div className="mt-0.5 text-xs text-white/50">{sub}</div>
      </div>
      <div className="flex-none text-right">
        <span className="font-mono text-base font-bold text-white">{price}</span>
        <span className="text-xs text-white/50">{period}</span>
      </div>
    </button>
  );
}
