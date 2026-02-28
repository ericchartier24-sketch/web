'use client'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import { useClients } from '@/lib/clientStore'

export default function ClientProjections() {
  const { id } = useParams()
  const { getClient } = useClients()
  const client = getClient(id as string)
  const wealthRef = useRef(null)
  const incomeRef = useRef(null)
  const savingsRef = useRef(null)
  const [activeScenario, setActiveScenario] = useState(1)
  const [timeHorizon, setTimeHorizon] = useState(10)
  const [retireAge, setRetireAge] = useState(65)
  const [monthlyContrib, setMonthlyContrib] = useState(4000)
  const [expectedReturn, setExpectedReturn] = useState(6.8)

  // Parse portfolio value from client string e.g. "$2.94M" or "$840K"
  function parsePortfolioValue(str: string): number {
    if (!str) return 0
    const clean = str.replace('$', '').trim()
    if (clean.endsWith('M')) return parseFloat(clean) * 1000000
    if (clean.endsWith('K')) return parseFloat(clean) * 1000
    return parseFloat(clean) || 0
  }

  const startVal = client ? parsePortfolioValue(client.portfolio) : 0

  const scenarios = [
    { label: 'Conservative', return: 4.2, color: '#00aacc' },
    { label: 'Moderate', return: expectedReturn, color: '#ff6600' },
    { label: 'Aggressive', return: 9.4, color: '#00cc44' },
    { label: 'Stress Test', return: 1.8, color: '#ff2244' },
  ]

  useEffect(() => { if (client?.hasData) loadCharts() }, [activeScenario, timeHorizon, monthlyContrib, expectedReturn, client])

  async function loadCharts() {
    if (typeof window !== 'undefined' && !window.Chart) {
      await new Promise((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js'
        script.onload = () => resolve(true)
        document.head.appendChild(script)
      })
    }
    drawWealthChart()
    drawIncomeChart()
    drawSavingsChart()
  }

  function projectWealth(start, annualReturn, years, monthlyContribution) {
    const data = [start]
    let val = start
    for (let i = 0; i < years; i++) {
      val = val * (1 + annualReturn / 100) + monthlyContribution * 12
      data.push(Math.round(val))
    }
    return data
  }

  function drawWealthChart() {
    const ctx = wealthRef.current?.getContext('2d')
    if (!ctx) return
    const existing = window.Chart?.getChart(wealthRef.current)
    if (existing) existing.destroy()
    const startYear = 2025
    const labels = Array.from({ length: timeHorizon + 1 }, (_, i) => (startYear + i).toString())
    new window.Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: scenarios.map((s, i) => ({
          label: s.label,
          data: projectWealth(startVal, s.return, timeHorizon, monthlyContrib),
          borderColor: s.color,
          backgroundColor: i === activeScenario ? s.color + '15' : 'transparent',
          borderWidth: i === activeScenario ? 2.5 : 1,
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
          tooltip: { backgroundColor: '#111', borderColor: '#ff6600', borderWidth: 1, titleColor: '#ff6600', bodyColor: '#e8e8e8', callbacks: { label: (ctx) => ' $' + (ctx.raw/1000000).toFixed(2) + 'M' } }
        },
        scales: {
          x: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v) => '$' + (v/1000000).toFixed(1) + 'M' } }
        }
      }
    })
  }

  function drawIncomeChart() {
    const ctx = incomeRef.current?.getContext('2d')
    if (!ctx) return
    const existing = window.Chart?.getChart(incomeRef.current)
    if (existing) existing.destroy()
    const retireYear = 2025 + (retireAge - 55)
    const labels = Array.from({ length: 10 }, (_, i) => (retireYear + i).toString())
    const portfolioVal = projectWealth(startVal, expectedReturn, retireAge - 55, monthlyContrib).slice(-1)[0]
    const annualWithdrawal = portfolioVal * 0.04
    new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Portfolio Withdrawals', data: Array.from({ length: 10 }, (_, i) => Math.round(annualWithdrawal / 1000 * (1 - i * 0.01))), backgroundColor: 'rgba(255,102,0,0.7)', borderColor: '#ff6600', borderWidth: 1 },
          { label: 'Social Security', data: Array.from({ length: 10 }, (_, i) => 42 + i), backgroundColor: 'rgba(0,204,68,0.7)', borderColor: '#00cc44', borderWidth: 1 },
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#111', borderColor: '#ff6600', borderWidth: 1, titleColor: '#ff6600', bodyColor: '#e8e8e8', callbacks: { label: (ctx) => ' $' + ctx.raw + 'K/yr' } } },
        scales: {
          x: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v) => '$' + v + 'K' } }
        }
      }
    })
  }

  function drawSavingsChart() {
    const ctx = savingsRef.current?.getContext('2d')
    if (!ctx) return
    const existing = window.Chart?.getChart(savingsRef.current)
    if (existing) existing.destroy()
    const startYear = 2025
    const labels = Array.from({ length: timeHorizon + 1 }, (_, i) => (startYear + i).toString())
    const contributions = Array.from({ length: timeHorizon + 1 }, (_, i) => Math.round(monthlyContrib * 12 * i / 1000))
    const growth = projectWealth(startVal, expectedReturn, timeHorizon, monthlyContrib).map((v, i) => Math.round((v - startVal - monthlyContrib * 12 * i) / 1000))
    new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Contributions', data: contributions, backgroundColor: 'rgba(0,170,204,0.7)', borderColor: '#00aacc', borderWidth: 1 },
          { label: 'Investment Growth', data: growth, backgroundColor: 'rgba(255,102,0,0.7)', borderColor: '#ff6600', borderWidth: 1 },
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#111', borderColor: '#ff6600', borderWidth: 1, titleColor: '#ff6600', bodyColor: '#e8e8e8', callbacks: { label: (ctx) => ' $' + ctx.raw + 'K' } } },
        scales: {
          x: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v) => '$' + v + 'K' } }
        }
      }
    })
  }

  if (!client) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>CLIENT NOT FOUND</div>
  )

  if (!client.hasData) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
      <div style={{ fontSize: '32px' }}>📈</div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>NO PROJECTIONS YET</div>
      <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Complete account setup first to generate projections for {client.name}</div>
    </div>
  )

  const projectedValue = projectWealth(startVal, expectedReturn, timeHorizon, monthlyContrib).slice(-1)[0]
  const retirementIncome = projectedValue * 0.04
  const totalContributions = monthlyContrib * 12 * timeHorizon
  const investmentGrowth = projectedValue - startVal - totalContributions
  const startValDisplay = startVal >= 1000000 ? '$' + (startVal/1000000).toFixed(2) + 'M' : '$' + (startVal/1000).toFixed(0) + 'K'

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
          <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · WEALTH PROJECTIONS · {timeHorizon}-YEAR OUTLOOK · STARTING {startValDisplay}</div>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {[10, 20, 30].map(y => (
            <div key={y} onClick={() => setTimeHorizon(y)} style={{ padding: '4px 10px', fontSize: '9px', fontFamily: 'IBM Plex Mono', border: '1px solid ' + (timeHorizon === y ? 'var(--orange)' : 'var(--border-bright)'), color: timeHorizon === y ? 'var(--orange)' : 'var(--text-secondary)', background: timeHorizon === y ? 'var(--orange-glow)' : 'transparent', cursor: 'pointer', letterSpacing: '1px' }}>
              {y}Y
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {[
          { label: 'Starting Portfolio', value: startValDisplay, sub: 'Current value', color: 'var(--cyan)' },
          { label: 'Projected Value', value: '$' + (projectedValue/1000000).toFixed(2) + 'M', sub: timeHorizon + '-year base case', color: 'var(--green)' },
          { label: 'Retirement Income', value: '$' + Math.round(retirementIncome/1000) + 'K/yr', sub: '4% withdrawal rule', color: 'var(--orange)' },
          { label: 'Investment Growth', value: '$' + (investmentGrowth/1000000).toFixed(2) + 'M', sub: 'Compounding returns', color: 'var(--green)' },
        ].map(m => (
          <div key={m.label} style={{ padding: '12px 16px', borderRight: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '4px' }}>{m.label}</div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: m.color }}>{m.value}</div>
            <div style={{ fontSize: '8px', color: 'var(--text-secondary)', marginTop: '2px' }}>{m.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', flex: 1, minHeight: 0 }}>

        <div style={{ overflowY: 'auto', borderRight: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '8px 12px', gap: '8px', alignItems: 'center', background: 'var(--bg-panel)' }}>
            <span style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '2px', marginRight: '4px' }}>SCENARIO</span>
            {scenarios.map((s, i) => (
              <div key={s.label} onClick={() => setActiveScenario(i)} style={{ padding: '4px 12px', fontSize: '9px', fontFamily: 'IBM Plex Mono', border: '1px solid ' + (i === activeScenario ? s.color : 'var(--border-bright)'), color: i === activeScenario ? s.color : 'var(--text-secondary)', background: i === activeScenario ? s.color + '15' : 'transparent', cursor: 'pointer', letterSpacing: '1px', textTransform: 'uppercase' }}>
                {s.label} {s.return}%
              </div>
            ))}
          </div>

          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>WEALTH PROJECTION · {client.name.toUpperCase()} · {timeHorizon}-YEAR</div>
            <div style={{ height: '240px', position: 'relative' }}><canvas ref={wealthRef} /></div>
            <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
              {scenarios.map(s => (
                <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '9px', color: 'var(--text-secondary)' }}>
                  <div style={{ width: '8px', height: '3px', background: s.color, borderRadius: '1px' }} />
                  {s.label}
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>PROJECTED RETIREMENT INCOME · 10 YEARS POST-RETIREMENT</div>
            <div style={{ height: '180px', position: 'relative' }}><canvas ref={incomeRef} /></div>
          </div>

          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>CONTRIBUTIONS VS INVESTMENT GROWTH</div>
            <div style={{ height: '180px', position: 'relative' }}><canvas ref={savingsRef} /></div>
          </div>
        </div>

        <div style={{ overflowY: 'auto', background: 'var(--bg-panel)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>PROJECTION INPUTS</div>
          </div>
          <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)', letterSpacing: '1px' }}>MONTHLY CONTRIBUTION</span>
                <span style={{ fontSize: '10px', color: 'var(--orange)', fontWeight: 700 }}>${monthlyContrib.toLocaleString()}</span>
              </div>
              <input type="range" min={500} max={20000} step={500} value={monthlyContrib} onChange={e => setMonthlyContrib(parseInt(e.target.value))} style={{ width: '100%', accentColor: '#ff6600' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>$500</span>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>$20,000</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)', letterSpacing: '1px' }}>EXPECTED RETURN</span>
                <span style={{ fontSize: '10px', color: 'var(--orange)', fontWeight: 700 }}>{expectedReturn}%</span>
              </div>
              <input type="range" min={1} max={15} step={0.1} value={expectedReturn} onChange={e => setExpectedReturn(parseFloat(e.target.value))} style={{ width: '100%', accentColor: '#ff6600' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>1%</span>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>15%</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)', letterSpacing: '1px' }}>RETIREMENT AGE</span>
                <span style={{ fontSize: '10px', color: 'var(--orange)', fontWeight: 700 }}>{retireAge}</span>
              </div>
              <input type="range" min={55} max={75} step={1} value={retireAge} onChange={e => setRetireAge(parseInt(e.target.value))} style={{ width: '100%', accentColor: '#ff6600' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>55</span>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>75</span>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
              <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>SCENARIO BREAKDOWN</div>
              {scenarios.map(s => {
                const val = projectWealth(startVal, s.return, timeHorizon, monthlyContrib).slice(-1)[0]
                return (
                  <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: s.color }} />
                      <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{s.label}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: s.color }}>${(val/1000000).toFixed(2)}M</div>
                      <div style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{s.return}% return</div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
              <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>ASSUMPTIONS</div>
              {[
                { label: 'Starting Value', value: startValDisplay },
                { label: 'Risk Profile', value: client.riskLabel },
                { label: 'Inflation Rate', value: '2.8%' },
                { label: 'Withdrawal Rate', value: '4.0%' },
                { label: 'Tax Rate', value: '32%' },
                { label: 'Social Security', value: '$42K/yr' },
              ].map(a => (
                <div key={a.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{a.label}</span>
                  <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-primary)' }}>{a.value}</span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
