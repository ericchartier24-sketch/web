'use client'
import { useState } from 'react'

const goals = [
  { name: 'Retirement 2031', prob: 87, color: 'var(--green)' },
  { name: 'College Fund', prob: 73, color: 'var(--yellow)' },
  { name: 'Vacation Home', prob: 58, color: 'var(--yellow)' },
  { name: 'Estate Transfer', prob: 42, color: 'var(--red)' },
]

const metrics = [
  { label: 'Net Worth', value: '$4.28M', color: 'var(--green)' },
  { label: 'Portfolio', value: '$2.94M', color: 'var(--text-primary)' },
  { label: 'YTD Return', value: '+11.4%', color: 'var(--green)' },
  { label: 'Benchmark', value: '+9.8%', color: 'var(--orange)' },
  { label: 'Alpha', value: '+1.6%', color: 'var(--green)' },
  { label: 'Sharpe', value: '1.42', color: 'var(--text-primary)' },
  { label: 'Volatility', value: '12.3%', color: 'var(--yellow)' },
  { label: 'Max DD', value: '-18.2%', color: 'var(--text-primary)' },
]

const accounts = [
  { label: '401(k) Robert', value: '$1.24M' },
  { label: 'IRA Sarah', value: '$380K' },
  { label: 'Taxable', value: '$1.32M' },
  { label: '529 Plans', value: '$180K' },
  { label: 'Real Estate', value: '$1.34M' },
]

export default function LeftPanel() {
  const [activeGoal, setActiveGoal] = useState(0)

  return (
    <div style={{
      background: 'var(--bg-panel)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* HEADER */}
      <div style={{
        background: 'var(--bg-panel2)',
        borderBottom: '1px solid var(--border)',
        padding: '6px 10px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0
      }}>
        <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>CLIENT PROFILE</span>
        <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>ID-4821</span>
      </div>

      <div style={{ overflowY: 'auto', flex: 1 }}>

        {/* CLIENT CARD */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'IBM Plex Sans', color: 'var(--text-primary)' }}>
            Robert & Sarah Chen
          </div>
          <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px' }}>
            ACC: 4821-A · ADVISOR: T.MORGAN
          </div>
          <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>RISK</span>
            <div style={{ flex: 1, height: '4px', background: 'var(--border-bright)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: '65%',
                background: 'linear-gradient(90deg, var(--green), var(--yellow), var(--red))',
                borderRadius: '2px'
              }} />
            </div>
            <span style={{ fontSize: '9px', color: 'var(--yellow)', fontWeight: 700 }}>65/100</span>
          </div>
        </div>

        {/* METRICS */}
        {metrics.map(m => (
          <div key={m.label} style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            padding: '5px 10px',
            borderBottom: '1px solid var(--border)'
          }}>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{m.label}</span>
            <span style={{ fontSize: '11px', fontWeight: 600, color: m.color }}>{m.value}</span>
          </div>
        ))}

        {/* GOALS */}
        <div style={{
          padding: '6px 10px 4px',
          fontSize: '8px',
          color: 'var(--text-dim)',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          background: 'var(--bg-primary)',
          borderBottom: '1px solid var(--border)'
        }}>
          Goals · Success Probability
        </div>

        {goals.map((g, i) => (
          <div
            key={g.name}
            onClick={() => setActiveGoal(i)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '6px 10px',
              borderBottom: '1px solid var(--border)',
              borderLeft: activeGoal === i ? '2px solid var(--orange)' : '2px solid transparent',
              background: activeGoal === i ? 'var(--orange-glow)' : 'transparent',
              cursor: 'pointer'
            }}
          >
            <div>
              <div style={{ fontSize: '10px', color: 'var(--text-primary)' }}>{g.name}</div>
              <div style={{ width: '32px', height: '3px', background: 'var(--border-bright)', borderRadius: '2px', marginTop: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${g.prob}%`, height: '100%', background: g.color, borderRadius: '2px' }} />
              </div>
            </div>
            <span style={{ fontSize: '10px', fontWeight: 700, color: g.color }}>{g.prob}%</span>
          </div>
        ))}

        {/* ACCOUNTS */}
        <div style={{
          padding: '6px 10px 4px',
          fontSize: '8px',
          color: 'var(--text-dim)',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          background: 'var(--bg-primary)',
          borderBottom: '1px solid var(--border)'
        }}>
          Accounts
        </div>

        {accounts.map(a => (
          <div key={a.label} style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '5px 10px',
            borderBottom: '1px solid var(--border)'
          }}>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{a.label}</span>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-primary)' }}>{a.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
