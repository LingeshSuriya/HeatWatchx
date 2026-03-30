export default function ActionCard({ actions, color }) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {actions.map((action, i) => (
          <div key={i} style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: 'var(--surface2)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '12px 16px',
          }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: color + '22',
              border: `1.5px solid ${color}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              fontSize: 12,
              fontWeight: 700,
              color: color,
              fontFamily: "'Rajdhani', sans-serif",
            }}>
              {i + 1}
            </div>
            <span style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.4 }}>{action}</span>
          </div>
        ))}
      </div>
    )
  }