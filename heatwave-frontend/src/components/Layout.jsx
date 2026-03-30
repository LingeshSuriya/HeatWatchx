import { useNavigate, useLocation } from 'react-router-dom'
import { useSocket } from '../hooks/useSocket'

const TABS = [
  {
    path: '/',
    label: 'Dashboard',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5"/>
        <rect x="14" y="3" width="7" height="7" rx="1.5"/>
        <rect x="3" y="14" width="7" height="7" rx="1.5"/>
        <rect x="14" y="14" width="7" height="7" rx="1.5"/>
      </svg>
    ),
  },
  {
    path: '/alert',
    label: 'Alert',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>
      </svg>
    ),
  },
  {
    path: '/map',
    label: 'Cooling Map',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
        <circle cx="12" cy="9" r="2.5"/>
      </svg>
    ),
  },
  {
    path: '/emergency',
    label: 'Emergency',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
    ),
  },
  {
    path: '/supervisor',
    label: 'Team',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
      </svg>
    ),
  },
]

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/alert': 'Alert Center',
  '/map': 'Cooling Map',
  '/emergency': 'Emergency Guide',
  '/supervisor': 'Team Monitor',
}

export default function Layout({ children }) {
  const navigate       = useNavigate()
  const { pathname }   = useLocation()
  const title          = PAGE_TITLES[pathname] || 'Heatwatch'
  const { weather }    = useSocket()
  const now            = new Date()

  return (
    <>
      {/* ── SIDEBAR (desktop) ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="wordmark">HEATWATCH</div>
          <div className="tagline">Heat Safety System</div>
        </div>
        <nav className="sidebar-nav">
          {TABS.map(tab => (
            <button
              key={tab.path}
              className={`nav-item ${pathname === tab.path ? 'active' : ''}`}
              onClick={() => navigate(tab.path)}
              title={tab.label}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          v1.0 · HacExtreme 2025
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="main">

        {/* Desktop topbar */}
        <header className="topbar">
          <div className="topbar-title">{title}</div>
          <div className="topbar-right">
            <div className="live-dot" />
            <span>Live · {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
            <span style={{ color: 'var(--text3)' }}>Hyderabad,Telangana</span>
          </div>
        </header>

        {/* Mobile topbar */}
        <header className="mobile-topbar">
          <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 18, fontWeight: 700, letterSpacing: 2 }}>
            HEATWATCH
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text2)' }}>
            <div className="live-dot" />
            <span>{now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </header>

        {/* Page content */}
        <main className="page-content">
          {children}
        </main>
      </div>

      {}
      <nav className="bottom-nav">
        {TABS.map(tab => (
          <button
            key={tab.path}
            className={`bnav-btn ${pathname === tab.path ? 'active' : ''}`}
            onClick={() => navigate(tab.path)}
          >
            {tab.icon}
            {tab.label === 'Cooling Map' ? 'Map' : tab.label}
          </button>
        ))}
      </nav>
    </>
  )
}