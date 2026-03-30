import { useState } from 'react'

const SYMPTOMS = [
  'Dizziness or light-headedness',
  'Stopped sweating despite heat',
  'Confusion or slurred speech',
  'Rapid or weak heartbeat',
  'Nausea or vomiting',
  'Skin hot, red and dry',
]

const STEPS = [
  { n:'1', title:'Move to shade or AC',     detail:'Get out of direct sun immediately. Any shade counts.' },
  { n:'2', title:'Cool neck and wrists',    detail:'Wet cloth on pulse points reduces core temperature fast.' },
  { n:'3', title:'Drink water slowly',      detail:'Sip 250ml every 10 minutes. Do not gulp.' },
  { n:'4', title:'Loosen clothing',         detail:'Remove helmet or thick outer layers to allow heat to escape.' },
  { n:'5', title:'Call for help if needed', detail:'If no improvement in 10 minutes, call 108 (ambulance).' },
]

export default function Emergency() {
  const [checked, setChecked] = useState([])

  const toggle = (s) => setChecked(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s])
  const severe = checked.length >= 3

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Emergency Call Banner */}
      <a href="tel:108" className="btn-danger fade-up" style={{ textDecoration: 'none', display: 'flex' }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
          <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.0 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
        </svg>
        CALL 108 — AMBULANCE
      </a>

      {/* Two column: Symptoms + Steps */}
      <div className="grid-2" style={{ alignItems: 'start' }}>

        {/* Symptom Checker */}
        <div className="card fade-up" style={{ animationDelay: '0.05s' }}>
          <div className="section-header">
            <div className="section-title">Symptom Checker</div>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>tap to select</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {SYMPTOMS.map(s => {
              const on = checked.includes(s)
              return (
                <div key={s} className={`symptom-row ${on ? 'checked' : ''}`} onClick={() => toggle(s)}>
                  <div className="checkbox">{on && '✓'}</div>
                  <span style={{ fontSize: 14, color: on ? 'var(--critical)' : 'var(--text)' }}>{s}</span>
                </div>
              )
            })}
          </div>

          {severe && (
            <div className="fade-up" style={{
              marginTop: 14,
              background: 'var(--critical-dim)',
              border: '1px solid var(--critical)',
              borderRadius: 10,
              padding: '12px 16px',
              fontSize: 14,
              color: 'var(--critical)',
              fontWeight: 500,
              textAlign: 'center',
            }}>
              ⚠ Multiple symptoms — call 108 immediately
            </div>
          )}
        </div>

        {/* Response Steps */}
        <div className="card fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="section-header">
            <div className="section-title">What to do right now</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {STEPS.map(s => (
              <div key={s.n} style={{
                display: 'flex', gap: 14,
                padding: '14px 16px',
                background: 'var(--surface2)',
                border: '1px solid var(--border)',
                borderRadius: 12,
              }}>
                <div style={{
                  width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                  background: '#dc262618', border: '1.5px solid #dc2626',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: "'Rajdhani', sans-serif",
                  fontSize: 16, fontWeight: 700, color: '#dc2626',
                }}>{s.n}</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{s.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Heat stroke info */}
      <div className="card fade-up" style={{ animationDelay: '0.15s', borderColor: '#f9731655', background: '#f9731608' }}>
        <div className="section-title" style={{ marginBottom: 12 }}>Heatstroke — Know the Difference</div>
        <div className="grid-2">
          {[
            {
              title: 'Heat Exhaustion (less severe)',
              signs: ['Heavy sweating', 'Pale, cool skin', 'Weakness, dizziness', 'Nausea'],
              color: '#d97706',
            },
            {
              title: 'Heat Stroke (emergency)',
              signs: ['No sweating', 'Hot, red, dry skin', 'Confusion / unconscious', 'Body temp > 40°C'],
              color: '#dc2626',
            },
          ].map(c => (
            <div key={c.title} style={{
              background: 'var(--surface2)', border: `1px solid ${c.color}44`,
              borderRadius: 12, padding: '14px 16px',
            }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: c.color, marginBottom: 10 }}>{c.title}</div>
              {c.signs.map(sign => (
                <div key={sign} style={{ fontSize: 13, color: 'var(--text2)', padding: '3px 0', display: 'flex', gap: 8 }}>
                  <span style={{ color: c.color }}>·</span> {sign}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}