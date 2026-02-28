'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { useClients, TaxIncomeItem, TaxDeductionItem, TaxData } from '@/lib/clientStore'

function parseVal(str: string): number {
  if (!str) return 0
  const clean = str.replace('$', '').trim()
  if (clean.endsWith('M')) return parseFloat(clean) * 1000000
  if (clean.endsWith('K')) return parseFloat(clean) * 1000
  return parseFloat(clean) || 0
}

function makeTaxDefaults(scale: number): TaxData {
  return {
    income: [
      { id: 1, source: 'Primary W-2 Income', amount: Math.round(185000 * scale), taxable: Math.round(185000 * scale), rate: '32%', type: 'Ordinary' },
      { id: 2, source: 'Secondary W-2 Income', amount: Math.round(142000 * scale), taxable: Math.round(142000 * scale), rate: '32%', type: 'Ordinary' },
      { id: 3, source: 'Dividends', amount: Math.round(18400 * scale), taxable: Math.round(18400 * scale), rate: '15%', type: 'Qualified' },
      { id: 4, source: 'Capital Gains', amount: Math.round(24800 * scale), taxable: Math.round(24800 * scale), rate: '15%', type: 'Long-term' },
      { id: 5, source: 'Interest Income', amount: Math.round(8200 * scale), taxable: Math.round(8200 * scale), rate: '32%', type: 'Ordinary' },
      { id: 6, source: 'Rental Income', amount: Math.round(36000 * scale), taxable: Math.round(28800 * scale), rate: '32%', type: 'Ordinary' },
      { id: 7, source: '401k Contributions', amount: -Math.round(46000 * scale), taxable: 0, rate: '0%', type: 'Deferred' },
      { id: 8, source: 'IRA Contributions', amount: -Math.round(14000 * scale), taxable: 0, rate: '0%', type: 'Deferred' },
    ],
    deductions: [
      { id: 1, item: 'Mortgage Interest', amount: Math.round(24800 * scale), status: 'Confirmed' },
      { id: 2, item: 'Property Taxes', amount: Math.round(12400 * scale), status: 'Confirmed' },
      { id: 3, item: 'Charitable Donations', amount: Math.round(8200 * scale), status: 'Confirmed' },
      { id: 4, item: 'Business Expenses', amount: Math.round(4100 * scale), status: 'Review' },
      { id: 5, item: 'HSA Contribution', amount: 3850, status: 'Confirmed' },
    ],
  }
}

const TAX_RATES = ['0%', '10%', '12%', '15%', '22%', '24%', '32%', '35%', '37%']
const TAX_TYPES = ['Ordinary', 'Qualified', 'Long-term', 'Deferred', 'Self-Employment', 'Passive', 'Other']
const DED_STATUSES = ['Confirmed', 'Review', 'N/A']

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border-bright)',
  color: 'var(--text-primary)', fontFamily: 'IBM Plex Mono', fontSize: '11px',
  padding: '8px 10px', outline: 'none', boxSizing: 'border-box'
}
const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer' }

type ModalState = null | { type: 'income', mode: 'add' | 'edit', editId?: number } | { type: 'deduction', mode: 'add' | 'edit', editId?: number }

const blankIncome = { source: '', amount: '', taxable: '', rate: '32%', type: 'Ordinary' }
const blankDed = { item: '', amount: '', status: 'Confirmed' }

const brackets = [
  { bracket: '10%', range: '$0 — $23,200', threshold: 23200 },
  { bracket: '12%', range: '$23,200 — $94,300', threshold: 94300 },
  { bracket: '22%', range: '$94,300 — $201,050', threshold: 201050 },
  { bracket: '24%', range: '$201,050 — $383,900', threshold: 383900 },
  { bracket: '32%', range: '$383,900 — $487,450', threshold: 487450 },
  { bracket: '35%', range: '$487,450 — $731,200', threshold: 731200 },
  { bracket: '37%', range: '$731,200+', threshold: Infinity },
]

