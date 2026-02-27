'use client'
import { useState } from 'react'
import LeftPanel from '@/components/panels/LeftPanel'
import RightPanel from '@/components/panels/RightPanel'

const summaryMetrics = [
  { label: 'Total Coverage', value: '$4.2M', color: 'var(--green)' },
  { label: 'Annual Premiums', value: '$18,400', color: 'var(--orange)' },
  { label: 'Coverage Gap', value: '$800K', color: 'var(--red)' },
  { label: 'Overall Score', value: '72/100', color: 'var(--yellow)' },
]

const policies = [
  {
    id: 1,
    type: 'Life Insurance',
    icon: '🛡',
    carrier: 'Northwestern Mutual',
    policyNum: 'NM-4821-L',
    coverage: '$2,000,000',
    premium: '$4,200/yr',
    status: 'ACTIVE',
    statusColor: 'var(--green)',
    expiry: 'Term to 2038',
    score: 68,
    gap: '$800,000',
    details: [
      { label: 'Policy Type', value: '20-Year Term' },
      { label: 'Face Value', value: '$2,000,000' },
      { label: 'Annual Premium', value: '$4,200' },
      { label: 'Insured', value: 'Robert Chen' },
      { label: 'Beneficiary', value: 'Sarah Chen' },
      { label: 'Issue Date', value: 'Mar 2018' },
      { label: 'Expiry', value: 'Mar 2038' },
      { label: 'Cash Value', value: 'None (Term)' },
    ],
    recommendations: [
      'Coverage gap of $800K identified vs estate planning needs',
      'Consider adding $1M term policy to close gap before 2027',
      'Evaluate permanent life for estate tax liquidity needs',
    ]
  },
  {
    id: 2,
    type: 'Disability',
    icon: '💼',
    carrier: 'Guardian Life',
    policyNum: 'GL-4821-D',
    coverage: '$12,000/mo',
    premium: '$3,800/yr',
    status: 'ACTIVE',
    statusColor: 'var(--green)',
    expiry: 'To Age 65',
    score: 82,
    gap: 'None',
    details: [
      { label: 'Policy Type', value: 'Own-Occupation' },
      { label: 'Monthly Benefit', value: '$12,000' },
      { label: 'Annual Premium', value: '$3,800' },
      { label: 'Insured', value: 'Robert Chen' },
      { label: 'Elimination Period', value: '90 Days' },
      { label: 'Benefit Period', value: 'To Age 65' },
      { label: 'COLA Rider', value: '3% Annual' },
      { label: 'Coverage Ratio', value: '78% of income' },
    ],
    recommendations: [
      'Coverage is adequate at 78% of current income',
      'Consider adding Sarah to disability coverage',
      'Review COLA rider adequacy against inflation of 2.8%',
    ]
  },
  {
    id: 3,
    type: 'Long-Term Care',
    icon: '🏥',
    carrier: 'Not Insured',
    policyNum: 'N/A',
    coverage: '$0',
    premium: '$0/yr',
    status: 'NOT COVERED',
    statusColor: 'var(--red)',
    expiry: 'N/A',
    score: 20,
    gap: '$400,000',
    details: [
      { label: 'Policy Type', value: 'None' },
      { label: 'Coverage', value: '$0' },
      { label: 'Est. LTC Need', value: '$400,000' },
      { label: 'Avg LTC Cost', value: '$108,000/yr' },
      { label: 'Avg Duration', value: '3.7 Years' },
      { label: 'Self-Insurance', value: 'Possible' },
      { label: 'Risk Level', value: 'HIGH' },
      { label: 'Recommended By', value: 'Age 60' },
    ],
    recommendations: [
      'Critical gap — no LTC coverage exposes $400K+ in portfolio risk',
      'Recommend hybrid life/LTC policy for cost-effective solution',
      'Quote from carriers now — premiums increase significantly after 60',
    ]
  },
  {
    id: 4,
    type: 'Property',
    icon: '🏠',
    carrier: 'Chubb Insurance',
    policyNum: 'CH-4821-P',
    coverage: '$3,200,000',
    premium: '$6,800/yr',
    status: 'ACTIVE',
    statusColor: 'var(--green)',
    expiry: 'Dec 2026',
    score: 88,
    gap: 'None',
    details: [
      { label: 'Home Coverage', value: '$1,800,000' },
      { label: 'Auto Coverage', value: '$500,000' },
      { label: 'Umbrella', value: '$1,000,000' },
      { label: 'Annual Premium', value: '$6,800' },
      { label: 'Deductible', value: '$2,500' },
      { label: 'Renewal Date', value: 'Dec 2026' },
      { label: 'Claims History', value: 'None (5yr)' },
      { label: 'Discount Applied', value: 'Multi-policy' },
    ],
    recommendations: [
      'Coverage is strong — consider increasing umbrella to $2M',
      'Review auto coverage limits annually as vehicle values change',
      'Jewelry and art rider may be needed for personal property',
    ]
  },
]

