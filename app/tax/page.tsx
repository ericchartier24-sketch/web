'use client'
import { useState, useEffect, useRef } from 'react'
import LeftPanel from '@/components/panels/LeftPanel'
import RightPanel from '@/components/panels/RightPanel'

const taxSummary = [
  { label: 'Est. Tax Liability', value: '$84,200', color: 'var(--red)' },
  { label: 'Effective Rate', value: '22.4%', color: 'var(--yellow)' },
  { label: 'Tax Savings YTD', value: '$12,400', color: 'var(--green)' },
  { label: 'RMD Due 2025', value: '$48,200', color: 'var(--orange)' },
]

const incomeBreakdown = [
  { source: 'W-2 Income (Robert)', amount: '$185,000', taxable: '$185,000', rate: '32%', type: 'Ordinary' },
  { source: 'W-2 Income (Sarah)', amount: '$142,000', taxable: '$142,000', rate: '32%', type: 'Ordinary' },
  { source: 'Dividends', amount: '$18,400', taxable: '$18,400', rate: '15%', type: 'Qualified' },
  { source: 'Capital Gains', amount: '$24,800', taxable: '$24,800', rate: '15%', type: 'Long-term' },
  { source: 'Interest Income', amount: '$8,200', taxable: '$8,200', rate: '32%', type: 'Ordinary' },
  { source: 'Rental Income', amount: '$36,000', taxable: '$28,800', rate: '32%', type: 'Ordinary' },
  { source: '401k Contributions', amount: '-$46,000', taxable: '$0', rate: '0%', type: 'Deferred' },
  { source: 'IRA Contributions', amount: '-$14,000', taxable: '$0', rate: '0%', type: 'Deferred' },
]

const taxLossOpps = [
  { holding: 'VXUS', loss: '-$8,400', action: 'Harvest', priority: 'HIGH', color: 'var(--green)' },
  { holding: 'VNQ', loss: '-$4,200', action: 'Harvest', priority: 'MED', color: 'var(--yellow)' },
  { holding: 'BND', loss: '-$2,100', action: 'Review', priority: 'LOW', color: 'var(--text-secondary)' },
]

const rothOpps = [
  { label: 'Roth Conversion Window', value: '$42,000', sub: 'Before hitting 24% bracket' },
  { label: 'Estimated Tax Cost', value: '$10,080', sub: 'At current 24% marginal rate' },
  { label: '10-Year Tax Savings', value: '$28,400', sub: 'Projected benefit of conversion' },
  { label: 'Break-Even Point', value: '8.2 Years', sub: 'Based on current assumptions' },
]

const deductions = [
  { item: 'Mortgage Interest', amount: '$24,800', status: 'Confirmed' },
  { item: 'Property Taxes', amount: '$12,400', status: 'Confirmed' },
  { item: 'Charitable Donations', amount: '$8,200', status: 'Confirmed' },
  { item: 'Business Expenses', amount: '$4,100', status: 'Review' },
  { item: 'Student Loan Interest', amount: '$0', status: 'N/A' },
  { item: 'HSA Contribution', amount: '$3,850', status: 'Confirmed' },
]

const strategies = [
  { title: 'Tax Loss Harvesting', impact: '-$14,700 liability', detail: 'Harvest losses in VXUS and VNQ before Dec 31 to offset $14,700 in capital gains.', priority: 'HIGH', color: 'var(--green)' },
  { title: 'Roth Conversion', impact: '-$28,400 lifetime', detail: 'Convert $42,000 to Roth this year while in the 24% bracket before RMDs begin.', priority: 'HIGH', color: 'var(--green)' },
  { title: 'Qualified Charitable Dist.', impact: '-$8,200 liability', detail: 'Use QCD from IRA to satisfy $8,200 in charitable goals tax-free.', priority: 'MED', color: 'var(--yellow)' },
  { title: 'Asset Location Optimization', impact: '-$3,200 annually', detail: 'Move bonds to tax-deferred accounts and equities to taxable for better after-tax returns.', priority: 'MED', color: 'var(--yellow)' },
]

