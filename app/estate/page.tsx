'use client'
import { useState } from 'react'
import LeftPanel from '@/components/panels/LeftPanel'
import RightPanel from '@/components/panels/RightPanel'

const summaryMetrics = [
  { label: 'Total Estate Value', value: '$4.28M', color: 'var(--green)' },
  { label: 'Est. Estate Tax', value: '$420,000', color: 'var(--red)' },
  { label: 'Transfer Goal', value: '$5,000,000', color: 'var(--orange)' },
  { label: 'Success Probability', value: '42%', color: 'var(--red)' },
]

const estateAssets = [
  { asset: 'Investment Portfolio', value: '$2,940,000', pct: '68.7%', taxable: 'Yes', type: 'Financial' },
  { asset: 'Primary Residence', value: '$980,000', pct: '22.9%', taxable: 'Partial', type: 'Real Estate' },
  { asset: 'Rental Property', value: '$360,000', pct: '8.4%', taxable: 'Yes', type: 'Real Estate' },
  { asset: 'Business Interest', value: '$0', pct: '0%', taxable: 'N/A', type: 'Business' },
  { asset: 'Life Insurance', value: '$2,000,000', pct: 'N/A', taxable: 'No', type: 'Insurance' },
  { asset: 'Personal Property', value: '$120,000', pct: '2.8%', taxable: 'Yes', type: 'Personal' },
]

const documents = [
  { doc: 'Last Will & Testament', status: 'CURRENT', date: 'Mar 2021', color: 'var(--green)' },
  { doc: 'Revocable Living Trust', status: 'CURRENT', date: 'Mar 2021', color: 'var(--green)' },
  { doc: 'Durable Power of Attorney', status: 'CURRENT', date: 'Mar 2021', color: 'var(--green)' },
  { doc: 'Healthcare Directive', status: 'CURRENT', date: 'Mar 2021', color: 'var(--green)' },
  { doc: 'HIPAA Authorization', status: 'REVIEW', date: 'Mar 2021', color: 'var(--yellow)' },
  { doc: 'Beneficiary Designations', status: 'REVIEW', date: 'Jan 2019', color: 'var(--yellow)' },
  { doc: 'Irrevocable Trust (ILIT)', status: 'NOT DONE', date: 'N/A', color: 'var(--red)' },
  { doc: 'Family Limited Partnership', status: 'NOT DONE', date: 'N/A', color: 'var(--red)' },
]

const beneficiaries = [
  { name: 'Sarah Chen', relationship: 'Spouse', allocation: '60%', account: 'All Accounts', type: 'Primary' },
  { name: 'Michael Chen', relationship: 'Son', allocation: '20%', account: 'Taxable, 529', type: 'Contingent' },
  { name: 'Emma Chen', relationship: 'Daughter', allocation: '20%', account: 'Taxable, 529', type: 'Contingent' },
  { name: 'Chen Family Trust', relationship: 'Trust', allocation: '100%', account: 'Life Insurance', type: 'Primary' },
]

const strategies = [
  {
    title: 'Establish ILIT',
    impact: 'Removes $2M from taxable estate',
    detail: 'An Irrevocable Life Insurance Trust would remove the $2M life insurance policy from the taxable estate, saving an estimated $220,000 in estate taxes.',
    priority: 'HIGH',
    color: 'var(--green)'
  },
  {
    title: 'Annual Gift Exclusions',
    impact: '$72,000/yr tax-free transfers',
    detail: 'Utilize annual gift exclusions of $18,000 per recipient. Gifting to 4 family members removes $72,000/yr from the taxable estate.',
    priority: 'HIGH',
    color: 'var(--green)'
  },
  {
    title: 'Update Beneficiary Designations',
    impact: 'Avoids probate on $2.94M',
    detail: 'Beneficiary designations on 401k and IRA accounts are outdated. Update to ensure assets transfer directly without probate.',
    priority: 'MED',
    color: 'var(--yellow)'
  },
  {
    title: 'Roth Conversion Strategy',
    impact: 'Reduces future RMD estate erosion',
    detail: 'Converting $42,000/yr to Roth eliminates future RMDs that would otherwise reduce the estate by an estimated $340,000 over 10 years.',
    priority: 'MED',
    color: 'var(--yellow)'
  },
]

