'use client'
import { useEffect, useRef, useState } from 'react'
import LeftPanel from '@/components/panels/LeftPanel'
import RightPanel from '@/components/panels/RightPanel'

const percentiles = [
  { label: '95th Percentile', value: '$10.16M', sub: 'Best case outcome', color: 'var(--green)' },
  { label: '75th Percentile', value: '$8.24M', sub: 'Above average', color: 'var(--cyan)' },
  { label: '50th Percentile', value: '$6.82M', sub: 'Median outcome', color: 'var(--orange)' },
  { label: '25th Percentile', value: '$4.91M', sub: 'Below average', color: 'var(--yellow)' },
  { label: '5th Percentile', value: '$3.48M', sub: 'Worst case outcome', color: 'var(--red)' },
]

const simStats = [
  { label: 'Total Simulations', value: '10,000' },
  { label: 'Success Rate', value: '87%' },
  { label: 'Failure Rate', value: '13%' },
  { label: 'Median Outcome', value: '$6.82M' },
  { label: 'Std Deviation', value: '$1.84M' },
  { label: 'Confidence Band', value: '90%' },
  { label: 'Time Horizon', value: '10 Years' },
  { label: 'Simulated Returns', value: '6.8% avg' },
]

export default function MonteCarlo() {
  const mcRef = useRef<HTMLCanvasElement>(null)
  const distRef = useRef<HTMLCanvasElement>(null)
  const [simCount, setSimCount] = useState(10000)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    loadCharts()
  }, [])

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
    drawMC()
    drawDist()
  }

  function genPath(start: number, ret: number, vol: number, years: number) {
    let val = start
    return Array.from({ length: years }, () => {
      val = val * (1 + ret + (Math.random() - 0.5) * vol)
      return Math.round(val)
    })
  }

  function drawMC() {
    const ctx = mcRef.current?.getContext('2d')
    if (!ctx) return
    // @ts-ignore
    const existing = window.Chart.getChart(mcRef.current)
    if (existing) existing.destroy()

    const years = ['2025','2026','2027','2028','2029','2030','2031','2032','2033','2034','2035']
    const paths = Array.from({ length: 60 }, () => ({
      data: [2940, ...genPath(2940, 0.04 + Math.random() * 0.09, 0.08 + Math.random() * 0.14, 10)],
      color: `rgba(255,102,0,${0.04 + Math.random() * 0.08})`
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
          { data: [2940,3320,3760,4820,5460,6180,7000,7920,8970,9500,10160], borderColor: '#00cc44', borderWidth: 2.5, pointRadius: 0, fill: false, tension: 0.4 },
          { data: [2940,3180,3440,3720,4020,4350,4710,5100,5530,5990,6820], borderColor: '#ff6600', borderWidth: 2.5, pointRadius: 0, fill: false, tension: 0.4 },
          { data: [2940,2800,2750,2700,2650,2800,2900,3100,3200,3350,3480], borderColor: '#ff2244', borderWidth: 2.5, pointRadius: 0, fill: false, tension: 0.4 },
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
          x: { grid: { color: '#161616' }, ticks: { color: '#444', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: {
            grid: { color: '#161616' },
            ticks: { color: '#444', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v: any) => `$${(v/1000).toFixed(0)}M` }
          }
        }
      }
    })
  }

  function drawDist() {
    const ctx = distRef.current?.getContext('2d')
    if (!ctx) return
    // @ts-ignore
    const existing = window.Chart.getChart(distRef.current)
    if (existing) existing.destroy()

    const labels = ['<$3M','$3-4M','$4-5M','$5-6M','$6-7M','$7-8M','$8-9M','$9-10M','>$10M']
    const data = [3, 8, 14, 19, 22, 16, 10, 5, 3]
    const colors = data.map((_, i) => {
      if (i <= 1) return 'rgba(255,34,68,0.7)'
      if (i <= 3) return 'rgba(255,204,0,0.7)'
      if (i === 4) return 'rgba(255,102,0,0.7)'
      return 'rgba(0,204,68,0.7)'
    })

    // @ts-ignore
    new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderColor: colors.map(c => c.replace('0.7', '1')),
          borderWidth: 1
        }]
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
            callbacks: { label: (ctx: any) => ` ${ctx.raw}% of simulations` }
          }
        },
        scales: {
          x: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: {
            grid: { color: '#1a1a1a' },
            ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v: any) => `${v}%` }
          }
        }
      }
    })
  }

  function rerunSim() {
    setRunning(true)
    setTimeout(() => {
      drawMC()
      drawDist()
      setRunning(false)
    }, 1200)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', height: '100%', overflow: 'hidden' }}>
      <LeftPanel />

      <div style={{ borderRight: '1px solid var(--border)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

        {/* CONTROLS */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)', display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '2px' }}>SIMULATIONS</span>
          {[1000, 5000, 10000].map(n => (
            <div
              key={n}
              onClick={() => setSimCount(n)}
              style={{
                padding: '4px 10px',
                fontSize: '9px',
                fontFamily: 'IBM Plex Mono',
                border: `1px solid ${simCount === n ? 'var(--orange)' : 'var(--border-bright)'}`,
                color: simCount === n ? 'var(--orange)' : 'var(--text-secondary)',
                background: simCount === n ? 'var(--orange-glow)' : 'transparent',
                cursor: 'pointer',
                letterSpacing: '1px'
              }}
            >
              {n.toLocaleString()}
            </div>
          ))}
          <button
            onClick={rerunSim}
            style={{
              marginLeft: 'auto',
              padding: '4px 14px',
              fontSize: '9px',
              fontFamily: 'IBM Plex Mono',
              background: running ? 'var(--border-bright)' : 'var(--orange)',
              border: 'none',
              color: running ? 'var(--text-dim)' : '#000',
              cursor: running ? 'not-allowed' : 'pointer',
              fontWeight: 700,
              letterSpacing: '1px'
            }}
          >
            {running ? 'RUNNING...' : '▶ RUN SIMULATION'}
          </button>
        </div>

        {/* PERCENTILE METRICS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', borderBottom: '1px solid var(--border)' }}>
          {percentiles.map(p => (
            <div key={p.label} style={{ padding: '10px', borderRight: '1px solid var(--border)' }}>
              <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '4px' }}>{p.label}</div>
              <div style={{ fontSize: '15px', fontWeight: 700, color: p.color }}>{p.value}</div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>{p.sub}</div>
            </div>
          ))}
        </div>

        {/* MC PATHS CHART */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '6px' }}>
            SIMULATION PATHS · {simCount.toLocaleString()} RUNS · 10-YEAR HORIZON
          </div>
          <div style={{ height: '220px', position: 'relative' }}>
            <canvas ref={mcRef} />
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
            {[
              { color: '#00cc44', label: '95th Percentile' },
              { color: '#ff6600', label: '50th Percentile' },
              { color: '#ff2244', label: '5th Percentile' },
              { color: 'rgba(255,102,0,0.3)', label: 'Individual Paths' },
            ].map(l => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '9px', color: 'var(--text-secondary)' }}>
                <div style={{ width: '8px', height: '3px', background: l.color, borderRadius: '1px' }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>

        {/* DISTRIBUTION CHART */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '6px' }}>
            OUTCOME DISTRIBUTION · FINAL PORTFOLIO VALUE
          </div>
          <div style={{ height: '160px', position: 'relative' }}>
            <canvas ref={distRef} />
          </div>
        </div>

        {/* STATS GRID */}
        <div style={{ padding: '10px' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            SIMULATION STATISTICS
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' }}>
            {simStats.map(s => (
              <div key={s.label} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '5px 8px',
                borderBottom: '1px solid var(--border)',
                borderRight: '1px solid var(--border)'
              }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{s.label}</span>
                <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-primary)' }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
      <RightPanel />
    </div>
  )
}
