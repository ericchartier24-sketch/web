'use client'
import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useClients } from '@/lib/clientStore'

function parsePortfolioValue(str: string): number {
  if (!str) return 0
  const clean = str.replace('$', '').trim()
  if (clean.endsWith('M')) return parseFloat(clean) * 1000000
  if (clean.endsWith('K')) return parseFloat(clean) * 1000
  return parseFloat(clean) || 0
}

const reportCategories = [
  {
    id: 0, label: 'Personal Finance', icon: '📊',
    reports: [
      { name: 'Personal Balance Sheet', desc: 'Complete assets, liabilities and net worth statement', updated: 'Feb 26, 2026', status: 'READY' },
      { name: 'Cash Flow Statement', desc: 'Monthly income, expenses and savings rate analysis', updated: 'Feb 26, 2026', status: 'READY' },
      { name: 'Net Worth Tracker', desc: 'Historical net worth trend over 5 years', updated: 'Jan 31, 2026', status: 'READY' },
      { name: 'Budget Analysis', desc: 'Spending by category vs budget targets', updated: 'Feb 01, 2026', status: 'READY' },
    ]
  },
  {
    id: 1, label: 'Portfolio', icon: '📈',
    reports: [
      { name: 'Portfolio Performance', desc: 'Returns vs benchmark with attribution analysis', updated: 'Feb 26, 2026', status: 'READY' },
      { name: 'Asset Allocation Report', desc: 'Current vs target allocation with drift analysis', updated: 'Feb 26, 2026', status: 'READY' },
      { name: 'Holdings Detail', desc: 'Full position-level detail with cost basis', updated: 'Feb 26, 2026', status: 'READY' },
      { name: 'Risk Analytics', desc: 'Portfolio volatility, Sharpe ratio and drawdown analysis', updated: 'Feb 20, 2026', status: 'READY' },
      { name: 'Rebalancing Report', desc: 'Recommended trades to restore target allocation', updated: 'Feb 15, 2026', status: 'READY' },
    ]
  },
  {
    id: 2, label: 'Estate', icon: '🏛',
    reports: [
      { name: 'Estate Summary', desc: 'Total estate value, tax exposure and transfer goals', updated: 'Feb 10, 2026', status: 'READY' },
      { name: 'Beneficiary Report', desc: 'All beneficiary designations across accounts', updated: 'Jan 15, 2026', status: 'READY' },
      { name: 'Document Status', desc: 'Estate document completeness and review schedule', updated: 'Jan 15, 2026', status: 'REVIEW' },
      { name: 'Estate Tax Projection', desc: 'Projected estate tax liability under current law', updated: 'Jan 10, 2026', status: 'READY' },
    ]
  },
  {
    id: 3, label: 'Tax', icon: '📋',
    reports: [
      { name: '2025 Tax Projection', desc: 'Estimated federal and state tax liability for 2025', updated: 'Feb 26, 2026', status: 'READY' },
      { name: 'Tax Loss Harvesting', desc: 'Current harvest opportunities and realized losses YTD', updated: 'Feb 26, 2026', status: 'READY' },
      { name: 'Roth Conversion Analysis', desc: 'Optimal conversion amount and projected lifetime savings', updated: 'Feb 01, 2026', status: 'READY' },
      { name: 'Income Tax History', desc: '6-year income and tax liability trend', updated: 'Jan 20, 2026', status: 'READY' },
    ]
  },
  {
    id: 4, label: 'Insurance', icon: '🛡',
    reports: [
      { name: 'Insurance Coverage Summary', desc: 'All policies, coverage amounts and premium costs', updated: 'Feb 20, 2026', status: 'READY' },
      { name: 'Coverage Gap Analysis', desc: 'Identified gaps vs recommended coverage levels', updated: 'Feb 20, 2026', status: 'READY' },
      { name: 'Policy Review Report', desc: 'Detailed policy terms, riders and renewal dates', updated: 'Jan 30, 2026', status: 'REVIEW' },
    ]
  },
]

function statusColor(status) {
  if (status === 'READY') return 'var(--green)'
  if (status === 'REVIEW') return 'var(--yellow)'
  return 'var(--text-dim)'
}

