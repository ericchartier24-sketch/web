'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { useClients } from '@/lib/clientStore'

const incomeBreakdown = [
  { source: 'W-2 Income (Robert)', amount: 185000, taxable: 185000, rate: '32%', type: 'Ordinary' },
  { source: 'W-2 Income (Sarah)', amount: 142000, taxable: 142000, rate: '32%', type: 'Ordinary' },
  { source: 'Dividends', amount: 18400, taxable: 18400, rate: '15%', type: 'Qualified' },
  { source: 'Capital Gains', amount: 24800, taxable: 24800, rate: '15%', type: 'Long-term' },
  { source: 'Interest Income', amount: 8200, taxable: 8200, rate: '32%', type: 'Ordinary' },
  { source: 'Rental Income', amount: 36000, taxable: 28800, rate: '32%', type: 'Ordinary' },
  { source: '401k Contributions', amount: -46000, taxable: 0, rate: '0%', type: 'Deferred' },
  { source: 'IRA Contributions', amount: -14000, taxable: 0, rate: '0%', type: 'Deferred' },
]

const deductions = [
  { item: 'Mortgage Interest', amount: 24800, status: 'Confirmed' },
  { item: 'Property Taxes', amount: 12400, status: 'Confirmed' },
  { item: 'Charitable Donations', amount: 8200, status: 'Confirmed' },
  { item: 'Business Expenses', amount: 4100, status: 'Review' },
  { item: 'HSA Contribution', amount: 3850, status: 'Confirmed' },
  { item: 'Student Loan Interest', amount: 0, status: 'N/A' },
]

const harvestOpps = [
  { holding: 'VXUS', loss: -8400, action: 'Harvest', priority: 'HIGH', color: 'var(--green)' },
  { holding: 'VNQ', loss: -4200, action: 'Harvest', priority: 'MED', color: 'var(--yellow)' },
  { holding: 'BND', loss: -2100, action: 'Review', priority: 'LOW', color: 'var(--text-secondary)' },
]

const strategies = [
  { title: 'Tax Loss Harvesting', impact: '-$14,700 liability', detail: 'Harvest losses in VXUS and VNQ before Dec 31 to offset $14,700 in capital gains.', priority: 'HIGH', color: 'var(--green)' },
  { title: 'Roth Conversion', impact: '-$28,400 lifetime', detail: 'Convert $42,000 to Roth this year while in the 24% bracket before RMDs begin.', priority: 'HIGH', color: 'var(--green)' },
  { title: 'Qualified Charitable Dist.', impact: '-$8,200 liability', detail: 'Use QCD from IRA to satisfy $8,200 in charitable goals completely tax-free.', priority: 'MED', color: 'var(--yellow)' },
  { title: 'Asset Location Optimization', impact: '-$3,200 annually', detail: 'Move bonds to tax-deferred accounts and equities to taxable for better after-tax returns.', priority: 'MED', color: 'var(--yellow)' },
]

