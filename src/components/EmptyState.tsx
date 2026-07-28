import { Plus, LineChart } from 'lucide-react';

interface Props {
  onAdd: () => void;
}

export default function EmptyState({ onAdd }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
        <LineChart size={28} className="text-white/40" />
      </div>
      <h3 className="text-base font-semibold text-white">Your vault is empty</h3>
      <p className="mt-1.5 max-w-xs text-sm text-white/40">
        Add your first crypto asset to start tracking its value in real time.
      </p>
      <button
        onClick={onAdd}
        className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 active:scale-95"
      >
        <Plus size={16} />
        Add Your First Asset
      </button>
    </div>
  );
}
