import { useNavigate } from 'react-router-dom'
import { useSocket } from '../hooks/useSocket'
import { useExposureTimer } from '../hooks/useExposureTimer'
import { RISK_META } from '../utils/heatIndex'
import { aiAssistant } from '../utils/aiModule'
export default function Dashboard() {
  const { riskLevel, weather, heatIndex, meta, alertVisible } = useSocket()
  const timer    = useExposureTimer(riskLevel)
  const navigate = useNavigate()
  const color    = meta?.color || '#ea580c'
  const dim      = meta?.dim   || '#ea580c22'

  const ai = aiAssistant(weather.temperature, weather.humidity, riskLevel)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── TOP ROW: Hero + Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)', gap: 16 }}>

        {/* Risk Hero Card */}
        <div className="card card-lg fade-up" style={{
          borderColor: color + '55',
          position: 'relative',
          overflow: 'hidden',
          minHeight: 220,
        }}>
          {}
          <div style={{
            position: 'absolute', inset: 0,
            background: `radial-gradient(ellipse at 20% 50%, ${color}18 0%, transparent 65%)`,
            pointerEvents: 'none',
          }} />
          {}
          {(riskLevel === 'high' || riskLevel === 'critical') && (
            <div style={{
              position: 'absolute', top: '50%', left: '10%',
              transform: 'translate(-50%,-50%)',
              width: 180, height: 180,
              borderRadius: '50%',
              border: `2px solid ${color}`,
              animation: 'pulse-ring 1.8s ease-out infinite',
              pointerEvents: 'none',
            }} />
          )}

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
            {}
            <div>
              <div className="risk-hero-num" style={{ color }}>
                {heatIndex || weather.temperature}°
              </div>
              <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>
                feels like · actual {weather.temperature}°C
              </div>
              <div style={{ marginTop: 12 }}>
                <span className={`badge badge-${riskLevel}`} style={{ fontSize: 14, padding: '5px 16px' }}>
                  {meta?.label}
                </span>
              </div>
            </div>

            {}
            <div style={{ width: 1, height: 100, background: 'var(--border)', flexShrink: 0 }} />

            {}
            <div style={{ flex: 1, minWidth: 160 }}>
              <div style={{ fontSize: 15, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 16 }}>
                {meta?.message}
              </div>
              {alertVisible && (
                <button
                  onClick={() => navigate('/alert')}
                  className="btn btn-accent"
                  style={{ fontSize: 13 }}
                >
                  View alerts →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right col: quick stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { label: 'Temperature', value: `${weather.temperature}°C`, color: '#f97316' },
            { label: 'Humidity',    value: `${weather.humidity}%`,     color: '#38bdf8' },
            { label: 'Exposure',    value: timer.running ? timer.formatted() : '—',
              color: timer.overLimit ? 'var(--critical)' : 'var(--text)' },
          ].map((s, i) => (
            <div key={s.label} className="stat-card fade-up" style={{ animationDelay: `${i * 0.06}s` }}>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ color: s.color, fontSize: 28 }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── EXPOSURE WARNING ── */}
      {timer.overLimit && (
        <div className="fade-up" style={{
          background: 'var(--critical-dim)',
          border: '1px solid var(--critical)',
          borderRadius: 12,
          padding: '14px 18px',
          fontSize: 14,
          color: 'var(--critical)',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <span style={{ fontSize: 18 }}>⚠</span>
          Over {timer.warningAt} min in a danger zone — take an immediate break
        </div>
      )}
      {/* ── AI ASSISTANT MESSAGE ── */}
<div className="card fade-up" style={{
  padding: '14px 18px',
  borderLeft: `4px solid ${
    ai.urgency === 'Emergency' ? 'var(--critical)' :
    ai.urgency === 'Warning'   ? '#ea580c' :
                                 'var(--safe)'
  }`,
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
}}>
  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: 'var(--text3)', textTransform: 'uppercase' }}>
    AI Assistant · {ai.trend === 'increasing' ? '📈 Temp Rising' : ai.trend === 'decreasing' ? '📉 Temp Falling' : '➡️ Stable'}
  </div>
  <div style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.6 }}>
    {ai.message}
  </div>
  <div style={{ fontSize: 11, color: 'var(--text3)' }}>
    {ai.temp}°C · {ai.humidity}% humidity · {ai.timestamp.toLocaleTimeString()}
  </div>
</div>

      {/* ── BOTTOM ROW: Actions + Risk Scale ── */}
      <div className="grid-2" style={{ alignItems: 'start' }}>

        {/* What to do now */}
        <div className="card fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="section-header">
            <div className="section-title">What to do now</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {meta?.actions.map((action, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                background: 'var(--surface2)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '12px 16px',
              }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: color + '22',
                  border: `1.5px solid ${color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                  fontFamily: "'Rajdhani', sans-serif",
                  fontSize: 13, fontWeight: 700, color,
                }}>{i + 1}</div>
                <span style={{ fontSize: 14 }}>{action}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Scale */}
        <div className="card fade-up" style={{ animationDelay: '0.15s' }}>
          <div className="section-header">
            <div className="section-title">Risk Scale</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {Object.entries(RISK_META).map(([key, m]) => (
              <div key={key} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 14px',
                borderRadius: 10,
                background: riskLevel === key ? m.color + '18' : 'var(--surface2)',
                border: `1px solid ${riskLevel === key ? m.color + '55' : 'var(--border)'}`,
                transition: 'all 0.2s',
              }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: m.color, flexShrink: 0 }} />
                <span className="badge" style={{
                  background: m.bg, color: m.color, fontSize: 11, padding: '2px 10px',
                }}>{m.label}</span>
                <span style={{ fontSize: 12, color: 'var(--text2)', flex: 1 }}>{m.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── QUICK LINKS ── */}
      <div className="grid-3 fade-up" style={{ animationDelay: '0.2s' }}>
        {[
          { label: 'View Alert Details',   path: '/alert',      color: '#ea580c' },
          { label: 'Find Cooling Spots',   path: '/map',        color: '#38bdf8' },
          { label: 'Emergency Guide',      path: '/emergency',  color: '#dc2626' },
        ].map(l => (
          <button key={l.path} onClick={() => navigate(l.path)} className="card" style={{
            cursor: 'pointer', border: `1px solid ${l.color}33`,
            background: l.color + '0d',
            color: l.color,
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: 15, fontWeight: 600, letterSpacing: 0.5,
            padding: '16px 20px',
            borderRadius: 12,
            textAlign: 'left',
            transition: 'all 0.15s',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            {l.label} <span>›</span>
          </button>
        ))}
      </div>

    </div>
  )
}