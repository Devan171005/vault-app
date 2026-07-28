import { TOKEN_MAP } from '@/lib/tokens';

interface Props {
  tokenId: string;
  size?: number;
  className?: string;
}

// Minimal inline-SVG token glyphs. We draw the symbol's first 1-3 letters
// on a brand-colored disc so we never depend on remote image availability.
export default function TokenIcon({ tokenId, size = 40, className = '' }: Props) {
  const meta = TOKEN_MAP[tokenId];
  const symbol = meta?.symbol ?? '?';
  const color = meta?.color ?? '#3a3a3a';
  const label =
    symbol.length <= 4 ? symbol : symbol.slice(0, 3);

  return (
    <div
      className={`relative flex items-center justify-center rounded-full font-bold text-white shadow-lg ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 30% 25%, ${color}, ${shade(color, -0.35)})`,
        fontSize: size * 0.34,
        boxShadow: `0 6px 18px -6px ${color}aa, inset 0 1px 0 0 rgba(255,255,255,0.18)`,
      }}
    >
      <span style={{ letterSpacing: '-0.02em' }}>{label}</span>
    </div>
  );
}

function shade(hex: string, amt: number): string {
  const h = hex.replace('#', '');
  const num = parseInt(
    h.length === 3
      ? h.split('').map((c) => c + c).join('')
      : h,
    16,
  );
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;
  r = Math.round(Math.min(255, Math.max(0, r + r * amt)));
  g = Math.round(Math.min(255, Math.max(0, g + g * amt)));
  b = Math.round(Math.min(255, Math.max(0, b + b * amt)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
