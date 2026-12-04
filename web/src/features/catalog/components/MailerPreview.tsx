type MailerPreviewProps = {
  color: string
  className?: string
}

/**
 * Flat mailer illustration tinted by the selected colour swatch. Used on cards,
 * in quick view and in the hero so the live swatch is consistent everywhere.
 */
export function MailerPreview({ color, className = '' }: MailerPreviewProps) {
  const light = isLightColor(color)
  const outline = light ? '#CBD5E1' : 'rgba(15, 23, 42, 0.28)'

  return (
    <svg
      viewBox="0 0 240 300"
      aria-hidden="true"
      focusable="false"
      className={`block h-auto w-full ${className}`}
    >
      <rect x={28} y={20} width={184} height={260} rx={14} fill={color} stroke={outline} strokeWidth={1.5} />
      <path
        d="M28 46 H212"
        stroke={outline}
        strokeWidth={1.5}
        strokeDasharray="5 4"
        opacity={0.9}
      />
      <rect x={28} y={20} width={184} height={26} rx={14} fill="#FFFFFF" opacity={0.22} />
      <rect x={28} y={34} width={184} height={2} fill="#FFFFFF" opacity={0.35} />
    </svg>
  )
}

function isLightColor(hex: string): boolean {
  const match = /^#([0-9a-f]{6})$/i.exec(hex)

  if (!match) {
    return true
  }

  const value = Number.parseInt(match[1], 16)
  const red = (value >> 16) & 255
  const green = (value >> 8) & 255
  const blue = value & 255

  return (red * 299 + green * 587 + blue * 114) / 1000 > 170
}
