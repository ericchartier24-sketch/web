'use client'
import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import './globals.css'
import { ClientProvider } from '@/lib/clientStore'

const tickers = [
  { sym: 'SPX', val: '5,248.39', chg: '+0.41%', up: true },
  { sym: 'NDX', val: '18,401.22', chg: '+0.62%', up: true },
  { sym: 'AGG', val: '95.14', chg: '-0.08%', up: false },
  { sym: 'GLD', val: '187.43', chg: '+0.23%', up: true },
  { sym: 'VIX', val: '14.82', chg: '-3.2%', up: false },
  { sym: '10Y', val: '4.438%', chg: '-0.012', up: false },
  { sym: 'DXY', val: '104.21', chg: '-0.18%', up: false },
]

function NavWrapper({ children }: { children: React.ReactNode }) {
  const [time, setTime] = useState('')
  const router = useRouter()
  const pathname = usePathname()

  const clientMatch = pathname.match(/\/client\/([^/]+)/)
  const clientId = clientMatch ? clientMatch[1] : null
  const isClientView = !!clientId

  const navItems = clientId ? [
    { label: 'Portfolio', path: `/client/${clientId}` },
    { label: 'Projections', path: `/client/${clientId}/projections` },
    { label: 'Monte Carlo', path: `/client/${clientId}/montecarlo` },
    { label: 'Goals', path: `/client/${clientId}/goals` },
    { label: 'Market Data', path: `/client/${clientId}/market` },
    { label: 'Tax', path: `/client/${clientId}/tax` },
    { label: 'Insurance', path: `/client/${clientId}/insurance` },
    { label: 'Estate', path: `/client/${clientId}/estate` },
    { label: 'Reports', path: `/client/${clientId}/reports` },
  ] : []

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      const h = String(now.getHours()).padStart(2, '0')
      const m = String(now.getMinutes()).padStart(2, '0')
      const s = String(now.getSeconds()).padStart(2, '0')
      setTime(`${h}:${m}:${s}`)
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>

      {/* TOP BAR */}
      <div style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--orange)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px',
        height: '32px',
        gap: '20px',
        flexShrink: 0
      }}>
        <div
          style={{ fontWeight: 700, fontSize: '13px', color: 'var(--orange)', letterSpacing: '3px', cursor: 'pointer' }}
          onClick={() => router.push('/')}
        >
          WEALTH TERMINAL
        </div>
        <div style={{ width: '1px', height: '16px', background: 'var(--border-bright)' }} />

        {isClientView && (
          <>
            <div
              onClick={() => router.push('/')}
              style={{ fontSize: '9px', color: 'var(--text-dim)', cursor: 'pointer', letterSpacing: '1px' }}
            >
              CLIENTS
            </div>
            <div style={{ fontSize: '9px', color: 'var(--text-dim)' }}>›</div>
            <div style={{ fontSize: '9px', color: 'var(--orange)', fontWeight: 700, letterSpacing: '1px' }}>
              {clientId}
            </div>
            <div style={{ width: '1px', height: '16px', background: 'var(--border-bright)' }} />
          </>
        )}

        <div style={{ display: 'flex', gap: '20px', flex: 1, overflow: 'hidden' }}>
          {tickers.map(t => (
            <div key={t.sym} style={{ display: 'flex', gap: '6px', whiteSpace: 'nowrap', fontSize: '10px' }}>
              <span style={{ color: 'var(--cyan)', fontWeight: 600 }}>{t.sym}</span>
              <span style={{ color: 'var(--text-primary)' }}>{t.val}</span>
              <span style={{ color: t.up ? 'var(--green)' : 'var(--red)' }}>{t.chg}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: 'auto' }}>
          <div style={{
            width: '6px', height: '6px', borderRadius: '50%',
            background: 'var(--green)', boxShadow: '0 0 6px var(--green)',
            animation: 'pulse 2s infinite'
          }} />
          <div style={{ color: 'var(--orange)', fontSize: '10px', fontWeight: 600 }}>
            LIVE {time} ET
          </div>
        </div>
      </div>

      {/* NAV BAR */}
      {isClientView && (
        <div style={{
          background: 'var(--bg-panel)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          height: '28px',
          flexShrink: 0,
          overflowX: 'auto'
        }}>
          <div
            onClick={() => router.push('/')}
            style={{
              padding: '0 14px',
              display: 'flex',
              alignItems: 'center',
              fontSize: '10px',
              color: 'var(--text-dim)',
              borderRight: '1px solid var(--border)',
              cursor: 'pointer',
              letterSpacing: '1px',
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}
          >
            ← CLIENTS
          </div>

          {navItems.map(item => (
            <div
              key={item.label}
              onClick={() => router.push(item.path)}
              style={{
                padding: '0 14px',
                display: 'flex',
                alignItems: 'center',
                fontSize: '10px',
                fontWeight: 500,
                color: pathname === item.path ? 'var(--orange)' : 'var(--text-secondary)',
                background: pathname === item.path ? 'var(--orange-glow)' : 'transparent',
                borderRight: '1px solid var(--border)',
                borderBottom: pathname === item.path ? '2px solid var(--orange)' : 'none',
                letterSpacing: '1px',
                textTransform: 'uppercase',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              {item.label}
            </div>
          ))}
        </div>
      )}

      {/* PAGE CONTENT */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {children}
      </div>

      {/* STATUS BAR */}
      <div style={{
        background: 'var(--orange)',
        display: 'flex',
        alignItems: 'center',
        height: '18px',
        padding: '0 10px',
        gap: '20px',
        flexShrink: 0
      }}>
        {['● CONNECTED', 'DATA: LIVE', 'SIMULATIONS: 10,000 PATHS', 'FEB 26 2026'].map(item => (
          <div key={item} style={{ fontSize: '8px', fontWeight: 700, color: '#000', letterSpacing: '1px' }}>
            {item}
          </div>
        ))}
        {clientId && (
          <div style={{ fontSize: '8px', fontWeight: 700, color: '#000', letterSpacing: '1px' }}>
            CLIENT: {clientId}
          </div>
        )}
        <div style={{ marginLeft: 'auto', fontSize: '8px', fontWeight: 700, color: '#000', letterSpacing: '1px' }}>
          WEALTH TERMINAL v1.0
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
      `}</style>
    </div>
  )
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600;700&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ClientProvider>
          <NavWrapper>
            {children}
          </NavWrapper>
        </ClientProvider>
      </body>
    </html>
  )
}