export default function Tax() {
  const chartRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    loadChart()
  }, [])

  async function loadChart() {
    // @ts-ignore
    if (typeof window !== 'undefined' && !window.Chart) {
      await new Promise<void>((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js'
        script.onload = () => resolve()
        document.head.appendChild(script)
      })
    }
    drawChart()
  }

  function drawChart() {
    const ctx = chartRef.current?.getContext('2d')
    if (!ctx) return
    // @ts-ignore
    const existing = window.Chart.getChart(chartRef.current)
    if (existing) existing.destroy()

    // @ts-ignore
    new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['2020', '2021', '2022', '2023', '2024', '2025 Est'],
        datasets: [
          {
            label: 'Ordinary Income Tax',
            data: [68400, 72100, 78200, 80100, 82400, 84200],
            backgroundColor: 'rgba(255,102,0,0.7)',
            borderColor: '#ff6600',
            borderWidth: 1
          },
          {
            label: 'Capital Gains Tax',
            data: [8200, 12400, 6800, 9200, 11400, 14800],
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
            callbacks: { label: (ctx: any) => ` $${ctx.raw.toLocaleString()}` }
          }
        },
        scales: {
          x: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: {
            stacked: true,
            grid: { color: '#1a1a1a' },
            ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v: any) => `$${(v/1000).toFixed(0)}K` }
          }
        }
      }
    })
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', height: '100%', overflow: 'hidden' }}>
      <LeftPanel />

      <div style={{ borderRight: '1px solid var(--border)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

        {/* TAX SUMMARY */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', borderBottom: '1px solid var(--border)' }}>
          {taxSummary.map(t => (
            <div key={t.label} style={{ padding: '10px', borderRight: '1px solid var(--border)' }}>
              <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '4px' }}>{t.label}</div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: t.color }}>{t.value}</div>
            </div>
          ))}
        </div>

        {/* TAX HISTORY CHART */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            TAX LIABILITY HISTORY · 6-YEAR TREND
          </div>
          <div style={{ height: '160px', position: 'relative' }}>
            <canvas ref={chartRef} />
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
            {[{ color: '#ff6600', label: 'Ordinary Income Tax' }, { color: '#00cc44', label: 'Capital Gains Tax' }].map(l => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '9px', color: 'var(--text-secondary)' }}>
                <div style={{ width: '8px', height: '3px', background: l.color, borderRadius: '1px' }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>

        {/* INCOME BREAKDOWN */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            INCOME BREAKDOWN · 2025
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 80px 80px 50px 70px',
            padding: '4px 6px',
            borderBottom: '1px solid var(--border-bright)'
          }}>
            {['SOURCE', 'AMOUNT', 'TAXABLE', 'RATE', 'TYPE'].map(h => (
              <span key={h} style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px' }}>{h}</span>
            ))}
          </div>
          {incomeBreakdown.map(row => (
            <div key={row.source} style={{
              display: 'grid',
              gridTemplateColumns: '1fr 80px 80px 50px 70px',
              padding: '5px 6px',
              borderBottom: '1px solid var(--border)'
            }}>
              <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{row.source}</span>
              <span style={{ fontSize: '9px', color: row.amount.startsWith('-') ? 'var(--green)' : 'var(--text-primary)', fontWeight: 600 }}>{row.amount}</span>
              <span style={{ fontSize: '9px', color: 'var(--text-primary)' }}>{row.taxable}</span>
              <span style={{ fontSize: '9px', color: row.rate === '0%' ? 'var(--green)' : 'var(--text-primary)' }}>{row.rate}</span>
              <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>{row.type}</span>
            </div>
          ))}
        </div>

        {/* TAX STRATEGIES */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            ▶ AI TAX STRATEGIES · 2025
          </div>
          {strategies.map((s, i) => (
            <div key={i} style={{
              padding: '8px 10px',
              marginBottom: '6px',
              background: 'var(--orange-glow)',
              border: '1px solid rgba(255,102,0,0.2)',
              borderLeft: `2px solid ${s.color}`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-primary)' }}>{s.title}</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{ fontSize: '9px', color: s.color, fontWeight: 700 }}>{s.impact}</span>
                  <span style={{
                    padding: '1px 5px',
                    fontSize: '7px',
                    border: `1px solid ${s.color}`,
                    color: s.color,
                    letterSpacing: '1px'
                  }}>{s.priority}</span>
                </div>
              </div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', fontFamily: 'IBM Plex Sans, sans-serif', lineHeight: 1.5 }}>
                {s.detail}
              </div>
            </div>
          ))}
        </div>

        {/* DEDUCTIONS & ROTH */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
          <div style={{ padding: '10px', borderRight: '1px solid var(--border)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>DEDUCTIONS</div>
            {deductions.map(d => (
              <div key={d.item} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{d.item}</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-primary)' }}>{d.amount}</span>
                  <span style={{ fontSize: '7px', color: d.status === 'Confirmed' ? 'var(--green)' : d.status === 'Review' ? 'var(--yellow)' : 'var(--text-dim)' }}>
                    {d.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding: '10px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>ROTH CONVERSION</div>
            {rothOpps.map(r => (
              <div key={r.label} style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px', marginBottom: '2px' }}>{r.label}</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{r.value}</div>
                <div style={{ fontSize: '8px', color: 'var(--text-secondary)', marginTop: '1px' }}>{r.sub}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
      <RightPanel />
    </div>
  )
}
