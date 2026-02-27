'use client'
import { useState, useRef, useEffect } from 'react'
import LeftPanel from '@/components/panels/LeftPanel'
import RightPanel from '@/components/panels/RightPanel'

const reportCategories = [
  { id: 'personal', label: 'Personal Finance', icon: '👤' },
  { id: 'portfolio', label: 'Portfolio', icon: '📈' },
  { id: 'estate', label: 'Estate', icon: '🏛' },
  { id: 'tax', label: 'Tax', icon: '📋' },
  { id: 'business', label: 'Business', icon: '💼' },
]

const reports: Record<string, { name: string, desc: string, updated: string, status: string }[]> = {
  personal: [
    { name: 'Personal Balance Sheet', desc: 'Complete snapshot of assets, liabilities and net worth', updated: 'Feb 2026', status: 'READY' },
    { name: 'Cash Flow Statement', desc: 'Monthly income, expenses and savings rate analysis', updated: 'Feb 2026', status: 'READY' },
    { name: 'Net Worth Tracker', desc: 'Historical net worth growth over time', updated: 'Feb 2026', status: 'READY' },
    { name: 'Debt Analysis', desc: 'Debt summary, payoff timeline and interest costs', updated: 'Jan 2026', status: 'READY' },
    { name: 'Insurance Summary', desc: 'All coverage, gaps and premium analysis', updated: 'Jan 2026', status: 'READY' },
    { name: 'Savings Rate Report', desc: 'Savings vs income ratio benchmarked to goals', updated: 'Feb 2026', status: 'READY' },
  ],
  portfolio: [
    { name: 'Portfolio Performance', desc: 'Returns, alpha, beta and risk-adjusted metrics', updated: 'Feb 2026', status: 'READY' },
    { name: 'Asset Allocation Report', desc: 'Current vs target allocation with drift analysis', updated: 'Feb 2026', status: 'READY' },
    { name: 'Holdings Detail', desc: 'Full position-level breakdown with cost basis', updated: 'Feb 2026', status: 'READY' },
    { name: 'Monte Carlo Report', desc: 'Full simulation results and probability analysis', updated: 'Feb 2026', status: 'READY' },
    { name: 'Benchmark Comparison', desc: 'Portfolio vs S&P 500, 60/40 and custom benchmarks', updated: 'Jan 2026', status: 'READY' },
    { name: 'Rebalancing Report', desc: 'Recommended trades to restore target allocation', updated: 'Feb 2026', status: 'READY' },
  ],
  estate: [
    { name: 'Estate Summary', desc: 'Full estate value, tax exposure and transfer plan', updated: 'Jan 2026', status: 'READY' },
    { name: 'Beneficiary Report', desc: 'All designations, trusts and inheritance structure', updated: 'Jan 2026', status: 'READY' },
    { name: 'Estate Tax Projection', desc: 'Federal and state tax liability under current law', updated: 'Jan 2026', status: 'READY' },
    { name: 'Document Checklist', desc: 'Status of all estate planning documents', updated: 'Dec 2025', status: 'REVIEW' },
    { name: 'Gift & Trust Report', desc: 'Annual gifting activity and trust distributions', updated: 'Dec 2025', status: 'READY' },
  ],
  tax: [
    { name: 'Tax Summary Report', desc: 'Full year tax liability with bracket analysis', updated: 'Feb 2026', status: 'READY' },
    { name: 'Capital Gains Report', desc: 'Realized and unrealized gains with tax impact', updated: 'Feb 2026', status: 'READY' },
    { name: 'Tax Loss Harvesting', desc: 'Identified opportunities and projected savings', updated: 'Feb 2026', status: 'READY' },
    { name: 'Roth Conversion Analysis', desc: 'Optimal conversion amounts and tax projections', updated: 'Jan 2026', status: 'READY' },
    { name: 'RMD Projection', desc: 'Required minimum distributions schedule to age 90', updated: 'Jan 2026', status: 'READY' },
    { name: 'W-2 & Income Summary', desc: 'All income sources and withholding analysis', updated: 'Feb 2026', status: 'READY' },
  ],
  business: [
    { name: 'Business Balance Sheet', desc: 'Business assets, liabilities and owners equity', updated: 'Dec 2025', status: 'READY' },
    { name: 'P&L Statement', desc: 'Revenue, expenses and net income summary', updated: 'Dec 2025', status: 'READY' },
    { name: 'Cash Flow Statement', desc: 'Operating, investing and financing cash flows', updated: 'Dec 2025', status: 'READY' },
    { name: 'Business Valuation', desc: 'Estimated business value using multiple methods', updated: 'Dec 2025', status: 'REVIEW' },
    { name: 'Buy-Sell Agreement', desc: 'Business succession and buyout analysis', updated: 'Nov 2025', status: 'REVIEW' },
    { name: 'Key Person Insurance', desc: 'Coverage adequacy for key employees', updated: 'Nov 2025', status: 'READY' },
  ],
}