export default function ClientReports() {
  const { id } = useParams()
  const { getClient } = useClients()
  const client = getClient(id as string)
  const [activeCategory, setActiveCategory] = useState(0)
  const [activeReport, setActiveReport] = useState(null)

  const portfolioVal = parsePortfolioValue(client?.portfolio || '$2.94M')
  const netWorthVal = parsePortfolioValue(client?.netWorth || '$4.28M')
  const scale = netWorthVal / 4280000

  const balanceSheetData = {
    assets: [
      { item: 'Primary Residence', value: Math.round(1850000 * scale), category: 'Real Estate' },
      { item: 'Vacation Property', value: Math.round(620000 * scale), category: 'Real Estate' },
      { item: 'Investment Portfolio', value: portfolioVal, category: 'Investments' },
      { item: '401k / IRA', value: Math.round(680000 * scale), category: 'Retirement' },
      { item: 'Business Interest', value: Math.round(420000 * scale), category: 'Business' },
      { item: 'Cash & Equivalents', value: Math.round(240000 * scale), category: 'Cash' },
      { item: 'Personal Property', value: Math.round(180000 * scale), category: 'Personal' },
    ],
    liabilities: [
      { item: 'Primary Mortgage', value: Math.round(480000 * scale), category: 'Real Estate' },
      { item: 'Vacation Home Loan', value: Math.round(210000 * scale), category: 'Real Estate' },
      { item: 'Auto Loans', value: Math.round(42000 * scale), category: 'Auto' },
      { item: 'Credit Cards', value: Math.round(8200 * scale), category: 'Revolving' },
    ]
  }

  const cashFlowData = {
    income: [
      { item: 'Primary W-2 Income', value: Math.round(185000 * scale) },
      { item: 'Secondary W-2 Income', value: Math.round(142000 * scale) },
      { item: 'Rental Income', value: Math.round(36000 * scale) },
      { item: 'Investment Income', value: Math.round(26600 * scale) },
    ],
    expenses: [
      { item: 'Housing (mortgage/taxes/ins)', value: Math.round(72000 * scale) },
      { item: 'Income Taxes', value: Math.round(84200 * scale) },
      { item: 'Retirement Contributions', value: Math.round(60000 * scale) },
      { item: '529 / Education Savings', value: Math.round(14400 * scale) },
      { item: 'Living Expenses', value: Math.round(96000 * scale) },
      { item: 'Insurance Premiums', value: Math.round(14800 * scale) },
      { item: 'Travel & Entertainment', value: Math.round(18000 * scale) },
    ]
  }

  const totalAssets = balanceSheetData.assets.reduce((s, a) => s + a.value, 0)
  const totalLiabilities = balanceSheetData.liabilities.reduce((s, l) => s + l.value, 0)
  const netWorthCalc = totalAssets - totalLiabilities
  const totalIncome = cashFlowData.income.reduce((s, i) => s + i.value, 0)
  const totalExpenses = cashFlowData.expenses.reduce((s, e) => s + e.value, 0)
  const netSavings = totalIncome - totalExpenses

  if (!client) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>CLIENT NOT FOUND</div>
  )

  if (!client.hasData) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
      <div style={{ fontSize: '32px' }}>📊</div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>NO REPORTS YET</div>
      <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Complete account setup first to generate reports for {client.name}</div>
    </div>
  )

  if (activeReport !== null) {
    const cat = reportCategories[activeCategory]
    const report = cat.reports[activeReport]
    return (
      <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{report.name}</div>
            <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.name} · {client.id} · Updated {report.updated}</div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setActiveReport(null)} style={{ padding: '6px 14px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>← BACK</button>
            <button style={{ padding: '6px 14px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '1px' }}>EXPORT PDF</button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>

          {report.name === 'Personal Balance Sheet' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
                {[
                  { label: 'Total Assets', value: '$' + (totalAssets/1000000).toFixed(2) + 'M', color: 'var(--green)' },
                  { label: 'Total Liabilities', value: '$' + (totalLiabilities/1000).toFixed(0) + 'K', color: 'var(--red)' },
                  { label: 'Net Worth', value: '$' + (netWorthCalc/1000000).toFixed(2) + 'M', color: 'var(--orange)' },
                ].map(m => (
                  <div key={m.label} style={{ padding: '14px', background: 'var(--bg-panel2)', border: '1px solid var(--border)', borderLeft: '2px solid ' + m.color }}>
                    <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{m.label}</div>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: m.color }}>{m.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>ASSETS</div>
                  {balanceSheetData.assets.map(a => (
                    <div key={a.item} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontSize: '10px', color: 'var(--text-primary)', fontWeight: 600 }}>{a.item}</div>
                        <div style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{a.category}</div>
                      </div>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--green)' }}>${(a.value/1000).toFixed(0)}K</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(0,204,68,0.08)', marginTop: '4px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--green)' }}>TOTAL ASSETS</span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--green)' }}>${(totalAssets/1000000).toFixed(2)}M</span>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>LIABILITIES</div>
                  {balanceSheetData.liabilities.map(l => (
                    <div key={l.item} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontSize: '10px', color: 'var(--text-primary)', fontWeight: 600 }}>{l.item}</div>
                        <div style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{l.category}</div>
                      </div>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--red)' }}>${(l.value/1000).toFixed(0)}K</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,34,68,0.08)', marginTop: '4px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--red)' }}>TOTAL LIABILITIES</span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--red)' }}>${(totalLiabilities/1000).toFixed(0)}K</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {report.name === 'Cash Flow Statement' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
                {[
                  { label: 'Total Income', value: '$' + (totalIncome/1000).toFixed(0) + 'K/yr', color: 'var(--green)' },
                  { label: 'Total Expenses', value: '$' + (totalExpenses/1000).toFixed(0) + 'K/yr', color: 'var(--red)' },
                  { label: 'Net Savings', value: '$' + (Math.abs(netSavings)/1000).toFixed(0) + 'K/yr', color: netSavings > 0 ? 'var(--orange)' : 'var(--red)' },
                ].map(m => (
                  <div key={m.label} style={{ padding: '14px', background: 'var(--bg-panel2)', border: '1px solid var(--border)', borderLeft: '2px solid ' + m.color }}>
                    <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{m.label}</div>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: m.color }}>{m.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>INCOME SOURCES</div>
                  {cashFlowData.income.map(i => (
                    <div key={i.item} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '10px', color: 'var(--text-primary)' }}>{i.item}</span>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--green)' }}>${(i.value/1000).toFixed(0)}K</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(0,204,68,0.08)', marginTop: '4px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--green)' }}>TOTAL</span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--green)' }}>${(totalIncome/1000).toFixed(0)}K</span>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>EXPENSES</div>
                  {cashFlowData.expenses.map(e => (
                    <div key={e.item} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '10px', color: 'var(--text-primary)' }}>{e.item}</span>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--red)' }}>${(e.value/1000).toFixed(0)}K</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,34,68,0.08)', marginTop: '4px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--red)' }}>TOTAL</span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--red)' }}>${(totalExpenses/1000).toFixed(0)}K</span>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: '16px', padding: '12px 16px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '2px' }}>SAVINGS RATE</div>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--orange)' }}>{totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0}%</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '2px' }}>ANNUAL NET SAVINGS</div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--green)' }}>${(netSavings/1000).toFixed(0)}K</div>
                </div>
              </div>
            </>
          )}

          {report.name !== 'Personal Balance Sheet' && report.name !== 'Cash Flow Statement' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px', gap: '12px' }}>
              <div style={{ fontSize: '36px' }}>{reportCategories[activeCategory].icon}</div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>REPORT READY</div>
              <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '300px', lineHeight: 1.6 }}>
                {report.desc}. Click Export PDF to download the full report for {client.name}.
              </div>
              <button style={{ padding: '10px 24px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>
                EXPORT PDF
              </button>
            </div>
          )}

        </div>
      </div>
    )
  }

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', flexShrink: 0 }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
        <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · REPORTS & DOCUMENTS</div>
      </div>

      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {reportCategories.map((cat, i) => (
          <div key={cat.id} onClick={() => { setActiveCategory(i); setActiveReport(null) }} style={{ padding: '10px 16px', fontSize: '9px', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer', borderRight: '1px solid var(--border)', borderBottom: i === activeCategory ? '2px solid var(--orange)' : 'none', color: i === activeCategory ? 'var(--orange)' : 'var(--text-secondary)', background: i === activeCategory ? 'var(--orange-glow)' : 'transparent', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
            <span>{cat.icon}</span>{cat.label}
          </div>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
        <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>
          {reportCategories[activeCategory].label.toUpperCase()} REPORTS
        </div>
        {reportCategories[activeCategory].reports.map((report, i) => (
          <div key={i} onClick={() => setActiveReport(i)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', marginBottom: '6px', border: '1px solid var(--border)', borderLeft: '2px solid var(--orange)', cursor: 'pointer', background: 'transparent', transition: 'background 0.1s' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--orange-glow)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
          >
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>{report.name}</div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{report.desc}</div>
              <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginTop: '4px' }}>Updated {report.updated}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', marginLeft: '16px', flexShrink: 0 }}>
              <span style={{ fontSize: '8px', color: statusColor(report.status), border: '1px solid ' + statusColor(report.status), padding: '2px 7px', letterSpacing: '1px' }}>{report.status}</span>
              <button style={{ padding: '5px 12px', fontSize: '8px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '1px' }}>VIEW →</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
