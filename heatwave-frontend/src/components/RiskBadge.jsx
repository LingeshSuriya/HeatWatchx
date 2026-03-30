import { RISK_META } from '../utils/heatIndex'

export default function RiskBadge({ level, size = 'md' }) {
  const meta = RISK_META[level] || RISK_META.safe
  const sizes = {
    sm: { fontSize: 11, padding: '3px 10px', borderRadius: 6 },
    md: { fontSize: 13, padding: '5px 14px', borderRadius: 8 },
    lg: { fontSize: 15, padding: '7px 18px', borderRadius: 10 },
  }
  const s = sizes[size]

  return (
    <span style={{
      display: 'inline-block',
      background: meta.bg,
      color: meta.color,
      fontWeight: 700,
      fontFamily: "'Rajdhani', sans-serif",
      letterSpacing: '1.5px',
      textTransform: 'uppercase',
      ...s,
    }}>
      {meta.label}
    </span>
  )
}