'use client'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import { useClients } from '@/lib/clientStore'

export default function ClientMonteCarlo() {
  const { id } = useParams()
  const { getClient } = useClients()
  const client = getClient(id as string)
  const chartRef = useRef(null)
  const histRef = useRef(null)
  const [runs, setRuns] = useState(1000)
  const [loading, setLoading] = useState(false)
  const [ran, setRan] = useState(false)
  const [withdrawalRate, setWithdrawalRate] = useState(4)
  const [timeHorizon, setTimeHorizon] = useState(30)
  const [results, setResults] = useState(null)

  function parsePortfolioValue(str: string): number {
    if (!str) return 0
    const clean = str.replace('$', '').trim()
    if (clean.endsWith('M')) return parseFloat(clean) * 1000000
    if (clean.endsWith('K')) return parseFloat(clean) * 1000
    return parseFloat(clean) || 0
  }

  const startVal = client ? parsePortfolioValue(client.portfolio) : 0

  async function loadChartJS() {
    if (typeof window !== 'undefined' && !window.Chart) {
      await new Promise((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js'
        script.onload = () => resolve(true)
        document.head.appendChild(script)
      })
    }
  }

  function generatePaths(numPaths, years) {
    const paths = []
    for (let p = 0; p < numPaths; p++) {
      let val = startVal
      const path = [val]
      for (let y = 0; y < years; y++) {
        const annualReturn = (Math.random() * 0.38) - 0.10
        const withdrawal = val * (withdrawalRate / 100)
        val = val * (1 + annualReturn) - withdrawal
        if (val < 0) val = 0
        path.push(Math.round(val))
      }
      paths.push(path)
    }
    return paths
  }

  function getPercentile(paths, year, pct) {
    const vals = paths.map(p => p[year]).sort((a, b) => a - b)
    const idx = Math.floor((pct / 100) * vals.length)
    return vals[Math.min(idx, vals.length - 1)] || 0
  }

  async function runSimulation() {
    setLoading(true)
    await loadChartJS()
    await new Promise(r => setTimeout(r, 300))

    const allPaths = generatePaths(runs, timeHorizon)
    const displayPaths = allPaths.slice(0, 80)
    const labels = Array.from({ length: timeHorizon + 1 }, (_, i) => (2025 + i).toString())

    const p95 = labels.map((_, i) => getPercentile(allPaths, i, 95))
    const p50 = labels.map((_, i) => getPercentile(allPaths, i, 50))
    const p5  = labels.map((_, i) => getPercentile(allPaths, i, 5))

    const successCount = allPaths.filter(p => p[timeHorizon] > 0).length
    const successRate = Math.round((successCount / runs) * 100)

    setResults({ p95, p50, p5, successRate, allPaths })

    const ctx = chartRef.current?.getContext('2d')
    if (ctx) {
      const existing = window.Chart?.getChart(chartRef.current)
      if (existing) existing.destroy()

      const datasets = displayPaths.map((path) => ({
        data: path,
        borderColor: 'rgba(255,102,0,0.12)',
        backgroundColor: 'transparent',
        borderWidth: 1,
        pointRadius: 0,
        tension: 0.3,
        fill: false
      }))

      datasets.push({
        label: '95th',
        data: p95,
        borderColor: '#00cc44',
        backgroundColor: 'transparent',
        borderWidth: 2.5,
        pointRadius: 0,
        tension: 0.4,
        fill: false
      })
      datasets.push({
        label: 'Median',
        data: p50,
        borderColor: '#ff6600',
        backgroundColor: 'transparent',
        borderWidth: 2.5,
        pointRadius: 0,
        tension: 0.4,
        fill: false
      })
      datasets.push({
        label: '5th',
        data: p5,
        borderColor: '#ff2244',
        backgroundColor: 'transparent',
        borderWidth: 2.5,
        pointRadius: 0,
        tension: 0.4,
        fill: false
      })

      new window.Chart(ctx, {
        type: 'line',
        data: { labels, datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 800 },
          plugins: {
            legend: { display: false },
            tooltip: {
              filter: (item) => item.datasetIndex >= displayPaths.length,
              backgroundColor: '#111',
              borderColor: '#ff6600',
              borderWidth: 1,
              titleColor: '#ff6600',
              bodyColor: '#e8e8e8',
              titleFont: { family: 'IBM Plex Mono', size: 10 },
              bodyFont: { family: 'IBM Plex Mono', size: 10 },
              callbacks: { label: (ctx) => ' $' + (ctx.raw/1000000).toFixed(2) + 'M' }
            }
          },
          scales: {
            x: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, maxTicksLimit: 10 } },
            y: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v) => '$' + (v/1000000).toFixed(1) + 'M' } }
          }
        }
      })
    }

    const finalVals = allPaths.map(p => p[timeHorizon])
    const bucketSize = 1000000
    const numBuckets = 11
    const histData = Array.from({ length: numBuckets }, (_, b) =>
      finalVals.filter(v => v >= b * bucketSize && v < (b + 1) * bucketSize).length
    )

    const hctx = histRef.current?.getContext('2d')
    if (hctx) {
      const existing = window.Chart?.getChart(histRef.current)
      if (existing) existing.destroy()
      new window.Chart(hctx, {
        type: 'bar',
        data: {
          labels: Array.from({ length: numBuckets }, (_, b) => '$' + b + 'M'),
          datasets: [{
            data: histData,
            backgroundColor: Array.from({ length: numBuckets }, (_, b) =>
              b < 2 ? 'rgba(255,34,68,0.8)' : b < 4 ? 'rgba(255,204,0,0.8)' : 'rgba(255,102,0,0.8)'
            ),
            borderColor: Array.from({ length: numBuckets }, (_, b) =>
              b < 2 ? '#ff2244' : b < 4 ? '#ffcc00' : '#ff6600'
            ),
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
              callbacks: { label: (ctx) => ' ' + ctx.raw + ' simulations' }
            }
          },
          scales: {
            x: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
            y: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } }
          }
        }
      })
    }

    setLoading(false)
    setRan(true)
  }

  if (!client) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>CLIENT NOT FOUND</div>
  )

  if (!client.hasData) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
      <div style={{ fontSize: '32px' }}>🎲</div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>NO SIMULATION DATA YET</div>
      <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Complete account setup first to run Monte Carlo simulations for {client.name}</div>
    </div>
  )

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
          <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · MONTE CARLO SIMULATION · {runs.toLocaleString()} RUNS · {timeHorizon}-YEAR HORIZON</div>
        </div>
        <button onClick={runSimulation} disabled={loading} style={{ padding: '8px 20px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: loading ? '#333' : 'var(--orange)', border: 'none', color: loading ? '#888' : '#000', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 700, letterSpacing: '2px' }}>
          {loading ? 'SIMULATING...' : 'RUN SIMULATION'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', flex: 1, minHeight: 0 }}>

        <div style={{ overflowY: 'auto', borderRight: '1px solid var(--border)' }}>
          {!ran ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '16px' }}>
              <div style={{ fontSize: '48px' }}>🎲</div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>READY TO SIMULATE</div>
              <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '300px', lineHeight: 1.6 }}>
                Configure inputs on the right panel then click Run Simulation to generate {runs.toLocaleString()} Monte Carlo paths
              </div>
              <button onClick={runSimulation} style={{ padding: '10px 28px', fontSize: '11px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>
                RUN SIMULATION
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', borderBottom: '1px solid var(--border)' }}>
                {[
                  { label: '95th Percentile', value: results ? '$' + (results.p95[timeHorizon]/1000000).toFixed(2) + 'M' : '-', color: 'var(--green)' },
                  { label: '75th Percentile', value: results ? '$' + (getPercentile(generatePaths(200, timeHorizon), timeHorizon, 75)/1000000).toFixed(2) + 'M' : '-', color: 'var(--green)' },
                  { label: 'Median (50th)', value: results ? '$' + (results.p50[timeHorizon]/1000000).toFixed(2) + 'M' : '-', color: 'var(--orange)' },
                  { label: '25th Percentile', value: results ? '$' + (getPercentile(generatePaths(200, timeHorizon), timeHorizon, 25)/1000000).toFixed(2) + 'M' : '-', color: 'var(--yellow)' },
                  { label: '5th Percentile', value: results ? '$' + (results.p5[timeHorizon]/1000000).toFixed(2) + 'M' : '-', color: 'var(--red)' },
                ].map(m => (
                  <div key={m.label} style={{ padding: '10px 12px', borderRight: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
                    <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', marginBottom: '4px' }}>{m.label}</div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: m.color }}>{m.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>
                  SIMULATION PATHS · {runs.toLocaleString()} RUNS · {timeHorizon}-YEAR OUTLOOK
                </div>
                <div style={{ height: '280px', position: 'relative' }}>
                  <canvas ref={chartRef} />
                </div>
                <div style={{ display: 'flex', gap: '20px', marginTop: '10px' }}>
                  {[
                    { color: '#00cc44', label: '95th Percentile' },
                    { color: '#ff6600', label: 'Median (50th)' },
                    { color: '#ff2244', label: '5th Percentile' },
                    { color: 'rgba(255,102,0,0.4)', label: 'Simulation Paths' }
                  ].map(l => (
                    <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '9px', color: 'var(--text-secondary)' }}>
                      <div style={{ width: '16px', height: '3px', background: l.color, borderRadius: '1px' }} />
                      {l.label}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ padding: '12px 16px' }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>
                  OUTCOME DISTRIBUTION · FINAL PORTFOLIO VALUE AT YEAR {timeHorizon}
                </div>
                <div style={{ height: '200px', position: 'relative' }}>
                  <canvas ref={histRef} />
                </div>
              </div>
            </>
          )}
        </div>

        <div style={{ overflowY: 'auto', background: 'var(--bg-panel)' }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>SIMULATION INPUTS</div>
          </div>
          <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

            <div>
              <div style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '8px' }}>NUMBER OF RUNS</div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[1000, 5000, 10000].map(r => (
                  <div key={r} onClick={() => setRuns(r)} style={{ flex: 1, padding: '6px', textAlign: 'center', fontSize: '9px', fontFamily: 'IBM Plex Mono', border: '1px solid ' + (runs === r ? 'var(--orange)' : 'var(--border-bright)'), color: runs === r ? 'var(--orange)' : 'var(--text-secondary)', background: runs === r ? 'var(--orange-glow)' : 'transparent', cursor: 'pointer', letterSpacing: '1px' }}>
                    {r.toLocaleString()}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)', letterSpacing: '1px' }}>TIME HORIZON</span>
                <span style={{ fontSize: '10px', color: 'var(--orange)', fontWeight: 700 }}>{timeHorizon} YRS</span>
              </div>
              <input type="range" min={10} max={40} step={5} value={timeHorizon} onChange={e => setTimeHorizon(parseInt(e.target.value))} style={{ width: '100%', accentColor: '#ff6600' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>10 yrs</span>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>40 yrs</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)', letterSpacing: '1px' }}>WITHDRAWAL RATE</span>
                <span style={{ fontSize: '10px', color: 'var(--orange)', fontWeight: 700 }}>{withdrawalRate}%</span>
              </div>
              <input type="range" min={2} max={8} step={0.5} value={withdrawalRate} onChange={e => setWithdrawalRate(parseFloat(e.target.value))} style={{ width: '100%', accentColor: '#ff6600' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>2%</span>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>8%</span>
              </div>
            </div>

            {ran && results && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>RESULTS SUMMARY</div>
                {[
                  { label: 'Success Rate', value: results.successRate + '%', color: results.successRate > 80 ? 'var(--green)' : results.successRate > 60 ? 'var(--yellow)' : 'var(--red)' },
                  { label: 'Failure Rate', value: (100 - results.successRate) + '%', color: 'var(--text-primary)' },
                  { label: 'Simulations', value: runs.toLocaleString(), color: 'var(--text-primary)' },
                  { label: 'Horizon', value: timeHorizon + ' years', color: 'var(--text-primary)' },
                  { label: 'Withdrawal', value: withdrawalRate + '%/yr', color: 'var(--text-primary)' },
                  { label: 'Starting Value', value: client.portfolio, color: 'var(--text-primary)' },
                  { label: 'Risk Profile', value: client.riskLabel, color: 'var(--text-primary)' },
                ].map(a => (
                  <div key={a.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{a.label}</span>
                    <span style={{ fontSize: '9px', fontWeight: 700, color: a.color }}>{a.value}</span>
                  </div>
                ))}
                <div style={{ marginTop: '12px', padding: '10px', background: results.successRate > 80 ? 'rgba(0,204,68,0.08)' : 'rgba(255,34,68,0.08)', border: '1px solid ' + (results.successRate > 80 ? 'rgba(0,204,68,0.3)' : 'rgba(255,34,68,0.3)'), borderLeft: '2px solid ' + (results.successRate > 80 ? 'var(--green)' : 'var(--red)') }}>
                  <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px', marginBottom: '4px' }}>PLAN STATUS</div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: results.successRate > 80 ? 'var(--green)' : results.successRate > 60 ? 'var(--yellow)' : 'var(--red)' }}>
                    {results.successRate > 80 ? 'ON TRACK' : results.successRate > 60 ? 'NEEDS ATTENTION' : 'AT RISK'}
                  </div>
                  <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                    {results.successRate}% of simulations resulted in a positive portfolio balance at year {timeHorizon}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