const balanceSheetData = {
  assets: [
    { category: 'LIQUID ASSETS', items: [
      { label: 'Checking & Savings', value: 280000 },
      { label: 'Money Market', value: 120000 },
      { label: 'CDs', value: 50000 },
    ]},
    { category: 'INVESTMENT ASSETS', items: [
      { label: '401(k) Robert', value: 1240000 },
      { label: 'IRA Sarah', value: 380000 },
      { label: 'Taxable Brokerage', value: 1320000 },
      { label: '529 Plans', value: 180000 },
    ]},
    { category: 'REAL ESTATE', items: [
      { label: 'Primary Residence', value: 980000 },
      { label: 'Rental Property', value: 360000 },
    ]},
    { category: 'PERSONAL PROPERTY', items: [
      { label: 'Vehicles', value: 80000 },
      { label: 'Jewelry & Art', value: 40000 },
    ]},
  ],
  liabilities: [
    { category: 'MORTGAGES', items: [
      { label: 'Primary Mortgage', value: 420000 },
      { label: 'Rental Mortgage', value: 180000 },
    ]},
    { category: 'OTHER DEBT', items: [
      { label: 'Auto Loans', value: 28000 },
      { label: 'Credit Cards', value: 4200 },
      { label: 'Student Loans', value: 0 },
    ]},
  ],
}

const cashFlowData = {
  income: [
    { label: 'Robert Salary (Net)', value: 128000 },
    { label: 'Sarah Salary (Net)', value: 98000 },
    { label: 'Rental Income', value: 36000 },
    { label: 'Dividends & Interest', value: 26600 },
    { label: 'Other Income', value: 8400 },
  ],
  expenses: [
    { label: 'Housing (Mortgage+Tax)', value: 48000 },
    { label: 'Food & Dining', value: 18000 },
    { label: 'Transportation', value: 12000 },
    { label: 'Healthcare', value: 8400 },
    { label: 'Insurance Premiums', value: 18400 },
    { label: 'Education (529)', value: 14400 },
    { label: 'Travel & Leisure', value: 16000 },
    { label: 'Utilities & Bills', value: 9600 },
    { label: 'Charitable Giving', value: 8200 },
    { label: 'Misc & Shopping', value: 14000 },
  ],
  savings: [
    { label: '401(k) Contributions', value: 46000 },
    { label: 'IRA Contributions', value: 14000 },
    { label: 'Taxable Investing', value: 36000 },
  ],
}

function formatDollar(n: number) {
  return '$' + n.toLocaleString()
}


