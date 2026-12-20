import { useMemo } from 'react';

interface TopographicArtProps {
  seed: string;
  accentHue?: string;
  elevation?: number;
  label?: string;
  compact?: boolean;
  className?: string;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function TopographicArt({
  seed,
  accentHue = '#E5A93B',
  elevation,
  label,
  compact = false,
  className = '',
}: TopographicArtProps) {
  const geometry = useMemo(() => {
    const h = hashSeed(seed || 'peak');
    const cx = 180 + ((h % 140) - 70);
    const cy = 120 + (((h >> 4) % 70) - 35);
    const rings = Array.from({ length: compact ? 5 : 8 }, (_, idx) => {
      const rx = 28 + idx * (compact ? 26 : 32);
      const ry = 18 + idx * (compact ? 17 : 21);
      const driftX = (((h >> (idx + 1)) % 18) - 9) * (idx * 0.45);
      const driftY = (((h >> (idx + 3)) % 14) - 7) * (idx * 0.35);
      const rot = (((h >> (idx + 2)) % 24) - 12) * 1.2;
      return { rx, ry, x: cx + driftX, y: cy + driftY, rot };
    });
    const peakY = 175 + ((h % 30) - 15);
    const ridgePath = `M 0 ${peakY + 55} Q ${cx * 0.5} ${peakY + 12} ${cx} ${peakY - 48} Q ${cx + 95} ${peakY - 12} 420 ${peakY + 60} L 420 260 L 0 260 Z`;
    const ridge2 = `M 0 ${peakY + 72} Q ${cx * 0.65} ${peakY + 34} ${cx + 35} ${peakY + 12} Q ${cx + 120} ${peakY + 32} 420 ${peakY + 78} L 420 260 L 0 260 Z`;
    return { cx, cy, rings, ridgePath, ridge2 };
  }, [seed, compact]);

  return (
    <div
      className={`relative overflow-hidden bg-[#13171B] ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 65% 28%, ${accentHue}24 0%, transparent 58%), linear-gradient(160deg, #171C21 0%, #0F1215 100%)`,
      }}
    >
      <svg
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-75"
        aria-hidden="true"
      >
        <g fill="none" stroke="rgba(245,243,239,0.09)" strokeWidth="1">
          {geometry.rings.map((ring, i) => (
            <ellipse
              key={i}
              cx={ring.x}
              cy={ring.y}
              rx={ring.rx}
              ry={ring.ry}
              transform={`rotate(${ring.rot} ${ring.x} ${ring.y})`}
              stroke={i === 1 ? `${accentHue}66` : 'rgba(245,243,239,0.08)'}
              strokeWidth={i === 1 ? '1.2' : '0.8'}
            />
          ))}
        </g>

        <path d={geometry.ridgePath} fill="rgba(12,14,16,0.48)" stroke="rgba(245,243,239,0.12)" strokeWidth="0.9" />
        <path d={geometry.ridge2} fill="rgba(10,12,14,0.72)" />

        <line
          x1={geometry.cx}
          y1={geometry.cy - 8}
          x2={geometry.cx}
          y2={geometry.cy + 8}
          stroke={accentHue}
          strokeWidth="1.2"
          opacity="0.85"
        />
        <line
          x1={geometry.cx - 8}
          y1={geometry.cy}
          x2={geometry.cx + 8}
          y2={geometry.cy}
          stroke={accentHue}
          strokeWidth="1.2"
          opacity="0.85"
        />
      </svg>

      {(label || elevation) && !compact && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#0C0E10]/90 via-[#0C0E10]/40 to-transparent p-5">
          {label ? (
            <span className="font-display text-lg text-[#F5F3EF]/85">{label}</span>
          ) : (
            <span />
          )}
          {elevation ? (
            <span className="font-mono-tabular text-xs text-[#F5F3EF]/60">
              {elevation.toLocaleString('id-ID')} mdpl
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
