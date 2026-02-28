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

const documents = [
  { doc: 'Revocable Living Trust', status: 'CURRENT', updated: 'Jan 2024', color: 'var(--green)' },
  { doc: 'Last Will & Testament', status: 'CURRENT', updated: 'Jan 2024', color: 'var(--green)' },
  { doc: 'Durable Power of Attorney', status: 'CURRENT', updated: 'Jan 2024', color: 'var(--green)' },
  { doc: 'Healthcare Directive', status: 'REVIEW', updated: 'Mar 2021', color: 'var(--yellow)' },
  { doc: 'HIPAA Authorization', status: 'REVIEW', updated: 'Mar 2021', color: 'var(--yellow)' },
  { doc: 'Pour-Over Will', status: 'CURRENT', updated: 'Jan 2024', color: 'var(--green)' },
  { doc: 'Irrevocable Life Ins. Trust', status: 'NOT DONE', updated: 'N/A', color: 'var(--red)' },
  { doc: 'Family Limited Partnership', status: 'NOT DONE', updated: 'N/A', color: 'var(--red)' },
]

const timeline = [
  { year: '2025', event: 'Establish ILIT', status: 'URGENT', color: 'var(--red)', detail: 'Engage attorney immediately — premiums increase with age' },
  { year: '2025', event: 'Begin Gift Tax Program', status: 'URGENT', color: 'var(--red)', detail: 'Start $18K annual gifting to beneficiaries this calendar year' },
  { year: '2026', event: 'Review Healthcare Directive', status: 'PLANNED', color: 'var(--yellow)', detail: 'Update healthcare directive and HIPAA authorization documents' },
  { year: '2027', event: 'Trust Review & Update', status: 'PLANNED', color: 'var(--yellow)', detail: 'Comprehensive 3-year trust review with estate attorney' },
  { year: '2029', event: 'FLP Evaluation', status: 'FUTURE', color: 'var(--text-dim)', detail: 'Evaluate Family Limited Partnership as estate grows' },
  { year: '2031', event: 'Retirement Estate Transition', status: 'FUTURE', color: 'var(--text-dim)', detail: 'Update beneficiary designations and trust funding at retirement' },
]