export default function ClientTax() {
  const { id } = useParams()
  const { getClient } = useClients()
  const client = getClient(id as string)
  const chartRef = useRef(null)
  const [activeTab, setActiveTab] = useState(0)
  const tabs = ['Overview', 'Income', 'Deductions', 'Harvesting', 'Strategies']

  useEffect(() => { if (activeTab === 0) loadChart() }, [activeTab])

  async function loadChart() {
    if (typeof window !== 'undefined' && !window.Chart) {
      await new Promise((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js'
        script.onload = () => resolve(true)
        document.head.appendChild(script)
      })
    }
    const ctx = chartRef.current?.getContext('2d')
    if (!ctx) return
    const existing = window.Chart?.getChart(chartRef.current)
    if (existing) existing.destroy()
    new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['2020', '2021', '2022', '2023', '2024', '2025 Est'],
        datasets: [
          { label: 'Ordinary Income Tax', data: [68400, 72100, 78200, 80100, 82400, 84200], backgroundColor: 'rgba(255,102,0,0.7)', borderColor: '#ff6600', borderWidth: 1 },
          { label: 'Capital Gains Tax', data: [8200, 12400, 6800, 9200, 11400, 14800], backgroundColor: 'rgba(0,204,68,0.7)', borderColor: '#00cc44', borderWidth: 1 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#111', borderColor: '#ff6600', borderWidth: 1, titleColor: '#ff6600', bodyColor: '#e8e8e8', titleFont: { family: 'IBM Plex Mono', size: 10 }, bodyFont: { family: 'IBM Plex Mono', size: 10 }, callbacks: { label: (ctx) => ' $' + ctx.raw.toLocaleString() } } },
        scales: {
          x: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v) => '$' + (v/1000).toFixed(0) + 'K' } }
        }
      }
    })
  }

  const totalIncome = incomeBreakdown.filter(i => i.amount > 0).reduce((s, i) => s + i.amount, 0)
  const totalTaxable = incomeBreakdown.reduce((s, i) => s + i.taxable, 0)
  const totalDeductions = deductions.reduce((s, d) => s + d.amount, 0)
  const estTaxLiability = 84200
  const effectiveRate = ((estTaxLiability / totalTaxable) * 100).toFixed(1)

  if (!client) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>CLIENT NOT FOUND</div>
  )

  if (!client.hasData) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
      <div style={{ fontSize: '32px' }}>📋</div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>NO TAX DATA YET</div>
      <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Complete account setup first to view tax planning for {client.name}</div>
    </div>
  )

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', flexShrink: 0 }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
        <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · TAX PLANNING · 2025 TAX YEAR</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {[
          { label: 'Est. Tax Liability', value: '$84,200', color: 'var(--red)' },
          { label: 'Effective Rate', value: effectiveRate + '%', color: 'var(--yellow)' },
          { label: 'Tax Savings YTD', value: '$12,400', color: 'var(--green)' },
          { label: 'Harvest Opportunity', value: '$14,700', color: 'var(--orange)' },
        ].map(m => (
          <div key={m.label} style={{ padding: '12px 16px', borderRight: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '4px' }}>{m.label}</div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {tabs.map((tab, i) => (
          <div key={tab} onClick={() => setActiveTab(i)} style={{ padding: '8px 16px', fontSize: '9px', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer', borderRight: '1px solid var(--border)', borderBottom: i === activeTab ? '2px solid var(--orange)' : 'none', color: i === activeTab ? 'var(--orange)' : 'var(--text-secondary)', background: i === activeTab ? 'var(--orange-glow)' : 'transparent' }}>
            {tab}
          </div>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>

        {activeTab === 0 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>TAX LIABILITY HISTORY · 6-YEAR TREND</div>
            <div style={{ height: '200px', marginBottom: '16px' }}><canvas ref={chartRef} /></div>
            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
              {[{ color: '#ff6600', label: 'Ordinary Income Tax' }, { color: '#00cc44', label: 'Capital Gains Tax' }].map(l => (
                <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '9px', color: 'var(--text-secondary)' }}>
                  <div style={{ width: '8px', height: '3px', background: l.color, borderRadius: '1px' }} />
                  {l.label}
                </div>
              ))}
            </div>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>2025 TAX BRACKET ANALYSIS</div>
            {[
              { bracket: '10%', range: '$0 — $23,200', status: 'FILLED', color: 'var(--red)' },
              { bracket: '12%', range: '$23,200 — $94,300', status: 'FILLED', color: 'var(--red)' },
              { bracket: '22%', range: '$94,300 — $201,050', status: 'FILLED', color: 'var(--yellow)' },
              { bracket: '24%', range: '$201,050 — $383,900', status: 'FILLED', color: 'var(--yellow)' },
              { bracket: '32%', range: '$383,900 — $487,450', status: 'CURRENT', color: 'var(--orange)' },
              { bracket: '35%', range: '$487,450 — $731,200', status: 'AVAILABLE', color: 'var(--green)' },
              { bracket: '37%', range: '$731,200+', status: 'AVAILABLE', color: 'var(--green)' },
            ].map(b => (
              <div key={b.bracket} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', marginBottom: '3px', border: '1px solid ' + (b.status === 'CURRENT' ? 'rgba(255,102,0,0.4)' : 'var(--border)'), background: b.status === 'CURRENT' ? 'var(--orange-glow)' : 'transparent' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: b.color, width: '36px' }}>{b.bracket}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)', flex: 1, paddingLeft: '8px' }}>{b.range}</span>
                <span style={{ fontSize: '8px', color: b.color, letterSpacing: '1px' }}>{b.status}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 1 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>INCOME BREAKDOWN · 2025</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 90px 50px 80px', padding: '4px 6px', borderBottom: '1px solid var(--border-bright)' }}>
              {['SOURCE', 'AMOUNT', 'TAXABLE', 'RATE', 'TYPE'].map(h => (
                <span key={h} style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px' }}>{h}</span>
              ))}
            </div>
            {incomeBreakdown.map(row => (
              <div key={row.source} style={{ display: 'grid', gridTemplateColumns: '1fr 90px 90px 50px 80px', padding: '7px 6px', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{row.source}</span>
                <span style={{ fontSize: '9px', fontWeight: 700, color: row.amount < 0 ? 'var(--green)' : 'var(--text-primary)' }}>${Math.abs(row.amount).toLocaleString()}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-primary)' }}>${row.taxable.toLocaleString()}</span>
                <span style={{ fontSize: '9px', color: row.rate === '0%' ? 'var(--green)' : 'var(--text-primary)' }}>{row.rate}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>{row.type}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 6px', marginTop: '4px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--orange)' }}>TOTAL TAXABLE INCOME</span>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)' }}>${totalTaxable.toLocaleString()}</span>
            </div>
          </div>
        )}

        {activeTab === 2 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>DEDUCTIONS · 2025</div>
            {deductions.map(d => (
              <div key={d.item} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', marginBottom: '4px', border: '1px solid var(--border)', borderLeft: '2px solid ' + (d.status === 'Confirmed' ? 'var(--green)' : d.status === 'Review' ? 'var(--yellow)' : 'var(--border)') }}>
                <span style={{ fontSize: '10px', color: 'var(--text-primary)', fontWeight: 600 }}>{d.item}</span>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>${d.amount.toLocaleString()}</span>
                  <span style={{ fontSize: '8px', color: d.status === 'Confirmed' ? 'var(--green)' : d.status === 'Review' ? 'var(--yellow)' : 'var(--text-dim)', border: '1px solid ' + (d.status === 'Confirmed' ? 'var(--green)' : d.status === 'Review' ? 'var(--yellow)' : 'var(--border)'), padding: '1px 6px', letterSpacing: '1px' }}>{d.status}</span>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', marginTop: '8px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--orange)' }}>TOTAL DEDUCTIONS</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--orange)' }}>${totalDeductions.toLocaleString()}</span>
            </div>
          </div>
        )}

        {activeTab === 3 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>TAX LOSS HARVESTING OPPORTUNITIES</div>
            {harvestOpps.map(h => (
              <div key={h.holding} style={{ padding: '12px 14px', marginBottom: '6px', border: '1px solid var(--border)', borderLeft: '2px solid ' + h.color, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>{h.holding}</div>
                  <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '3px' }}>Unrealized loss available for harvest</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--red)' }}>${h.loss.toLocaleString()}</div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '4px', justifyContent: 'flex-end' }}>
                    <span style={{ fontSize: '8px', color: h.color, border: '1px solid ' + h.color, padding: '1px 6px', letterSpacing: '1px' }}>{h.priority}</span>
                    <span style={{ fontSize: '8px', color: 'var(--orange)', border: '1px solid var(--orange)', padding: '1px 6px', letterSpacing: '1px' }}>{h.action}</span>
                  </div>
                </div>
              </div>
            ))}
            <div style={{ marginTop: '12px', padding: '12px', background: 'rgba(0,204,68,0.08)', border: '1px solid rgba(0,204,68,0.2)', borderLeft: '2px solid var(--green)' }}>
              <div style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '1px', marginBottom: '4px' }}>TOTAL HARVEST OPPORTUNITY</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--green)' }}>$14,700</div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '4px' }}>Estimated tax savings at 32% bracket: $4,704</div>
            </div>
          </div>
        )}

        {activeTab === 4 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>AI TAX STRATEGIES · 2025</div>
            {strategies.map((s, i) => (
              <div key={i} style={{ padding: '12px 14px', marginBottom: '8px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)', borderLeft: '2px solid ' + s.color }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>{s.title}</span>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '9px', color: s.color, fontWeight: 700 }}>{s.impact}</span>
                    <span style={{ fontSize: '7px', border: '1px solid ' + s.color, color: s.color, padding: '1px 5px', letterSpacing: '1px' }}>{s.priority}</span>
                  </div>
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{s.detail}</div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}