export default function Reports() {
  const [activeCategory, setActiveCategory] = useState('personal')
  const [activeReport, setActiveReport] = useState('Personal Balance Sheet')
  const [showReport, setShowReport] = useState(false)
  const chartRef = useRef<HTMLCanvasElement>(null)

  const totalAssets = balanceSheetData.assets.reduce((sum, cat) => sum + cat.items.reduce((s, i) => s + i.value, 0), 0)
  const totalLiabilities = balanceSheetData.liabilities.reduce((sum, cat) => sum + cat.items.reduce((s, i) => s + i.value, 0), 0)
  const netWorth = totalAssets - totalLiabilities

  const totalIncome = cashFlowData.income.reduce((s, i) => s + i.value, 0)
  const totalExpenses = cashFlowData.expenses.reduce((s, i) => s + i.value, 0)
  const totalSavings = cashFlowData.savings.reduce((s, i) => s + i.value, 0)
  const freeCashFlow = totalIncome - totalExpenses - totalSavings

  useEffect(() => {
    if (showReport && (activeReport === 'Cash Flow Statement')) {
      loadCashFlowChart()
    }
  }, [showReport, activeReport])

  async function loadCashFlowChart() {
    // @ts-ignore
    if (typeof window !== 'undefined' && !window.Chart) {
      await new Promise<void>((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js'
        script.onload = () => resolve()
        document.head.appendChild(script)
      })
    }
    const ctx = chartRef.current?.getContext('2d')
    if (!ctx) return
    // @ts-ignore
    const existing = window.Chart.getChart(chartRef.current)
    if (existing) existing.destroy()

    // @ts-ignore
    new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          {
            label: 'Income',
            data: [24800, 24800, 26200, 24800, 24800, 28400, 24800, 24800, 26200, 24800, 24800, 32400],
            backgroundColor: 'rgba(0,204,68,0.7)',
            borderColor: '#00cc44',
            borderWidth: 1
          },
          {
            label: 'Expenses',
            data: [14600, 13800, 15200, 14100, 16800, 14200, 18400, 13900, 14600, 15200, 16800, 22400],
            backgroundColor: 'rgba(255,34,68,0.7)',
            borderColor: '#ff2244',
            borderWidth: 1
          },
          {
            label: 'Savings',
            data: [8000, 8000, 8000, 8000, 8000, 8000, 8000, 8000, 8000, 8000, 8000, 8000],
            backgroundColor: 'rgba(255,102,0,0.7)',
            borderColor: '#ff6600',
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
          x: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: {
            grid: { color: '#1a1a1a' },
            ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v: any) => `$${(v/1000).toFixed(0)}K` }
          }
        }
      }
    })
  }

  function openReport(name: string) {
    setActiveReport(name)
    setShowReport(true)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', height: '100%', overflow: 'hidden' }}>
      <LeftPanel />

      <div style={{ borderRight: '1px solid var(--border)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

        {!showReport ? (
          <>
            {/* CATEGORY TABS */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0, overflowX: 'auto' }}>
              {reportCategories.map(cat => (
                <div
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  style={{
                    padding: '8px 14px',
                    fontSize: '9px',
                    fontWeight: 600,
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    borderRight: '1px solid var(--border)',
                    borderBottom: activeCategory === cat.id ? '2px solid var(--orange)' : 'none',
                    color: activeCategory === cat.id ? 'var(--orange)' : 'var(--text-secondary)',
                    background: activeCategory === cat.id ? 'var(--orange-glow)' : 'transparent',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span>{cat.icon}</span>
                  {cat.label}
                </div>
              ))}
            </div>

            {/* REPORT LIST */}
            <div style={{ padding: '10px' }}>
              <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>
                {reportCategories.find(c => c.id === activeCategory)?.label.toUpperCase()} REPORTS
              </div>
              {reports[activeCategory].map(r => (
                <div
                  key={r.name}
                  onClick={() => openReport(r.name)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    marginBottom: '4px',
                    border: '1px solid var(--border)',
                    borderLeft: '2px solid var(--orange)',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--orange-glow)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                >
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-primary)' }}>{r.name}</div>
                    <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>{r.desc}</div>
                    <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginTop: '2px' }}>Updated: {r.updated}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                    <span style={{
                      padding: '2px 8px',
                      fontSize: '8px',
                      border: `1px solid ${r.status === 'READY' ? 'var(--green)' : 'var(--yellow)'}`,
                      color: r.status === 'READY' ? 'var(--green)' : 'var(--yellow)',
                      letterSpacing: '1px'
                    }}>{r.status}</span>
                    <span style={{ fontSize: '9px', color: 'var(--orange)' }}>VIEW →</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* REPORT HEADER */}
            <div style={{
              padding: '8px 12px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--bg-panel2)',
              flexShrink: 0
            }}>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '1px' }}>{activeReport}</div>
                <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginTop: '2px' }}>Robert & Sarah Chen · Generated Feb 26, 2026</div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={{
                  padding: '4px 12px',
                  fontSize: '9px',
                  fontFamily: 'IBM Plex Mono',
                  background: 'transparent',
                  border: '1px solid var(--border-bright)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  letterSpacing: '1px'
                }}>EXPORT PDF</button>
                <button
                  onClick={() => setShowReport(false)}
                  style={{
                    padding: '4px 12px',
                    fontSize: '9px',
                    fontFamily: 'IBM Plex Mono',
                    background: 'var(--orange)',
                    border: 'none',
                    color: '#000',
                    cursor: 'pointer',
                    fontWeight: 700,
                    letterSpacing: '1px'
                  }}
                >BACK</button>
              </div>
            </div>

            {/* BALANCE SHEET */}
            {activeReport === 'Personal Balance Sheet' && (
              <div style={{ padding: '10px', overflowY: 'auto' }}>

                {/* NET WORTH SUMMARY */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', marginBottom: '16px', gap: '0' }}>
                  {[
                    { label: 'Total Assets', value: formatDollar(totalAssets), color: 'var(--green)' },
                    { label: 'Total Liabilities', value: formatDollar(totalLiabilities), color: 'var(--red)' },
                    { label: 'Net Worth', value: formatDollar(netWorth), color: 'var(--orange)' },
                  ].map(m => (
                    <div key={m.label} style={{ padding: '12px', borderRight: '1px solid var(--border)', background: 'var(--bg-panel2)', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{m.label}</div>
                      <div style={{ fontSize: '20px', fontWeight: 700, color: m.color }}>{m.value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>

                  {/* ASSETS */}
                  <div>
                    <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--green)', letterSpacing: '2px', marginBottom: '8px', padding: '6px 8px', background: 'rgba(0,204,68,0.08)', border: '1px solid rgba(0,204,68,0.2)' }}>
                      ASSETS
                    </div>
                    {balanceSheetData.assets.map(cat => (
                      <div key={cat.category} style={{ marginBottom: '10px' }}>
                        <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', padding: '3px 6px', background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)', marginBottom: '2px' }}>
                          {cat.category}
                        </div>
                        {cat.items.map(item => (
                          <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 6px', borderBottom: '1px solid var(--border)' }}>
                            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{item.label}</span>
                            <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-primary)' }}>{formatDollar(item.value)}</span>
                          </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 6px', background: 'rgba(0,204,68,0.05)' }}>
                          <span style={{ fontSize: '8px', color: 'var(--green)', fontWeight: 700 }}>SUBTOTAL</span>
                          <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--green)' }}>
                            {formatDollar(cat.items.reduce((s, i) => s + i.value, 0))}
                          </span>
                        </div>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 6px', background: 'rgba(0,204,68,0.1)', border: '1px solid rgba(0,204,68,0.2)' }}>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--green)' }}>TOTAL ASSETS</span>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--green)' }}>{formatDollar(totalAssets)}</span>
                    </div>
                  </div>

                  {/* LIABILITIES */}
                  <div>
                    <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--red)', letterSpacing: '2px', marginBottom: '8px', padding: '6px 8px', background: 'rgba(255,34,68,0.08)', border: '1px solid rgba(255,34,68,0.2)' }}>
                      LIABILITIES
                    </div>
                    {balanceSheetData.liabilities.map(cat => (
                      <div key={cat.category} style={{ marginBottom: '10px' }}>
                        <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', padding: '3px 6px', background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)', marginBottom: '2px' }}>
                          {cat.category}
                        </div>
                        {cat.items.map(item => (
                          <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 6px', borderBottom: '1px solid var(--border)' }}>
                            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{item.label}</span>
                            <span style={{ fontSize: '9px', fontWeight: 600, color: item.value === 0 ? 'var(--text-dim)' : 'var(--text-primary)' }}>{formatDollar(item.value)}</span>
                          </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 6px', background: 'rgba(255,34,68,0.05)' }}>
                          <span style={{ fontSize: '8px', color: 'var(--red)', fontWeight: 700 }}>SUBTOTAL</span>
                          <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--red)' }}>
                            {formatDollar(cat.items.reduce((s, i) => s + i.value, 0))}
                          </span>
                        </div>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 6px', background: 'rgba(255,34,68,0.1)', border: '1px solid rgba(255,34,68,0.2)' }}>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--red)' }}>TOTAL LIABILITIES</span>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--red)' }}>{formatDollar(totalLiabilities)}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 6px', marginTop: '10px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.3)' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--orange)' }}>NET WORTH</span>
                      <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--orange)' }}>{formatDollar(netWorth)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CASH FLOW STATEMENT */}
            {activeReport === 'Cash Flow Statement' && (
              <div style={{ padding: '10px', overflowY: 'auto' }}>

                {/* SUMMARY */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', marginBottom: '16px' }}>
                  {[
                    { label: 'Total Income', value: formatDollar(totalIncome), color: 'var(--green)' },
                    { label: 'Total Expenses', value: formatDollar(totalExpenses), color: 'var(--red)' },
                    { label: 'Total Savings', value: formatDollar(totalSavings), color: 'var(--orange)' },
                    { label: 'Free Cash Flow', value: formatDollar(freeCashFlow), color: 'var(--cyan)' },
                  ].map(m => (
                    <div key={m.label} style={{ padding: '10px', borderRight: '1px solid var(--border)', background: 'var(--bg-panel2)', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', marginBottom: '4px' }}>{m.label}</div>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: m.color }}>{m.value}</div>
                    </div>
                  ))}
                </div>

                {/* CHART */}
                <div style={{ padding: '0 0 10px', borderBottom: '1px solid var(--border)', marginBottom: '12px' }}>
                  <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>MONTHLY CASH FLOW · 2025</div>
                  <div style={{ height: '160px' }}>
                    <canvas ref={chartRef} />
                  </div>
                  <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
                    {[{ color: '#00cc44', label: 'Income' }, { color: '#ff2244', label: 'Expenses' }, { color: '#ff6600', label: 'Savings' }].map(l => (
                      <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '9px', color: 'var(--text-secondary)' }}>
                        <div style={{ width: '8px', height: '3px', background: l.color, borderRadius: '1px' }} />
                        {l.label}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>

                  {/* INCOME */}
                  <div>
                    <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--green)', letterSpacing: '2px', marginBottom: '6px', padding: '5px 8px', background: 'rgba(0,204,68,0.08)', border: '1px solid rgba(0,204,68,0.2)' }}>INCOME</div>
                    {cashFlowData.income.map(item => (
                      <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 6px', borderBottom: '1px solid var(--border)' }}>
                        <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{item.label}</span>
                        <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--green)' }}>{formatDollar(item.value)}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px', background: 'rgba(0,204,68,0.1)' }}>
                      <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--green)' }}>TOTAL</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--green)' }}>{formatDollar(totalIncome)}</span>
                    </div>
                  </div>

                  {/* EXPENSES */}
                  <div>
                    <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--red)', letterSpacing: '2px', marginBottom: '6px', padding: '5px 8px', background: 'rgba(255,34,68,0.08)', border: '1px solid rgba(255,34,68,0.2)' }}>EXPENSES</div>
                    {cashFlowData.expenses.map(item => (
                      <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 6px', borderBottom: '1px solid var(--border)' }}>
                        <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{item.label}</span>
                        <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--red)' }}>{formatDollar(item.value)}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px', background: 'rgba(255,34,68,0.1)' }}>
                      <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--red)' }}>TOTAL</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--red)' }}>{formatDollar(totalExpenses)}</span>
                    </div>
                  </div>

                  {/* SAVINGS */}
                  <div>
                    <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '6px', padding: '5px 8px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)' }}>SAVINGS</div>
                    {cashFlowData.savings.map(item => (
                      <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 6px', borderBottom: '1px solid var(--border)' }}>
                        <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{item.label}</span>
                        <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--orange)' }}>{formatDollar(item.value)}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px', background: 'var(--orange-glow)' }}>
                      <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)' }}>TOTAL</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--orange)' }}>{formatDollar(totalSavings)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 6px', marginTop: '8px', background: 'rgba(0,170,204,0.08)', border: '1px solid rgba(0,170,204,0.2)' }}>
                      <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--cyan)' }}>FREE CASH FLOW</span>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--cyan)' }}>{formatDollar(freeCashFlow)}</span>
                    </div>
                    <div style={{ marginTop: '8px', padding: '6px 8px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)' }}>
                      <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginBottom: '2px' }}>SAVINGS RATE</div>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--orange)' }}>
                        {Math.round((totalSavings / totalIncome) * 100)}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* GENERIC REPORT PLACEHOLDER */}
            {activeReport !== 'Personal Balance Sheet' && activeReport !== 'Cash Flow Statement' && (
              <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '12px' }}>
                <div style={{ fontSize: '32px' }}>📊</div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>{activeReport.toUpperCase()}</div>
                <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '300px', lineHeight: 1.6 }}>
                  This report is ready to generate. Connect your data sources or enable AI generation to populate this report with live data.
                </div>
                <button style={{
                  marginTop: '8px',
                  padding: '8px 20px',
                  fontSize: '10px',
                  fontFamily: 'IBM Plex Mono',
                  background: 'var(--orange)',
                  border: 'none',
                  color: '#000',
                  cursor: 'pointer',
                  fontWeight: 700,
                  letterSpacing: '2px'
                }}>GENERATE REPORT</button>
              </div>
            )}
          </>
        )}
      </div>
      <RightPanel />
    </div>
  )
}