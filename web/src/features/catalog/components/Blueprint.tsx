type BlueprintProps = {
  widthCm: number
  heightCm: number
  flapCm: number
}

/**
 * Dimension drawing for the selected size: usable body plus the adhesive flap,
 * labelled the way a spec sheet would show it.
 */
export function Blueprint({ widthCm, heightCm, flapCm }: BlueprintProps) {
  const label = `${widthCm} cm wide, ${heightCm} cm tall, plus ${flapCm} cm adhesive seal flap`

  return (
    <svg
      viewBox="0 0 300 232"
      role="img"
      aria-label={label}
      className="block h-auto w-full"
    >
      {/* usable body */}
      <rect x={70} y={62} width={140} height={128} rx={3} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={1.5} />

      {/* adhesive flap */}
      <rect x={70} y={40} width={140} height={22} fill="rgba(234, 88, 12, 0.12)" stroke="#EA580C" strokeWidth={1.5} />
      <text x={140} y={32} textAnchor="middle" fontSize={11} fill="#EA580C" fontWeight={600}>
        +{flapCm} cm seal flap
      </text>

      <text x={140} y={120} textAnchor="middle" fontSize={11} fill="#64748B">
        usable area
      </text>
      <text x={140} y={138} textAnchor="middle" fontSize={13} fill="#0F172A" fontWeight={600}>
        {widthCm} × {heightCm} cm
      </text>

      {/* width dimension */}
      <line x1={70} y1={206} x2={210} y2={206} stroke="#94A3B8" strokeWidth={1} />
      <line x1={70} y1={200} x2={70} y2={212} stroke="#94A3B8" strokeWidth={1} />
      <line x1={210} y1={200} x2={210} y2={212} stroke="#94A3B8" strokeWidth={1} />
      <text x={140} y={224} textAnchor="middle" fontSize={11} fill="#475569">
        {widthCm} cm
      </text>

      {/* height dimension */}
      <line x1={234} y1={62} x2={234} y2={190} stroke="#94A3B8" strokeWidth={1} />
      <line x1={228} y1={62} x2={240} y2={62} stroke="#94A3B8" strokeWidth={1} />
      <line x1={228} y1={190} x2={240} y2={190} stroke="#94A3B8" strokeWidth={1} />
      <text
        x={258}
        y={126}
        textAnchor="middle"
        fontSize={11}
        fill="#475569"
        transform="rotate(90 258 126)"
      >
        {heightCm} cm
      </text>
    </svg>
  )
}
