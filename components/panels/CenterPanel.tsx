'use client'
import { useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { useClients } from '@/lib/clientStore'

function parsePortfolioValue(str?: string): number {
  if (!str) return 2940000
  const m = str.match(/\$?([\d.]+)([MK]?)/)
  if (!m) return 2940000
  const v = parseFloat(m[1])
  return m[2] === 'M' ? v * 1000000 : m[2] === 'K' ? v * 1000 : v
}

function fmtM(v: number): string {
  return v >= 1000000 ? `$${(v / 1000000).toFixed(2)}M` : `$${Math.round(v / 1000)}K`
}

export default function CenterPanel() {
  const { id } = useParams()
  const { getClient } = useClients()
  const client = getClient(id as string)
  const projRef = useRef<HTMLCanvasElement>(null)
  const mcRef = useRef<HTMLCanvasElement>(null)

  const portfolioVal = parsePortfolioValue(client?.portfolio)
  const startK = Math.round(portfolioVal / 1000)
  const scale = portfolioVal / 2940000
  const gs = client?.goalScore ?? 87

  const s = (base: number) => Math.round(base * scale)

  const allocation = [
    { asset: 'US Equity', pct: 42, value: fmtM(portfolioVal * 0.42), color: '#ff6600' },
    { asset: 'Intl Equity', pct: 18, value: fmtM(portfolioVal * 0.18), color: '#00aacc' },
    { asset: 'Fixed Income', pct: 25, value: fmtM(portfolioVal * 0.25), color: '#00cc44' },
    { asset: 'Alternatives', pct: 10, value: fmtM(portfolioVal * 0.10), color: '#ffcc00' },
    { asset: 'Cash', pct: 5, value: fmtM(portfolioVal * 0.05), color: '#888888' },
  ]

  const simMetrics = [
    { label: 'Projected Value (10Y)', value: fmtM(portfolioVal * 6820 / 2940), sub: 'Base case · 6.8% return', color: 'var(--green)' },
    { label: 'Retirement Income', value: `$${Math.round(portfolioVal * 0.04 / 1000)}K/yr`, sub: '4% withdrawal rule', color: 'var(--orange)' },
    { label: 'Goal Success Rate', value: `${gs}%`, sub: '10,000 simulations', color: 'var(--green)' },
    { label: 'Shortfall Risk', value: fmtM(portfolioVal * 480000 / 2940000), sub: '5th percentile scenario', color: 'var(--text-primary)' },
  ]

  useEffect(() => {
    loadCharts()
  }, [portfolioVal, gs])

  async function loadCharts() {
    // @ts-ignore
    if (typeof window !== 'undefined' && !window.Chart) {
      await new Promise<void>((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js'
        script.onload = () => resolve()
        document.head.appendChild(script)
      })
    }
    drawProjection()
    drawMonteCarlo()
  }

  function drawProjection() {
    const ctx = projRef.current?.getContext('2d')
    if (!ctx) return
    // @ts-ignore
    const existing = window.Chart?.getChart(projRef.current)
    if (existing) existing.destroy()
    // @ts-ignore
    new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: ['2025','2026','2027','2028','2029','2030','2031','2032','2033','2034','2035'],
        datasets: [
          {
            label: 'Bull',
            data: [2940,3320,3760,4260,4820,5460,6180,7000,7920,8970,10160].map(v => s(v)),
            borderColor: '#00cc44',
            borderWidth: 1,
            borderDash: [4,3],
            pointRadius: 0,
            tension: 0.4,
            fill: false
          },
          {
            label: 'Base',
            data: [2940,3180,3440,3720,4020,4350,4710,5100,5530,5990,6820].map(v => s(v)),
            borderColor: '#ff6600',
            backgroundColor: 'rgba(255,102,0,0.08)',
            borderWidth: 2,
            pointRadius: 2,
            pointBackgroundColor: '#ff6600',
            tension: 0.4,
            fill: '+1'
          },
          {
            label: 'Bear',
            data: [2940,3060,3120,3150,3110,3090,3180,3240,3380,3520,3680].map(v => s(v)),
            borderColor: '#ff2244',
            borderWidth: 1,
            borderDash: [4,3],
            pointRadius: 0,
            tension: 0.4,
            fill: false
          },
          {
            label: 'Target',
            data: new Array(11).fill(s(6000)),
            borderColor: '#333',
            borderWidth: 1,
            borderDash: [2,4],
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#111',
            borderColor: '#ff6600',
            borderWidth: 1,
            titleColor: '#ff6600',
            bodyColor: '#e8e8e8',
            titleFont: { family: 'IBM Plex Mono', size: 10 },
            bodyFont: { family: 'IBM Plex Mono', size: 10 },
            callbacks: { label: (ctx: any) => ` $${(ctx.raw/1000).toFixed(1)}M` }
          }
        },
        scales: {
          x: {
            grid: { color: '#1a1a1a' },
            ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } }
          },
          y: {
            grid: { color: '#1a1a1a' },
            ticks: {
              color: '#555',
              font: { family: 'IBM Plex Mono', size: 9 },
              callback: (v: any) => `$${(v/1000).toFixed(1)}M`
            }
          }
        }
      }
    })
  }

  function drawMonteCarlo() {
    const ctx = mcRef.current?.getContext('2d')
    if (!ctx) return
    // @ts-ignore
    const existing = window.Chart?.getChart(mcRef.current)
    if (existing) existing.destroy()
    const years = ['2025','2027','2029','2031','2033','2035']

    function genPath(start: number, ret: number, vol: number) {
      let val = start
      return years.map(() => {
        val = val * (1 + ret + (Math.random() - 0.5) * vol)
        return Math.round(val)
      })
    }

    const paths = Array.from({ length: 40 }, () => ({
      data: genPath(startK, 0.04 + Math.random() * 0.09, 0.08 + Math.random() * 0.12),
      color: `rgba(255,102,0,${0.06 + Math.random() * 0.1})`
    }))

    // @ts-ignore
    new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          ...paths.map(p => ({
            data: p.data,
            borderColor: p.color,
            borderWidth: 1,
            pointRadius: 0,
            fill: false,
            tension: 0.4
          })),
          {
            data: [2940,4350,5800,7200,8900,10900].map(v => s(v)),
            borderColor: '#00cc44',
            borderWidth: 2,
            pointRadius: 0,
            fill: false,
            tension: 0.4
          },
          {
            data: [2940,3180,4020,4710,5530,6820].map(v => s(v)),
            borderColor: '#ff6600',
            borderWidth: 2,
            pointRadius: 0,
            fill: false,
            tension: 0.4
          },
          {
            data: [2940,2800,2600,2900,3200,3600].map(v => s(v)),
            borderColor: '#ff2244',
            borderWidth: 2,
            pointRadius: 0,
            fill: false,
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
          x: {
            grid: { color: '#161616' },
            ticks: { color: '#444', font: { family: 'IBM Plex Mono', size: 9 } }
          },
          y: {
            grid: { color: '#161616' },
            ticks: {
              color: '#444',
              font: { family: 'IBM Plex Mono', size: 9 },
              callback: (v: any) => `$${(v/1000).toFixed(0)}M`
            }
          }
        }
      }
    })
  }

  return (
    <div style={{
      borderRight: '1px solid var(--border)',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column'
    }}>

      {/* PROJECTION CHART */}
      <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', alignItems: 'center' }}>
          {['Projection', 'Historical', 'Comparison'].map((btn, i) => (
            <button key={btn} style={{
              padding: '3px 8px',
              fontSize: '9px',
              fontFamily: 'IBM Plex Mono',
              background: i === 0 ? 'var(--orange-glow)' : 'transparent',
              border: `1px solid ${i === 0 ? 'var(--orange)' : 'var(--border-bright)'}`,
              color: i === 0 ? 'var(--orange)' : 'var(--text-secondary)',
              cursor: 'pointer',
              letterSpacing: '1px',
              textTransform: 'uppercase'
            }}>{btn}</button>
          ))}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
            {['10Y', '20Y', '30Y'].map((btn, i) => (
              <button key={btn} style={{
                padding: '3px 8px',
                fontSize: '9px',
                fontFamily: 'IBM Plex Mono',
                background: i === 0 ? 'var(--orange-glow)' : 'transparent',
                border: `1px solid ${i === 0 ? 'var(--orange)' : 'var(--border-bright)'}`,
                color: i === 0 ? 'var(--orange)' : 'var(--text-secondary)',
                cursor: 'pointer',
                letterSpacing: '1px'
              }}>{btn}</button>
            ))}
          </div>
        </div>

        <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
          WEALTH PROJECTION · <span style={{ color: 'var(--orange)', fontWeight: 700 }}>10-YEAR OUTLOOK</span> · Base Scenario · 6.8% Assumed Return
        </div>

        <div style={{ position: 'relative', height: '200px' }}>
          <canvas ref={projRef} />
        </div>

        <div style={{ display: 'flex', gap: '14px', marginTop: '8px' }}>
          {[
            { color: '#ff6600', label: 'Portfolio Value' },
            { color: '#00cc44', label: 'Bull Scenario (+2σ)' },
            { color: '#ff2244', label: 'Bear Scenario (-2σ)' },
            { color: '#444', label: 'Retirement Target' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '9px', color: 'var(--text-secondary)' }}>
              <div style={{ width: '8px', height: '3px', background: l.color, borderRadius: '1px' }} />
              {l.label}
            </div>
          ))}
        </div>
      </div>

      {/* KEY METRICS */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        {simMetrics.map(m => (
          <div key={m.label} style={{
            padding: '10px',
            borderRight: '1px solid var(--border)',
            borderBottom: '1px solid var(--border)'
          }}>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '4px' }}>{m.label}</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: m.color }}>{m.value}</div>
            <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* MONTE CARLO */}
      <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>
            MONTE CARLO · 10,000 PATHS
          </span>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[
              { label: 'BULL 95th', border: 'var(--green)', color: 'var(--green)', bg: 'rgba(0,204,68,0.08)' },
              { label: 'BASE 50th', border: 'var(--orange)', color: 'var(--orange)', bg: 'var(--orange-glow)' },
              { label: 'BEAR 5th', border: 'var(--red)', color: 'var(--red)', bg: 'rgba(255,34,68,0.08)' },
            ].map(s => (
              <div key={s.label} style={{
                padding: '2px 7px',
                fontSize: '8px',
                fontFamily: 'IBM Plex Mono',
                letterSpacing: '1px',
                border: `1px solid ${s.border}`,
                color: s.color,
                background: s.bg
              }}>{s.label}</div>
            ))}
          </div>
        </div>
        <div style={{ height: '140px', position: 'relative' }}>
          <canvas ref={mcRef} />
        </div>
      </div>

      {/* ALLOCATION */}
      <div style={{ padding: '10px' }}>
        <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
          ASSET ALLOCATION
        </div>
        {allocation.map(a => (
          <div key={a.asset} style={{
            display: 'grid',
            gridTemplateColumns: '80px 1fr 40px 60px',
            gap: '8px',
            alignItems: 'center',
            padding: '4px 0',
            borderBottom: '1px solid var(--border)'
          }}>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{a.asset}</span>
            <div style={{ height: '3px', background: 'var(--border-bright)', borderRadius: '1px', overflow: 'hidden' }}>
              <div style={{ width: `${a.pct}%`, height: '100%', background: a.color, borderRadius: '1px' }} />
            </div>
            <span style={{ fontSize: '9px', color: 'var(--text-primary)', textAlign: 'right' }}>{a.pct}%</span>
            <span style={{ fontSize: '9px', color: 'var(--text-dim)', textAlign: 'right' }}>{a.value}</span>
          </div>
        ))}
      </div>

    </div>
  )
}