export default function Insurance() {
  const [activePolicy, setActivePolicy] = useState(0)
  const policy = policies[activePolicy]

  function scoreColor(score: number) {
    if (score >= 80) return 'var(--green)'
    if (score >= 60) return 'var(--yellow)'
    return 'var(--red)'
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', height: '100%', overflow: 'hidden' }}>
      <LeftPanel />

      <div style={{ borderRight: '1px solid var(--border)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

        {/* SUMMARY */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', borderBottom: '1px solid var(--border)' }}>
          {summaryMetrics.map(m => (
            <div key={m.label} style={{ padding: '10px', borderRight: '1px solid var(--border)' }}>
              <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '4px' }}>{m.label}</div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: m.color }}>{m.value}</div>
            </div>
          ))}
        </div>

        {/* POLICY TABS */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
          {policies.map((p, i) => (
            <div
              key={p.id}
              onClick={() => setActivePolicy(i)}
              style={{
                flex: 1,
                padding: '10px 8px',
                cursor: 'pointer',
                borderRight: '1px solid var(--border)',
                borderBottom: i === activePolicy ? '2px solid var(--orange)' : 'none',
                background: i === activePolicy ? 'var(--orange-glow)' : 'transparent',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '18px', marginBottom: '4px' }}>{p.icon}</div>
              <div style={{ fontSize: '8px', color: i === activePolicy ? 'var(--orange)' : 'var(--text-secondary)', fontWeight: 600 }}>
                {p.type}
              </div>
              <div style={{ fontSize: '10px', fontWeight: 700, color: p.statusColor, marginTop: '4px' }}>
                {p.status}
              </div>
            </div>
          ))}
        </div>

        {/* POLICY HEADER */}
        <div style={{
          padding: '10px 12px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--bg-panel2)'
        }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{policy.carrier}</div>
            <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px' }}>Policy: {policy.policyNum} · {policy.expiry}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--orange)' }}>{policy.coverage}</div>
            <div style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{policy.premium} premium</div>
          </div>
        </div>

        {/* SCORE */}
        <div style={{ padding: '12px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>COVERAGE SCORE</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: scoreColor(policy.score) }}>{policy.score}/100</span>
          </div>
          <div style={{ height: '10px', background: 'var(--border-bright)', borderRadius: '5px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: policy.score + '%',
              background: 'linear-gradient(90deg, var(--red), var(--yellow) 60%, var(--green))',
              borderRadius: '5px',
              transition: 'width 0.6s ease'
            }} />
          </div>
          {policy.gap && policy.gap !== 'None' && (
            <div style={{ marginTop: '8px', padding: '6px 10px', background: 'rgba(255,34,68,0.08)', border: '1px solid rgba(255,34,68,0.2)', borderLeft: '2px solid var(--red)' }}>
              <span style={{ fontSize: '9px', color: 'var(--red)', fontWeight: 700 }}>COVERAGE GAP: {policy.gap}</span>
            </div>
          )}
        </div>

        {/* DETAILS */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>POLICY DETAILS</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            {policy.details.map(d => (
              <div key={d.label} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '5px 8px',
                borderBottom: '1px solid var(--border)',
                borderRight: '1px solid var(--border)'
              }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{d.label}</span>
                <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-primary)' }}>{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RECOMMENDATIONS */}
        <div style={{ padding: '10px' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>AI RECOMMENDATIONS</div>
          {policy.recommendations.map((rec, i) => (
            <div key={i} style={{
              display: 'flex',
              gap: '10px',
              padding: '8px 10px',
              marginBottom: '6px',
              background: 'var(--orange-glow)',
              border: '1px solid rgba(255,102,0,0.2)',
              borderLeft: '2px solid var(--orange)'
            }}>
              <span style={{ fontSize: '9px', color: 'var(--orange)', fontWeight: 700, flexShrink: 0 }}>0{i + 1}</span>
              <span style={{ fontSize: '10px', color: 'var(--text-primary)', lineHeight: 1.5 }}>{rec}</span>
            </div>
          ))}
        </div>

      </div>
      <RightPanel />
    </div>
  )
}
