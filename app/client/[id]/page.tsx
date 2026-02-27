'use client'
import { useParams, useRouter } from 'next/navigation'
import { useClients } from '@/lib/clientStore'
import LeftPanel from '@/components/panels/LeftPanel'
import CenterPanel from '@/components/panels/CenterPanel'
import RightPanel from '@/components/panels/RightPanel'

export default function ClientDashboard() {
  const { id } = useParams()
  const { getClient } = useClients()
  const router = useRouter()
  const client = getClient(id as string)

  if (!client) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: '12px'
      }}>
        <div style={{ fontSize: '32px' }}>⚠</div>
        <div style={{ fontSize: '12px', color: 'var(--orange)', letterSpacing: '2px' }}>CLIENT NOT FOUND</div>
        <button
          onClick={() => router.push('/')}
          style={{
            padding: '8px 20px',
            fontFamily: 'IBM Plex Mono',
            fontSize: '10px',
            background: 'var(--orange)',
            border: 'none',
            color: '#000',
            cursor: 'pointer',
            fontWeight: 700,
            letterSpacing: '2px'
          }}
        >
          BACK TO CLIENTS
        </button>
      </div>
    )
  }

  if (!client.hasData) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: '16px',
        background: 'var(--bg-primary)'
      }}>
        <div style={{ fontSize: '48px' }}>👤</div>
        <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '3px' }}>
          {client.name.toUpperCase()}
        </div>
        <div style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '2px' }}>
          {client.id} · {client.riskLabel} · Risk Score {client.risk}/100
        </div>

        <div style={{ width: '1px', height: '24px', background: 'var(--border-bright)' }} />

        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', letterSpacing: '1px' }}>
          NO DATA ON FILE · GET STARTED BELOW
        </div>

        {/* SETUP CARDS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px', marginTop: '8px', width: '680px' }}>
          {[
            { icon: '🎯', title: 'Set Goals', desc: 'Define retirement, college, estate and other financial goals', tab: 'goals' },
            { icon: '📊', title: 'Add Portfolio', desc: 'Enter account balances, holdings and asset allocation', tab: 'portfolio' },
            { icon: '📈', title: 'Run Projections', desc: 'Generate wealth projections and Monte Carlo simulations', tab: 'projections' },
            { icon: '🏛', title: 'Estate Planning', desc: 'Set up estate documents, beneficiaries and strategies', tab: 'estate' },
            { icon: '📋', title: 'Tax Planning', desc: 'Analyze tax liability and optimization opportunities', tab: 'tax' },
            { icon: '🛡', title: 'Insurance Review', desc: 'Review coverage gaps and insurance recommendations', tab: 'insurance' },
          ].map(card => (
            <div
              key={card.title}
              onClick={() => router.push(`/client/${id}/${card.tab}`)}
              style={{
                padding: '16px',
                border: '1px solid var(--border)',
                borderTop: '2px solid var(--orange)',
                background: 'var(--bg-panel)',
                cursor: 'pointer',
                transition: 'all 0.15s',
                textAlign: 'center'
              }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--orange-glow)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-panel)'}
            >
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{card.icon}</div>
              <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '1px', marginBottom: '6px' }}>
                {card.title.toUpperCase()}
              </div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {card.desc}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => router.push('/')}
          style={{
            marginTop: '8px',
            padding: '6px 16px',
            fontFamily: 'IBM Plex Mono',
            fontSize: '9px',
            background: 'transparent',
            border: '1px solid var(--border-bright)',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            letterSpacing: '2px'
          }}
        >
          ← BACK TO CLIENTS
        </button>
      </div>
    )
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '220px 1fr 280px',
      height: '100%',
      overflow: 'hidden'
    }}>
      <LeftPanel />
      <CenterPanel />
      <RightPanel />
    </div>
  )
}
