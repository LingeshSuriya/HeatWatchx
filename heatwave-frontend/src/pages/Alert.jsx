import { useState } from 'react'
import { useSocket } from '../hooks/useSocket'

export default function Alert() {
  const { riskLevel, weather, heatIndex, meta } = useSocket()
  const [voiced, setVoiced] = useState(false)
  const color = meta?.color || '#ea580c'

  const triggerVoice = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(
        `Heat alert. Risk level ${meta?.label}. ${meta?.message}`
      )
      u.rate = 0.88
      window.speechSynthesis.speak(u)
      setVoiced(true)
      setTimeout(() => setVoiced(false), 3000)
    }
    if ('vibrate' in navigator) navigator.vibrate([400, 100, 400])
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── HERO ── */}
      <div className="card card-lg fade-up" style={{
        borderColor: color + '55',
        background: color + '0c',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <div style={{
            width: 72, height: 72,
            borderRadius: '50%',
            background: color + '22',
            border: `2px solid ${color}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, flexShrink: 0,
          }}>⚠</div>
          <div style={{ flex: 1 }}>
            <span className={`badge badge-${riskLevel}`} style={{ fontSize: 14, padding: '5px 16px', marginBottom: 10, display: 'inline-block' }}>
              {meta?.label}
            </span>
            <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 6 }}>{meta?.message}</div>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>
              Heat index {heatIndex}°C · Temp {weather.temperature}°C · Humidity {weather.humidity}%
            </div>
          </div>
          <button
            onClick={triggerVoice}
            className="btn"
            style={{
              border: `1.5px solid ${color}`,
              color: voiced ? '#fff' : color,
              background: voiced ? color : 'transparent',
              fontFamily: "'Rajdhani', sans-serif",
              fontSize: 15, fontWeight: 700, letterSpacing: 1,
              padding: '12px 24px',
              borderRadius: 10,
              transition: 'all 0.2s',
              flexShrink: 0,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>
            </svg>
            {voiced ? 'Speaking...' : 'Voice Alert'}
          </button>
        </div>
      </div>

      {/* ── ACTIONS + HISTORY ── */}
      <div className="grid-2" style={{ alignItems: 'start' }}>

        {/* Actions */}
        <div className="card fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="section-header">
            <div className="section-title">Actions to take now</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {meta?.actions.map((action, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                background: 'var(--surface2)',
                border: '1px solid var(--border)',
                borderRadius: 10, padding: '13px 16px',
              }}>
                <div style={{
                  width: 30, height: 30, borderRadius: '50%',
                  background: color + '22', border: `1.5px solid ${color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                  fontFamily: "'Rajdhani', sans-serif",
                  fontSize: 14, fontWeight: 700, color,
                }}>{i + 1}</div>
                <span style={{ fontSize: 14 }}>{action}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Alert log */}
        <div className="card fade-up" style={{ animationDelay: '0.15s' }}>
          <div className="section-header">
            <div className="section-title">Alert Log (today)</div>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Level</th>
                <th>Heat Index</th>
              </tr>
            </thead>
            <tbody>
              {[
                { time: '14:02', level: 'critical', hi: '47.2°C' },
                { time: '13:45', level: 'high',     hi: '44.8°C' },
                { time: '13:00', level: 'high',     hi: '43.1°C' },
                { time: '12:15', level: 'caution',  hi: '38.5°C' },
                { time: '11:30', level: 'safe',     hi: '30.2°C' },
              ].map((row, i) => (
                <tr key={i}>
                  <td style={{ color: 'var(--text2)', fontSize: 13 }}>{row.time}</td>
                  <td><span className={`badge badge-${row.level}`}>{row.level}</span></td>
                  <td style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 15, fontWeight: 600 }}>{row.hi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* ── TIMESTAMP ── */}
      <div style={{ fontSize: 12, color: 'var(--text3)', textAlign: 'right' }}>
        Last alert: {new Date().toLocaleTimeString('en-IN')} · Madurai, TN
      </div>
    </div>
  )
}