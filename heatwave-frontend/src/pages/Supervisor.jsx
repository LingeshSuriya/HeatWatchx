import { useState } from 'react'
import { RISK_META } from '../utils/heatIndex'

const WORKERS = [
  { id:1, name:'Ravi Kumar',    zone:'Zone A – North',   risk:'critical', temp:42, humidity:78, exposure:'1h 22m', phone:'9876543210' },
  { id:2, name:'Anbu Selvan',   zone:'Zone B – East',    risk:'high',     temp:40, humidity:72, exposure:'45m',    phone:'9876543211' },
  { id:3, name:'Murugan P.',    zone:'Zone C – Central', risk:'safe',     temp:31, humidity:55, exposure:'—',      phone:'9876543212' },
  { id:4, name:'Deepa R.',      zone:'Zone A – North',   risk:'caution',  temp:36, humidity:65, exposure:'20m',    phone:'9876543213' },
  { id:5, name:'Selvam T.',     zone:'Zone D – West',    risk:'high',     temp:39, humidity:70, exposure:'58m',    phone:'9876543214' },
  { id:6, name:'Priya Lakshmi', zone:'Zone C – Central', risk:'safe',     temp:30, humidity:50, exposure:'—',      phone:'9876543215' },
]

const ORDER = { critical:0, high:1, caution:2, safe:3 }

export default function Supervisor() {
  const [filter, setFilter] = useState('all')

  const sorted   = [...WORKERS].sort((a,b) => ORDER[a.risk] - ORDER[b.risk])
  const filtered = filter === 'all' ? sorted : sorted.filter(w => w.risk === filter)

  const counts = { critical:0, high:0, caution:0, safe:0 }
  WORKERS.forEach(w => counts[w.risk]++)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── SUMMARY TILES ── */}
      <div className="grid-4 fade-up">
        {Object.entries(counts).map(([level, count]) => (
          <div
            key={level}
            onClick={() => setFilter(filter === level ? 'all' : level)}
            className="stat-card"
            style={{
              cursor: 'pointer',
              borderColor: filter === level ? RISK_META[level].color : 'var(--border)',
              background: filter === level ? RISK_META[level].color + '18' : 'var(--surface)',
              transition: 'all 0.15s',
            }}
          >
            <div className="stat-label">{level}</div>
            <div className="stat-value" style={{ color: RISK_META[level].color }}>{count}</div>
            <div className="stat-sub">workers</div>
          </div>
        ))}
      </div>

      {filter !== 'all' && (
        <div style={{ fontSize: 13, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 10 }}>
          Showing <span className={`badge badge-${filter}`}>{filter}</span> workers ·
          <button onClick={() => setFilter('all')} style={{
            background: 'none', border: 'none', color: 'var(--accent)',
            cursor: 'pointer', fontSize: 13, padding: 0,
          }}>Clear filter ×</button>
        </div>
      )}

      {/* ── DESKTOP TABLE ── */}
      <div className="card fade-up" style={{ animationDelay: '0.1s', padding: 0, overflow: 'hidden' }}
        id="desktop-table">
        <style>{`
          @media (max-width: 768px) { #desktop-table { display: none; } #mobile-cards { display: flex; } }
          @media (min-width: 769px) { #mobile-cards { display: none; } }
        `}</style>
        <table className="data-table">
          <thead>
            <tr>
              <th>Worker</th>
              <th>Zone</th>
              <th>Risk Level</th>
              <th>Temp</th>
              <th>Humidity</th>
              <th>Exposure</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(w => {
              const color = RISK_META[w.risk].color
              return (
                <tr key={w.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{w.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{w.phone}</div>
                  </td>
                  <td style={{ color: 'var(--text2)', fontSize: 13 }}>{w.zone}</td>
                  <td><span className={`badge badge-${w.risk}`}>{w.risk}</span></td>
                  <td style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 16, fontWeight: 600 }}>
                    {w.temp}°C
                  </td>
                  <td style={{ color: 'var(--text2)' }}>{w.humidity}%</td>
                  <td style={{
                    fontFamily: "'Rajdhani', sans-serif", fontSize: 15, fontWeight: 600,
                    color: w.exposure === '—' ? 'var(--text3)' : color,
                  }}>{w.exposure}</td>
                  <td>
                    {(w.risk === 'critical' || w.risk === 'high') ? (
                      <button
                        onClick={() => alert(`Alert sent to ${w.name}`)}
                        style={{
                          padding: '6px 14px', borderRadius: 8,
                          border: `1px solid ${color}`,
                          background: 'transparent', color,
                          fontSize: 12, fontWeight: 600, cursor: 'pointer',
                          fontFamily: "'Rajdhani', sans-serif",
                          letterSpacing: 0.4,
                        }}
                      >Send Alert</button>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--text3)' }}>—</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* ── MOBILE CARDS ── */}
      <div id="mobile-cards" style={{ flexDirection: 'column', gap: 10 }}>
        {filtered.map(w => {
          const color = RISK_META[w.risk].color
          return (
            <div key={w.id} className="card fade-up" style={{
              borderLeft: `3px solid ${color}`,
              borderRadius: '0 14px 14px 0',
            }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{w.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{w.zone}</div>
                </div>
                <span className={`badge badge-${w.risk}`}>{w.risk}</span>
              </div>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                {[
                  { l:'Temp',     v:`${w.temp}°C` },
                  { l:'Humidity', v:`${w.humidity}%` },
                  { l:'Exposure', v:w.exposure },
                ].map(m => (
                  <div key={m.l}>
                    <div style={{ fontSize: 10, color:'var(--text3)', textTransform:'uppercase', letterSpacing:0.4 }}>{m.l}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>{m.v}</div>
                  </div>
                ))}
              </div>
              {(w.risk === 'critical' || w.risk === 'high') && (
                <button
                  onClick={() => alert(`Alert sent to ${w.name}`)}
                  style={{
                    marginTop: 12, width:'100%', padding:'10px',
                    borderRadius: 10, border:`1px solid ${color}`,
                    background:'transparent', color,
                    fontSize:13, fontWeight:600, cursor:'pointer',
                    fontFamily:"'Rajdhani', sans-serif",
                    letterSpacing: 0.5, textTransform:'uppercase',
                  }}
                >Send Safety Alert to {w.name.split(' ')[0]}</button>
              )}
            </div>
          )
        })}
      </div>

    </div>
  )
}