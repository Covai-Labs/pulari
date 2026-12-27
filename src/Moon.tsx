// Orthographic view. The illuminated limb faces right on waxing phases.
export function Moon({ angle, size = 24 }: { angle: number; size?: number }) {
  const x = Math.cos((angle * Math.PI) / 180) * 10;
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="-11 -11 22 22">
      <circle r="10.5" fill="#263954" stroke="#8c95a2" strokeWidth=".6" />
      <path
        transform={angle > 180 ? "scale(-1 1)" : undefined}
        d={`M0 -10 A10 10 0 0 1 0 10 A${Math.abs(x)} 10 0 0 ${x > 0 ? 0 : 1} 0 -10Z`}
        fill="#ffda8b"
      />
    </svg>
  );
}