export default function ClientTax() {
  const { id } = useParams()
  const { getClient, updateClient } = useClients()
  const client = getClient(id as string)
  const chartRef = useRef(null)
  const [activeTab, setActiveTab] = useState(0)
  const tabs = ['Overview', 'Income', 'Deductions', 'Harvesting', 'Strategies']

  const netWorthVal = parseVal(client?.netWorth || '$4.28M')
  const scale = netWorthVal / 4280000

  const defaults = makeTaxDefaults(scale)

  const [income, setIncome] = useState<TaxIncomeItem[]>(() =>
    client?.taxData ? client.taxData.income : defaults.income
  )
  const [deductions, setDeductions] = useState<TaxDeductionItem[]>(() =>
    client?.taxData ? client.taxData.deductions : defaults.deductions
  )

  const [modal, setModal] = useState<ModalState>(null)
  const [incomeForm, setIncomeForm] = useState(blankIncome)
  const [dedForm, setDedForm] = useState(blankDed)

  useEffect(() => {
    const s = parseVal(client?.netWorth || '$4.28M') / 4280000
    const d = makeTaxDefaults(s)
    if (client?.taxData) {
      setIncome(client.taxData.income)
      setDeductions(client.taxData.deductions)
    } else {
      setIncome(d.income)
      setDeductions(d.deductions)
    }
    setModal(null)
    setActiveTab(0)
  }, [client?.id])

  function saveTax(newIncome: TaxIncomeItem[], newDeductions: TaxDeductionItem[]) {
    updateClient(id as string, { taxData: { income: newIncome, deductions: newDeductions } })
  }

  function openAddIncome() {
    setIncomeForm(blankIncome)
    setModal({ type: 'income', mode: 'add' })
  }
  function openEditIncome(item: TaxIncomeItem) {
    setIncomeForm({ source: item.source, amount: String(Math.abs(item.amount)), taxable: String(item.taxable), rate: item.rate, type: item.type })
    setModal({ type: 'income', mode: 'edit', editId: item.id })
  }
  function deleteIncome(itemId: number) {
    const n = income.filter(i => i.id !== itemId)
    setIncome(n)
    saveTax(n, deductions)
  }
  function saveIncomeModal() {
    if (!incomeForm.source.trim()) return
    const parse = (s: string) => parseInt(s.replace(/[^0-9-]/g, '')) || 0
    const amt = parse(incomeForm.amount)
    const tax = incomeForm.taxable !== '' ? parse(incomeForm.taxable) : amt
    let newIncome: TaxIncomeItem[]
    if (modal && (modal as any).mode === 'add') {
      newIncome = [...income, { id: Date.now(), source: incomeForm.source.trim(), amount: amt, taxable: tax, rate: incomeForm.rate, type: incomeForm.type }]
    } else {
      const editId = (modal as any).editId
      newIncome = income.map(i => i.id === editId ? { ...i, source: incomeForm.source.trim(), amount: amt, taxable: tax, rate: incomeForm.rate, type: incomeForm.type } : i)
    }
    setIncome(newIncome)
    saveTax(newIncome, deductions)
    setModal(null)
  }

  function openAddDeduction() {
    setDedForm(blankDed)
    setModal({ type: 'deduction', mode: 'add' })
  }
  function openEditDeduction(item: TaxDeductionItem) {
    setDedForm({ item: item.item, amount: String(item.amount), status: item.status })
    setModal({ type: 'deduction', mode: 'edit', editId: item.id })
  }
  function deleteDeduction(itemId: number) {
    const n = deductions.filter(d => d.id !== itemId)
    setDeductions(n)
    saveTax(income, n)
  }
  function saveDedModal() {
    if (!dedForm.item.trim()) return
    const amt = parseInt(dedForm.amount.replace(/[^0-9]/g, '')) || 0
    let newDeds: TaxDeductionItem[]
    if (modal && (modal as any).mode === 'add') {
      newDeds = [...deductions, { id: Date.now(), item: dedForm.item.trim(), amount: amt, status: dedForm.status }]
    } else {
      const editId = (modal as any).editId
      newDeds = deductions.map(d => d.id === editId ? { ...d, item: dedForm.item.trim(), amount: amt, status: dedForm.status } : d)
    }
    setDeductions(newDeds)
    saveTax(income, newDeds)
    setModal(null)
  }

  // Computed values
  const totalIncome = income.filter(i => i.amount > 0).reduce((s, i) => s + i.amount, 0)
  const totalTaxable = income.reduce((s, i) => s + i.taxable, 0)
  const totalDeductions = deductions.reduce((s, d) => s + d.amount, 0)
  const estTaxLiability = Math.round(84200 * scale)
  const effectiveRate = totalTaxable > 0 ? ((estTaxLiability / totalTaxable) * 100).toFixed(1) : '0.0'
  const taxSavingsYTD = Math.round(12400 * scale)

  const harvestOpps = [
    { holding: 'VXUS', loss: -Math.round(8400 * scale), action: 'Harvest', priority: 'HIGH', color: 'var(--green)' },
    { holding: 'VNQ', loss: -Math.round(4200 * scale), action: 'Harvest', priority: 'MED', color: 'var(--yellow)' },
    { holding: 'BND', loss: -Math.round(2100 * scale), action: 'Review', priority: 'LOW', color: 'var(--text-secondary)' },
  ]
  const totalHarvest = harvestOpps.reduce((s, h) => s + Math.abs(h.loss), 0)
  const rothAmount = Math.round(42000 * scale)
  const qcdAmount = Math.round(8200 * scale)
  const assetLocSaving = Math.round(3200 * scale)
  const strategies = [
    { title: 'Tax Loss Harvesting', impact: '-$' + totalHarvest.toLocaleString() + ' liability', detail: 'Harvest losses in VXUS and VNQ before Dec 31 to offset capital gains.', priority: 'HIGH', color: 'var(--green)' },
    { title: 'Roth Conversion', impact: '-$' + (rothAmount * 2).toLocaleString() + ' lifetime', detail: 'Convert $' + rothAmount.toLocaleString() + ' to Roth this year to reduce future RMDs.', priority: 'HIGH', color: 'var(--green)' },
    { title: 'Qualified Charitable Dist.', impact: '-$' + qcdAmount.toLocaleString() + ' liability', detail: 'Use QCD from IRA to satisfy charitable goals completely tax-free.', priority: 'MED', color: 'var(--yellow)' },
    { title: 'Asset Location Optimization', impact: '-$' + assetLocSaving.toLocaleString() + ' annually', detail: 'Move bonds to tax-deferred accounts and equities to taxable.', priority: 'MED', color: 'var(--yellow)' },
  ]

  const ordinaryTaxHistory = [68400, 72100, 78200, 80100, 82400, 84200].map(v => Math.round(v * scale))
  const capGainsTaxHistory = [8200, 12400, 6800, 9200, 11400, 14800].map(v => Math.round(v * scale))
  const currentBracketIdx = brackets.findIndex(b => totalTaxable <= b.threshold)

  useEffect(() => { if (client?.hasData && activeTab === 0) loadChart() }, [activeTab, client, scale])

  async function loadChart() {
    if (typeof window !== 'undefined' && !(window as any).Chart) {
      await new Promise((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js'
        script.onload = () => resolve(true)
        document.head.appendChild(script)
      })
    }
    const ctx = (chartRef.current as any)?.getContext('2d')
    if (!ctx) return
    const existing = (window as any).Chart?.getChart(chartRef.current)
    if (existing) existing.destroy()
    new (window as any).Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['2020', '2021', '2022', '2023', '2024', '2025 Est'],
        datasets: [
          { label: 'Ordinary Income Tax', data: ordinaryTaxHistory, backgroundColor: 'rgba(255,102,0,0.7)', borderColor: '#ff6600', borderWidth: 1 },
          { label: 'Capital Gains Tax', data: capGainsTaxHistory, backgroundColor: 'rgba(0,204,68,0.7)', borderColor: '#00cc44', borderWidth: 1 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#111', borderColor: '#ff6600', borderWidth: 1, titleColor: '#ff6600', bodyColor: '#e8e8e8', titleFont: { family: 'IBM Plex Mono', size: 10 }, bodyFont: { family: 'IBM Plex Mono', size: 10 }, callbacks: { label: (ctx: any) => ' $' + ctx.raw.toLocaleString() } } },
        scales: {
          x: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } },
          y: { stacked: true, grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 }, callback: (v: any) => '$' + (v / 1000).toFixed(0) + 'K' } }
        }
      }
    })
  }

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

  const isIncomeModal = modal?.type === 'income'
  const isDedModal = modal?.type === 'deduction'

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', flexShrink: 0 }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
        <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · TAX PLANNING · 2025 TAX YEAR</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {[
          { label: 'Est. Tax Liability', value: '$' + estTaxLiability.toLocaleString(), color: 'var(--red)' },
          { label: 'Effective Rate', value: effectiveRate + '%', color: 'var(--yellow)' },
          { label: 'Tax Savings YTD', value: '$' + taxSavingsYTD.toLocaleString(), color: 'var(--green)' },
          { label: 'Harvest Opportunity', value: '$' + totalHarvest.toLocaleString(), color: 'var(--orange)' },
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
            {brackets.map((b, idx) => {
              const isCurrent = idx === currentBracketIdx
              const isFilled = idx < currentBracketIdx
              const status = isCurrent ? 'CURRENT' : isFilled ? 'FILLED' : 'AVAILABLE'
              const color = isCurrent ? 'var(--orange)' : isFilled ? 'var(--red)' : 'var(--green)'
              return (
                <div key={b.bracket} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', marginBottom: '3px', border: '1px solid ' + (isCurrent ? 'rgba(255,102,0,0.4)' : 'var(--border)'), background: isCurrent ? 'var(--orange-glow)' : 'transparent' }}>
                  <span style={{ fontSize: '10px', fontWeight: 700, color, width: '36px' }}>{b.bracket}</span>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)', flex: 1, paddingLeft: '8px' }}>{b.range}</span>
                  <span style={{ fontSize: '8px', color, letterSpacing: '1px' }}>{status}</span>
                </div>
              )
            })}
          </div>
        )}

        {activeTab === 1 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>INCOME BREAKDOWN · 2025</span>
              <button onClick={openAddIncome} style={{ padding: '4px 12px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '1px' }}>+ ADD</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 90px 50px 80px 52px', padding: '4px 6px', borderBottom: '1px solid var(--border-bright)' }}>
              {['SOURCE', 'AMOUNT', 'TAXABLE', 'RATE', 'TYPE', ''].map(h => (
                <span key={h} style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px' }}>{h}</span>
              ))}
            </div>
            {income.map(row => (
              <div key={row.id} style={{ display: 'grid', gridTemplateColumns: '1fr 90px 90px 50px 80px 52px', padding: '7px 6px', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{row.source}</span>
                <span style={{ fontSize: '9px', fontWeight: 700, color: row.amount < 0 ? 'var(--green)' : 'var(--text-primary)' }}>${Math.abs(row.amount).toLocaleString()}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-primary)' }}>${row.taxable.toLocaleString()}</span>
                <span style={{ fontSize: '9px', color: row.rate === '0%' ? 'var(--green)' : 'var(--text-primary)' }}>{row.rate}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>{row.type}</span>
                <div style={{ display: 'flex', gap: '3px' }}>
                  <button onClick={() => openEditIncome(row)} style={{ padding: '2px 5px', fontSize: '8px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-dim)', cursor: 'pointer' }}>✎</button>
                  <button onClick={() => deleteIncome(row.id)} style={{ padding: '2px 5px', fontSize: '8px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid rgba(255,34,68,0.3)', color: 'var(--red)', cursor: 'pointer' }}>✕</button>
                </div>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>DEDUCTIONS · 2025</span>
              <button onClick={openAddDeduction} style={{ padding: '4px 12px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '1px' }}>+ ADD</button>
            </div>
            {deductions.map(d => {
              const leftColor = d.status === 'Confirmed' ? 'var(--green)' : d.status === 'Review' ? 'var(--yellow)' : 'var(--border)'
              const statusColor = d.status === 'Confirmed' ? 'var(--green)' : d.status === 'Review' ? 'var(--yellow)' : 'var(--text-dim)'
              return (
                <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', marginBottom: '4px', border: '1px solid var(--border)', borderLeft: '2px solid ' + leftColor }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-primary)', fontWeight: 600 }}>{d.item}</span>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>${d.amount.toLocaleString()}</span>
                    <span style={{ fontSize: '8px', color: statusColor, border: '1px solid ' + statusColor, padding: '1px 6px', letterSpacing: '1px' }}>{d.status}</span>
                    <button onClick={() => openEditDeduction(d)} style={{ padding: '2px 5px', fontSize: '8px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-dim)', cursor: 'pointer' }}>✎</button>
                    <button onClick={() => deleteDeduction(d.id)} style={{ padding: '2px 5px', fontSize: '8px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid rgba(255,34,68,0.3)', color: 'var(--red)', cursor: 'pointer' }}>✕</button>
                  </div>
                </div>
              )
            })}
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
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--green)' }}>${totalHarvest.toLocaleString()}</div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '4px' }}>Estimated tax savings at 32% bracket: ${Math.round(totalHarvest * 0.32).toLocaleString()}</div>
            </div>
          </div>
        )}

        {activeTab === 4 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>TAX STRATEGIES · 2025</div>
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

      {/* Income Modal */}
      {isIncomeModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--orange)', width: '440px' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-panel2)' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>{(modal as any).mode === 'add' ? '+ ADD INCOME SOURCE' : '✎ EDIT INCOME SOURCE'}</span>
              <span onClick={() => setModal(null)} style={{ fontSize: '14px', color: 'var(--text-dim)', cursor: 'pointer' }}>✕</span>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'SOURCE NAME *', key: 'source', placeholder: 'e.g. W-2 Salary, Rental Income' },
                { label: 'AMOUNT ($)', key: 'amount', placeholder: 'e.g. 150000' },
                { label: 'TAXABLE AMOUNT ($)', key: 'taxable', placeholder: 'Defaults to amount if blank' },
              ].map(field => (
                <div key={field.key}>
                  <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{field.label}</div>
                  <input type="text" placeholder={field.placeholder} value={(incomeForm as any)[field.key]}
                    onChange={e => setIncomeForm(p => ({ ...p, [field.key]: e.target.value }))}
                    style={inputStyle}
                    onFocus={e => (e.target as HTMLElement).style.borderColor = 'var(--orange)'}
                    onBlur={e => (e.target as HTMLElement).style.borderColor = 'var(--border-bright)'}
                  />
                </div>
              ))}
              <div>
                <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>TAX RATE</div>
                <select value={incomeForm.rate} onChange={e => setIncomeForm(p => ({ ...p, rate: e.target.value }))} style={selectStyle}>
                  {TAX_RATES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>INCOME TYPE</div>
                <select value={incomeForm.type} onChange={e => setIncomeForm(p => ({ ...p, type: e.target.value }))} style={selectStyle}>
                  {TAX_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                {(modal as any).mode === 'edit' && (
                  <button onClick={() => { deleteIncome((modal as any).editId); setModal(null) }} style={{ padding: '10px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid rgba(255,34,68,0.4)', color: 'var(--red)', cursor: 'pointer', letterSpacing: '1px' }}>DELETE</button>
                )}
                <button onClick={() => setModal(null)} style={{ flex: 1, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>CANCEL</button>
                <button onClick={saveIncomeModal} style={{ flex: 2, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>{(modal as any).mode === 'add' ? '+ ADD INCOME' : '✓ SAVE'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deduction Modal */}
      {isDedModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--orange)', width: '440px' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-panel2)' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>{(modal as any).mode === 'add' ? '+ ADD DEDUCTION' : '✎ EDIT DEDUCTION'}</span>
              <span onClick={() => setModal(null)} style={{ fontSize: '14px', color: 'var(--text-dim)', cursor: 'pointer' }}>✕</span>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>DEDUCTION ITEM *</div>
                <input type="text" placeholder="e.g. Mortgage Interest, Charitable Donation" value={dedForm.item}
                  onChange={e => setDedForm(p => ({ ...p, item: e.target.value }))}
                  style={inputStyle}
                  onFocus={e => (e.target as HTMLElement).style.borderColor = 'var(--orange)'}
                  onBlur={e => (e.target as HTMLElement).style.borderColor = 'var(--border-bright)'}
                />
              </div>
              <div>
                <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>AMOUNT ($)</div>
                <input type="text" placeholder="e.g. 12000" value={dedForm.amount}
                  onChange={e => setDedForm(p => ({ ...p, amount: e.target.value }))}
                  style={inputStyle}
                  onFocus={e => (e.target as HTMLElement).style.borderColor = 'var(--orange)'}
                  onBlur={e => (e.target as HTMLElement).style.borderColor = 'var(--border-bright)'}
                />
              </div>
              <div>
                <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>STATUS</div>
                <select value={dedForm.status} onChange={e => setDedForm(p => ({ ...p, status: e.target.value }))} style={selectStyle}>
                  {DED_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                {(modal as any).mode === 'edit' && (
                  <button onClick={() => { deleteDeduction((modal as any).editId); setModal(null) }} style={{ padding: '10px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid rgba(255,34,68,0.4)', color: 'var(--red)', cursor: 'pointer', letterSpacing: '1px' }}>DELETE</button>
                )}
                <button onClick={() => setModal(null)} style={{ flex: 1, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>CANCEL</button>
                <button onClick={saveDedModal} style={{ flex: 2, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>{(modal as any).mode === 'add' ? '+ ADD DEDUCTION' : '✓ SAVE'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