const timeline = [
  { year: '2025', event: 'Update beneficiary designations', status: 'URGENT', color: 'var(--red)' },
  { year: '2025', event: 'Establish ILIT with attorney', status: 'URGENT', color: 'var(--red)' },
  { year: '2026', event: 'Begin annual gifting program', status: 'PLANNED', color: 'var(--yellow)' },
  { year: '2026', event: 'Review trust documents', status: 'PLANNED', color: 'var(--yellow)' },
  { year: '2027', event: 'Evaluate family limited partnership', status: 'FUTURE', color: 'var(--text-dim)' },
  { year: '2031', event: 'Estate review at retirement', status: 'FUTURE', color: 'var(--text-dim)' },
]

export default function Estate() {
  const [activeTab, setActiveTab] = useState(0)
  const tabs = ['Overview', 'Documents', 'Beneficiaries', 'Strategies', 'Timeline']

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', height: '100%', overflow: 'hidden' }}>
      <LeftPanel />

      <div style={{ borderRight: '1px solid var(--border)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

        {/* SUMMARY METRICS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', borderBottom: '1px solid var(--border)' }}>
          {summaryMetrics.map(m => (
            <div key={m.label} style={{ padding: '10px', borderRight: '1px solid var(--border)' }}>
              <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '4px' }}>{m.label}</div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: m.color }}>{m.value}</div>
            </div>
          ))}
        </div>

        {/* SUB TABS */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          {tabs.map((tab, i) => (
            <div
              key={tab}
              onClick={() => setActiveTab(i)}
              style={{
                padding: '8px 14px',
                fontSize: '9px',
                fontWeight: 600,
                letterSpacing: '1px',
                textTransform: 'uppercase',
                cursor: 'pointer',
                borderRight: '1px solid var(--border)',
                borderBottom: i === activeTab ? '2px solid var(--orange)' : 'none',
                color: i === activeTab ? 'var(--orange)' : 'var(--text-secondary)',
                background: i === activeTab ? 'var(--orange-glow)' : 'transparent'
              }}
            >
              {tab}
            </div>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 0 && (
          <div>
            <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>ESTATE ASSETS</div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 90px 50px 60px 80px',
                padding: '4px 6px',
                borderBottom: '1px solid var(--border-bright)'
              }}>
                {['ASSET', 'VALUE', 'PCT', 'TAXABLE', 'TYPE'].map(h => (
                  <span key={h} style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px' }}>{h}</span>
                ))}
              </div>
              {estateAssets.map(a => (
                <div key={a.asset} style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 90px 50px 60px 80px',
                  padding: '6px',
                  borderBottom: '1px solid var(--border)'
                }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{a.asset}</span>
                  <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-primary)' }}>{a.value}</span>
                  <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>{a.pct}</span>
                  <span style={{ fontSize: '9px', color: a.taxable === 'Yes' ? 'var(--red)' : a.taxable === 'No' ? 'var(--green)' : 'var(--yellow)' }}>{a.taxable}</span>
                  <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>{a.type}</span>
                </div>
              ))}
            </div>

            {/* ESTATE TAX ESTIMATE */}
            <div style={{ padding: '10px' }}>
              <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>ESTATE TAX ESTIMATE</div>
              {[
                { label: 'Gross Estate Value', value: '$4,280,000' },
                { label: 'Federal Exemption (2025)', value: '$13,610,000' },
                { label: 'Taxable Estate', value: '$0' },
                { label: 'Est. Federal Tax', value: '$0' },
                { label: 'State Estate Tax (IL)', value: '$420,000' },
                { label: 'Total Tax Liability', value: '$420,000', highlight: true },
              ].map(r => (
                <div key={r.label} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '6px 8px',
                  borderBottom: '1px solid var(--border)',
                  background: r.highlight ? 'var(--orange-glow)' : 'transparent'
                }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{r.label}</span>
                  <span style={{ fontSize: '9px', fontWeight: 700, color: r.highlight ? 'var(--red)' : 'var(--text-primary)' }}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DOCUMENTS TAB */}
        {activeTab === 1 && (
          <div style={{ padding: '10px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>ESTATE DOCUMENTS</div>
            {documents.map(d => (
              <div key={d.doc} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 10px',
                marginBottom: '4px',
                border: '1px solid var(--border)',
                borderLeft: '2px solid ' + d.color
              }}>
                <div>
                  <div style={{ fontSize: '10px', color: 'var(--text-primary)', fontWeight: 600 }}>{d.doc}</div>
                  <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginTop: '2px' }}>Last updated: {d.date}</div>
                </div>
                <span style={{
                  padding: '2px 8px',
                  fontSize: '8px',
                  border: '1px solid ' + d.color,
                  color: d.color,
                  letterSpacing: '1px'
                }}>{d.status}</span>
              </div>
            ))}
          </div>
        )}

        {/* BENEFICIARIES TAB */}
        {activeTab === 2 && (
          <div style={{ padding: '10px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>BENEFICIARY DESIGNATIONS</div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 80px 60px 1fr 70px',
              padding: '4px 6px',
              borderBottom: '1px solid var(--border-bright)'
            }}>
              {['NAME', 'RELATION', 'ALLOC', 'ACCOUNT', 'TYPE'].map(h => (
                <span key={h} style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px' }}>{h}</span>
              ))}
            </div>
            {beneficiaries.map(b => (
              <div key={b.name} style={{
                display: 'grid',
                gridTemplateColumns: '1fr 80px 60px 1fr 70px',
                padding: '8px 6px',
                borderBottom: '1px solid var(--border)'
              }}>
                <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-primary)' }}>{b.name}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{b.relationship}</span>
                <span style={{ fontSize: '9px', color: 'var(--orange)', fontWeight: 700 }}>{b.allocation}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>{b.account}</span>
                <span style={{ fontSize: '9px', color: b.type === 'Primary' ? 'var(--green)' : 'var(--cyan)' }}>{b.type}</span>
              </div>
            ))}
            <div style={{ marginTop: '12px', padding: '8px 10px', background: 'rgba(255,204,0,0.08)', border: '1px solid rgba(255,204,0,0.2)', borderLeft: '2px solid var(--yellow)' }}>
              <span style={{ fontSize: '9px', color: 'var(--yellow)', fontWeight: 700 }}>WARNING: Beneficiary designations were last reviewed in 2019 — update recommended</span>
            </div>
          </div>
        )}

        {/* STRATEGIES TAB */}
        {activeTab === 3 && (
          <div style={{ padding: '10px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>AI ESTATE STRATEGIES</div>
            {strategies.map((s, i) => (
              <div key={i} style={{
                padding: '10px',
                marginBottom: '8px',
                background: 'var(--orange-glow)',
                border: '1px solid rgba(255,102,0,0.2)',
                borderLeft: '2px solid ' + s.color
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>{s.title}</span>
                  <span style={{
                    padding: '2px 6px',
                    fontSize: '8px',
                    border: '1px solid ' + s.color,
                    color: s.color,
                    letterSpacing: '1px'
                  }}>{s.priority}</span>
                </div>
                <div style={{ fontSize: '10px', color: s.color, fontWeight: 600, marginBottom: '4px' }}>{s.impact}</div>
                <div style={{ fontSize: '9px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{s.detail}</div>
              </div>
            ))}
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === 4 && (
          <div style={{ padding: '10px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '12px' }}>ESTATE PLANNING TIMELINE</div>
            {timeline.map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                <div style={{ flexShrink: 0, width: '36px', textAlign: 'center' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: t.color }}>{t.year}</div>
                  {i < timeline.length - 1 && (
                    <div style={{ width: '1px', height: '24px', background: 'var(--border-bright)', margin: '4px auto 0' }} />
                  )}
                </div>
                <div style={{
                  flex: 1,
                  padding: '8px 10px',
                  border: '1px solid var(--border)',
                  borderLeft: '2px solid ' + t.color,
                  background: t.status === 'URGENT' ? 'rgba(255,34,68,0.05)' : 'transparent'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-primary)', fontWeight: 600 }}>{t.event}</span>
                    <span style={{ fontSize: '8px', color: t.color, letterSpacing: '1px' }}>{t.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
      <RightPanel />
    </div>
  )
}