export default function ClientEstate() {
  const { id } = useParams()
  const { getClient } = useClients()
  const client = getClient(id as string)
  const [activeTab, setActiveTab] = useState(0)
  const tabs = ['Overview', 'Documents', 'Beneficiaries', 'Strategies', 'Timeline']

  const netWorthVal = parsePortfolioValue(client?.netWorth || '$4.28M')
  const portfolioVal = parsePortfolioValue(client?.portfolio || '$2.94M')
  const scale = netWorthVal / 4280000

  const lastName = (client?.name || 'Family').split(/\s+/).pop() || 'Family'

  const estateAssets = [
    { asset: 'Primary Residence', value: Math.round(1850000 * scale), type: 'Real Estate', taxable: true },
    { asset: 'Investment Portfolio', value: portfolioVal, type: 'Financial', taxable: true },
    { asset: '401k / IRA Accounts', value: Math.round(680000 * scale), type: 'Retirement', taxable: false },
    { asset: 'Life Insurance', value: Math.round(2000000 * scale), type: 'Insurance', taxable: false },
    { asset: 'Business Interest', value: Math.round(420000 * scale), type: 'Business', taxable: true },
    { asset: 'Personal Property', value: Math.round(180000 * scale), type: 'Personal', taxable: true },
    { asset: 'Vacation Property', value: Math.round(620000 * scale), type: 'Real Estate', taxable: true },
    { asset: 'Cash & Equivalents', value: Math.round(240000 * scale), type: 'Financial', taxable: true },
  ]

  const beneficiaries = [
    { name: client?.name || 'Primary Beneficiary', relation: 'Primary', alloc: '50%', account: 'All Accounts', type: 'Primary' },
    { name: 'Family Member 1', relation: 'Beneficiary', alloc: '25%', account: 'Trust', type: 'Contingent' },
    { name: 'Family Member 2', relation: 'Beneficiary', alloc: '25%', account: 'Trust', type: 'Contingent' },
    { name: lastName + ' Family Trust', relation: 'Trust', alloc: '100%', account: 'Rollover IRA', type: 'Contingent' },
  ]

  const ilifAmount = Math.round(2000000 * scale)
  const giftAmount = Math.round(72000 * scale)
  const crtAmount = Math.round(420000 * scale)
  const qozAmount = Math.round(180000 * scale)
  const ilifTaxSavings = Math.round(ilifAmount * 0.4)

  const strategies = [
    { title: 'Irrevocable Life Insurance Trust (ILIT)', impact: '-' + (ilifAmount >= 1000000 ? '$' + (ilifAmount/1000000).toFixed(1) + 'M' : '$' + Math.round(ilifAmount/1000) + 'K') + ' from taxable estate', priority: 'URGENT', color: 'var(--red)', detail: 'Removing ' + (ilifAmount >= 1000000 ? '$' + (ilifAmount/1000000).toFixed(1) + 'M' : '$' + Math.round(ilifAmount/1000) + 'K') + ' life insurance from taxable estate saves an estimated $' + Math.round(ilifTaxSavings/1000) + 'K in estate taxes at current rates.' },
    { title: 'Annual Gift Tax Exclusion Program', impact: '-$' + Math.round(giftAmount/1000) + 'K/yr from estate', priority: 'HIGH', color: 'var(--orange)', detail: 'Gift $18,000 per year to each of 4 recipients tax-free. Over 10 years this removes $' + Math.round(giftAmount * 10 / 1000) + 'K from the taxable estate.' },
    { title: 'Charitable Remainder Trust (CRT)', impact: '-$' + Math.round(crtAmount/1000) + 'K from estate', priority: 'MED', color: 'var(--yellow)', detail: 'Transfer appreciated assets into CRT to avoid capital gains and generate a charitable deduction.' },
    { title: 'Qualified Opportunity Zone Investment', impact: 'Defer $' + Math.round(qozAmount/1000) + 'K in gains', priority: 'MED', color: 'var(--yellow)', detail: 'Roll $' + Math.round(qozAmount/1000) + 'K in capital gains into a QOZ fund to defer taxes and potentially exclude future appreciation.' },
  ]

  const totalEstate = estateAssets.reduce((s, a) => s + a.value, 0)
  const taxableEstate = estateAssets.filter(a => a.taxable).reduce((s, a) => s + a.value, 0)
  const exemption = 13610000
  const estEstateTax = taxableEstate > exemption ? (taxableEstate - exemption) * 0.4 : 0
  const transferGoal = Math.round(5000000 * scale)
  const successProb = 72

  if (!client) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>CLIENT NOT FOUND</div>
  )

  if (!client.hasData) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
      <div style={{ fontSize: '32px' }}>🏛</div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>NO ESTATE DATA YET</div>
      <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Complete account setup first to view estate planning for {client.name}</div>
    </div>
  )

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', flexShrink: 0 }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
        <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · ESTATE PLANNING · 2025</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {[
          { label: 'Total Estate Value', value: '$' + (totalEstate/1000000).toFixed(2) + 'M', color: 'var(--green)' },
          { label: 'Est. Estate Tax', value: estEstateTax > 0 ? '$' + (estEstateTax/1000).toFixed(0) + 'K' : '$0', color: estEstateTax > 0 ? 'var(--red)' : 'var(--green)' },
          { label: 'Transfer Goal', value: transferGoal >= 1000000 ? '$' + (transferGoal/1000000).toFixed(1) + 'M' : '$' + Math.round(transferGoal/1000) + 'K', color: 'var(--orange)' },
          { label: 'Success Probability', value: successProb + '%', color: successProb >= 80 ? 'var(--green)' : successProb >= 60 ? 'var(--yellow)' : 'var(--red)' },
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
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>ESTATE ASSETS</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 100px 80px', padding: '4px 6px', borderBottom: '1px solid var(--border-bright)' }}>
              {['ASSET', 'VALUE', 'TYPE', 'TAXABLE'].map(h => (
                <span key={h} style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px' }}>{h}</span>
              ))}
            </div>
            {estateAssets.map(a => (
              <div key={a.asset} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 100px 80px', padding: '8px 6px', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-primary)', fontWeight: 600 }}>{a.asset}</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--green)' }}>${(a.value/1000).toFixed(0)}K</span>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{a.type}</span>
                <span style={{ fontSize: '9px', color: a.taxable ? 'var(--yellow)' : 'var(--green)', fontWeight: 700 }}>{a.taxable ? 'YES' : 'NO'}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 6px', marginTop: '4px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--orange)' }}>TOTAL ESTATE</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--orange)' }}>${(totalEstate/1000000).toFixed(2)}M</span>
            </div>
            <div style={{ marginTop: '16px', fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>ESTATE TAX ESTIMATE</div>
            {[
              { label: 'Gross Taxable Estate', value: '$' + (taxableEstate/1000000).toFixed(2) + 'M', color: 'var(--text-primary)' },
              { label: '2025 Federal Exemption', value: '$13.61M', color: 'var(--green)' },
              { label: 'Taxable Above Exemption', value: taxableEstate > exemption ? '$' + ((taxableEstate - exemption)/1000).toFixed(0) + 'K' : '$0', color: 'var(--text-primary)' },
              { label: 'Est. Federal Estate Tax (40%)', value: estEstateTax > 0 ? '$' + (estEstateTax/1000).toFixed(0) + 'K' : '$0 — Under Exemption', color: estEstateTax > 0 ? 'var(--red)' : 'var(--green)' },
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{r.label}</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: r.color }}>{r.value}</span>
              </div>
            ))}
            <div style={{ marginTop: '12px', padding: '10px 12px', background: 'rgba(255,204,0,0.06)', border: '1px solid rgba(255,204,0,0.2)', borderLeft: '2px solid var(--yellow)' }}>
              <div style={{ fontSize: '9px', color: 'var(--yellow)', fontWeight: 700, marginBottom: '4px' }}>⚠ EXEMPTION SUNSET WARNING</div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                The current $13.61M exemption is set to sunset in 2026, reverting to approx. $7M. This could expose the estate to significant federal estate taxes. Immediate planning action recommended.
              </div>
            </div>
          </div>
        )}

        {activeTab === 1 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>ESTATE DOCUMENTS</div>
            {documents.map(d => (
              <div key={d.doc} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', marginBottom: '4px', border: '1px solid var(--border)', borderLeft: '2px solid ' + d.color }}>
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-primary)' }}>{d.doc}</div>
                  <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginTop: '2px' }}>Last updated: {d.updated}</div>
                </div>
                <span style={{ fontSize: '8px', color: d.color, border: '1px solid ' + d.color, padding: '2px 8px', letterSpacing: '1px', fontWeight: 700 }}>{d.status}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 2 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>BENEFICIARY DESIGNATIONS</div>
            {beneficiaries.map((b, i) => (
              <div key={i} style={{ padding: '12px 14px', marginBottom: '6px', border: '1px solid var(--border)', borderLeft: '2px solid ' + (b.type === 'Primary' ? 'var(--orange)' : 'var(--border-bright)'), display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>{b.name}</div>
                  <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>{b.relation} · {b.account}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: b.type === 'Primary' ? 'var(--orange)' : 'var(--text-secondary)' }}>{b.alloc}</div>
                  <span style={{ fontSize: '8px', color: b.type === 'Primary' ? 'var(--orange)' : 'var(--text-dim)', border: '1px solid ' + (b.type === 'Primary' ? 'var(--orange)' : 'var(--border)'), padding: '1px 5px', letterSpacing: '1px' }}>{b.type}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 3 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>ESTATE STRATEGIES</div>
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

        {activeTab === 4 && (
          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>ESTATE PLANNING TIMELINE</div>
            <div style={{ position: 'relative', paddingLeft: '20px' }}>
              <div style={{ position: 'absolute', left: '7px', top: 0, bottom: 0, width: '1px', background: 'var(--border-bright)' }} />
              {timeline.map((t, i) => (
                <div key={i} style={{ position: 'relative', marginBottom: '16px' }}>
                  <div style={{ position: 'absolute', left: '-17px', top: '10px', width: '10px', height: '10px', borderRadius: '50%', background: t.color, border: '2px solid var(--bg-primary)' }} />
                  <div style={{ padding: '10px 12px', border: '1px solid var(--border)', borderLeft: '2px solid ' + t.color, background: t.status === 'URGENT' ? 'rgba(255,34,68,0.04)' : 'transparent' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{ fontSize: '10px', fontWeight: 700, color: t.color }}>{t.year}</span>
                        <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-primary)' }}>{t.event}</span>
                      </div>
                      <span style={{ fontSize: '8px', color: t.color, border: '1px solid ' + t.color, padding: '1px 6px', letterSpacing: '1px' }}>{t.status}</span>
                    </div>
                    <div style={{ fontSize: '9px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{t.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
