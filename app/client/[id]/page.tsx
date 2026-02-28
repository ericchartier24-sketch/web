'use client'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import { useClients } from '@/lib/clientStore'
import LeftPanel from '@/components/panels/LeftPanel'
import RightPanel from '@/components/panels/RightPanel'

const scenarios = [
  { label: 'Conservative', return: '4.2%', value: '$5.1M', color: 'var(--cyan)' },
  { label: 'Moderate', return: '6.8%', value: '$6.8M', color: 'var(--orange)' },
  { label: 'Aggressive', return: '9.4%', value: '$9.2M', color: 'var(--green)' },
  { label: 'Stress Test', return: '1.8%', value: '$3.6M', color: 'var(--red)' },
]

const assumptions = [
  { label: 'Starting Portfolio', value: '$2.94M' },
  { label: 'Annual Contribution', value: '$48,000' },
  { label: 'Retirement Year', value: '2031' },
  { label: 'Withdrawal Rate', value: '4.0%' },
  { label: 'Inflation Rate', value: '2.8%' },
  { label: 'Tax Rate', value: '32%' },
  { label: 'Social Security', value: '$42,000/yr' },
  { label: 'Pension', value: 'None' },
]

export default function ClientProjections() {
  const { id } = useParams()
  const { getClient } = useClients()
  const client = getClient(id as string)
  const chartRef = useRef<HTMLCanvasElement>(null)
  const incomeRef = useRef<HTMLCanvasElement>(null)
  const [activeScenario, setActiveScenario] = useState(1)

  useEffect(() => {
    loadCharts()
  }, [activeScenario])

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
    drawWealthChart()
    drawIncomeChart()
  }

  function drawWealthChart() {
    const ctx = chartRef.current?.getContext('2d')
    if (!ctx) return
    // @ts-ignore
    const existing = window.Chart.getChart(chartRef.current)
    if (existing) existing.destroy()

    const years = ['2025','2026','2027','2028','2029','2030','2031','2032','2033','2034','2035']
    const datasets = [
      { data: [2940,3120,3310,3510,3720,3940,4170,4420,4680,4960,5240], color: 'var(--cyan)', label: 'Conservative' },
      { data: [2940,3180,3440,3720,4020,4350,4710,5100,5530,5990,6820], color: '#ff6600', label: 'Moderate' },
      { data: [2940,3260,3620,4020,4470,4970,5530,6160,6870,7670,8580], color: 'var(--green)', label: 'Aggressive' },
      { data: [2940,3010,3050,3080,3040,3010,3060,3110,3200,3320,3480], color: 'var(--red)', label: 'Stress' },
    ]

    // @ts-ignore
    new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: datasets.map((d, i) => ({
          label: d.label,
          data: d.data,
          borderColor: d.color,
          backgroundColor: i === activeScenario ? 'rgba(255,102,0,0.06)' : 'transparent',
          borderWidth: i === activeScenario ? 2 : 1,
          pointRadius: i === activeScenario ? 3 : 0,
          tension: 0.4,
          fill: i === activeScenario
        }))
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
            callbacks: { label: (ctx: any) => ` $${(ctx.raw/1000).toFixed(2)}M` }
          }
        },
        scales: {
          x: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: {
            grid: { color: '#1a1a1a' },
            ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v: any) => `$${(v/1000).toFixed(1)}M` }
          }
        }
      }
    })
  }

  function drawIncomeChart() {
    const ctx = incomeRef.current?.getContext('2d')
    if (!ctx) return
    // @ts-ignore
    const existing = window.Chart.getChart(incomeRef.current)
    if (existing) existing.destroy()

    // @ts-ignore
    new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['2031','2032','2033','2034','2035','2036','2037','2038','2039','2040'],
        datasets: [
          {
            label: 'Portfolio Income',
            data: [142,138,134,130,126,122,118,114,110,106],
            backgroundColor: 'rgba(255,102,0,0.7)',
            borderColor: '#ff6600',
            borderWidth: 1
          },
          {
            label: 'Social Security',
            data: [42,43,44,45,46,47,48,49,50,51],
            backgroundColor: 'rgba(0,204,68,0.7)',
            borderColor: '#00cc44',
            borderWidth: 1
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
            callbacks: { label: (ctx: any) => ` $${ctx.raw}K/yr` }
          }
        },
        scales: {
          x: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v: any) => `$${v}K` } }
        }
      }
    })
  }

  if (!client) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>
      CLIENT NOT FOUND
    </div>
  )

  if (!client.hasData) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
      <div style={{ fontSize: '32px' }}>📈</div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>NO PROJECTIONS YET</div>
      <div style={{ fontSize: '10px', color: 'var(--text-secondary)', letterSpacing: '1px' }}>Add portfolio data to generate projections for {client.name}</div>
    </div>
  )

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', height: '100%', overflow: 'hidden' }}>
      <LeftPanel />
      <div style={{ borderRight: '1px solid var(--border)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

        {/* SCENARIO SELECTOR */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)', display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '2px', marginRight: '4px' }}>SCENARIO</span>
          {scenarios.map((s, i) => (
            <div
              key={s.label}
              onClick={() => setActiveScenario(i)}
              style={{
                padding: '4px 12px',
                fontSize: '9px',
                fontFamily: 'IBM Plex Mono',
                border: `1px solid ${i === activeScenario ? s.color : 'var(--border-bright)'}`,
                color: i === activeScenario ? s.color : 'var(--text-secondary)',
                background: i === activeScenario ? 'rgba(255,102,0,0.08)' : 'transparent',
                cursor: 'pointer',
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}
            >
              {s.label}
            </div>
          ))}
        </div>

        {/* SCENARIO METRICS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid var(--border)' }}>
          {scenarios.map((s, i) => (
            <div key={s.label} style={{
              padding: '10px',
              borderRight: '1px solid var(--border)',
              background: i === activeScenario ? 'var(--orange-glow)' : 'transparent'
            }}>
              <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '4px' }}>{s.label}</div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>{s.return} avg return</div>
            </div>
          ))}
        </div>

        {/* WEALTH PROJECTION CHART */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>
            WEALTH PROJECTION · {client.name.toUpperCase()} · 10-YEAR
          </div>
          <div style={{ height: '220px', position: 'relative' }}>
            <canvas ref={chartRef} />
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
            {scenarios.map(s => (
              <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '9px', color: 'var(--text-secondary)' }}>
                <div style={{ width: '8px', height: '3px', background: s.color, borderRadius: '1px' }} />
                {s.label}
              </div>
            ))}
          </div>
        </div>

        {/* INCOME CHART */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>
            PROJECTED RETIREMENT INCOME · 2031-2040
          </div>
          <div style={{ height: '180px', position: 'relative' }}>
            <canvas ref={incomeRef} />
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
            {[{ color: '#ff6600', label: 'Portfolio Withdrawals' }, { color: '#00cc44', label: 'Social Security' }].map(l => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '9px', color: 'var(--text-secondary)' }}>
                <div style={{ width: '8px', height: '3px', background: l.color, borderRadius: '1px' }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>

        {/* ASSUMPTIONS */}
        <div style={{ padding: '10px' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            PROJECTION ASSUMPTIONS
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            {assumptions.map(a => (
              <div key={a.label} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '5px 8px',
                borderBottom: '1px solid var(--border)',
                borderRight: '1px solid var(--border)'
              }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{a.label}</span>
                <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-primary)' }}>{a.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
      <RightPanel />
    </div>
  )
}
