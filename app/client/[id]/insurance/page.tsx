'use client'
import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useClients } from '@/lib/clientStore'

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
      'Evaluate permanent life insurance for estate tax liquidity needs',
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
      'Consider adding Sarah to disability coverage — currently uninsured',
      'Review COLA rider adequacy against current inflation rate of 2.8%',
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
      'Recommend hybrid life/LTC policy for most cost-effective solution',
      'Quote from multiple carriers — premiums increase significantly after 60',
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
      'Coverage is strong — consider increasing umbrella to $2M given net worth',
      'Review auto coverage limits annually as vehicle values change',
      'Jewelry and art rider may be needed for personal property items',
    ]
  },
]

function scoreColor(score) {
  if (score >= 80) return 'var(--green)'
  if (score >= 60) return 'var(--yellow)'
  return 'var(--red)'
}

export default function ClientInsurance() {
  const { id } = useParams()
  const { getClient } = useClients()
  const client = getClient(id as string)
  const [activePolicy, setActivePolicy] = useState(0)
  const policy = policies[activePolicy]

  if (!client) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>CLIENT NOT FOUND</div>
  )

  if (!client.hasData) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
      <div style={{ fontSize: '32px' }}>🛡</div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>NO INSURANCE DATA YET</div>
      <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Complete account setup first to review insurance coverage for {client.name}</div>
    </div>
  )

  const totalCoverage = '$5.2M'
  const totalPremiums = '$14,800'
  const overallScore = Math.round(policies.reduce((s, p) => s + p.score, 0) / policies.length)

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', flexShrink: 0 }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
        <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · INSURANCE REVIEW · {policies.length} POLICIES</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {[
          { label: 'Total Coverage', value: totalCoverage, color: 'var(--green)' },
          { label: 'Annual Premiums', value: totalPremiums, color: 'var(--orange)' },
          { label: 'Coverage Gap', value: '$800K', color: 'var(--red)' },
          { label: 'Overall Score', value: overallScore + '/100', color: scoreColor(overallScore) },
        ].map(m => (
          <div key={m.label} style={{ padding: '12px 16px', borderRight: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '4px' }}>{m.label}</div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {policies.map((p, i) => (
          <div key={p.id} onClick={() => setActivePolicy(i)} style={{ flex: 1, padding: '10px 8px', cursor: 'pointer', borderRight: '1px solid var(--border)', borderBottom: i === activePolicy ? '2px solid var(--orange)' : 'none', background: i === activePolicy ? 'var(--orange-glow)' : 'transparent', textAlign: 'center' }}>
            <div style={{ fontSize: '18px', marginBottom: '4px' }}>{p.icon}</div>
            <div style={{ fontSize: '8px', color: i === activePolicy ? 'var(--orange)' : 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.5px' }}>{p.type}</div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: p.statusColor, marginTop: '4px' }}>{p.status}</div>
            <div style={{ marginTop: '6px', height: '3px', background: 'var(--border-bright)', borderRadius: '2px', overflow: 'hidden', margin: '6px 8px 0' }}>
              <div style={{ width: p.score + '%', height: '100%', background: scoreColor(p.score), borderRadius: '2px' }} />
            </div>
            <div style={{ fontSize: '8px', color: scoreColor(p.score), marginTop: '2px', fontWeight: 700 }}>{p.score}/100</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', flex: 1, minHeight: 0 }}>

        <div style={{ overflowY: 'auto', borderRight: '1px solid var(--border)' }}>

          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-panel)' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{policy.carrier}</div>
              <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px' }}>Policy: {policy.policyNum} · {policy.expiry}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--orange)' }}>{policy.coverage}</div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{policy.premium} premium</div>
            </div>
          </div>

          <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>COVERAGE SCORE</span>
              <span style={{ fontSize: '28px', fontWeight: 700, color: scoreColor(policy.score) }}>{policy.score}/100</span>
            </div>
            <div style={{ height: '12px', background: 'linear-gradient(90deg, var(--red), var(--yellow) 60%, var(--green))', borderRadius: '6px', position: 'relative', marginBottom: '8px' }}>
              <div style={{ position: 'absolute', top: '-4px', left: policy.score + '%', transform: 'translateX(-50%)', width: '20px', height: '20px', borderRadius: '50%', background: 'var(--bg-primary)', border: '3px solid ' + scoreColor(policy.score) }} />
            </div>
            {policy.gap && policy.gap !== 'None' && (
              <div style={{ marginTop: '12px', padding: '8px 12px', background: 'rgba(255,34,68,0.08)', border: '1px solid rgba(255,34,68,0.2)', borderLeft: '2px solid var(--red)' }}>
                <span style={{ fontSize: '9px', color: 'var(--red)', fontWeight: 700 }}>COVERAGE GAP IDENTIFIED: {policy.gap}</span>
              </div>
            )}
          </div>

          <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>POLICY DETAILS</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              {policy.details.map(d => (
                <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderBottom: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{d.label}</span>
                  <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-primary)' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: '16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>AI RECOMMENDATIONS</div>
            {policy.recommendations.map((rec, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', padding: '10px 12px', marginBottom: '6px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)', borderLeft: '2px solid var(--orange)' }}>
                <span style={{ fontSize: '9px', color: 'var(--orange)', fontWeight: 700, flexShrink: 0 }}>0{i + 1}</span>
                <span style={{ fontSize: '10px', color: 'var(--text-primary)', lineHeight: 1.6 }}>{rec}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ overflowY: 'auto', background: 'var(--bg-panel)' }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>ALL POLICIES SUMMARY</div>
          </div>
          {policies.map((p, i) => (
            <div key={p.id} onClick={() => setActivePolicy(i)} style={{ padding: '12px', borderBottom: '1px solid var(--border)', cursor: 'pointer', background: i === activePolicy ? 'var(--orange-glow)' : 'transparent' }}
              onMouseEnter={e => { if (i !== activePolicy) (e.currentTarget as HTMLElement).style.background = 'rgba(255,102,0,0.04)' }}
              onMouseLeave={e => { if (i !== activePolicy) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '14px' }}>{p.icon}</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: i === activePolicy ? 'var(--orange)' : 'var(--text-primary)' }}>{p.type}</span>
                </div>
                <span style={{ fontSize: '8px', color: p.statusColor, border: '1px solid ' + p.statusColor, padding: '1px 5px', letterSpacing: '1px' }}>{p.status}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{p.carrier}</span>
                <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-primary)' }}>{p.coverage}</span>
              </div>
              <div style={{ height: '4px', background: 'var(--border-bright)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: p.score + '%', height: '100%', background: scoreColor(p.score), borderRadius: '2px' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px' }}>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{p.premium}</span>
                <span style={{ fontSize: '8px', fontWeight: 700, color: scoreColor(p.score) }}>{p.score}/100</span>
              </div>
            </div>
          ))}

          <div style={{ padding: '12px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>COVERAGE HEALTH</div>
            {[
              { label: 'Policies Active', value: policies.filter(p => p.status === 'ACTIVE').length + '/' + policies.length, color: 'var(--green)' },
              { label: 'Policies At Risk', value: policies.filter(p => p.status === 'NOT COVERED').length.toString(), color: 'var(--red)' },
              { label: 'Total Annual Cost', value: '$14,800', color: 'var(--text-primary)' },
              { label: 'Overall Score', value: overallScore + '/100', color: scoreColor(overallScore) },
            ].map(s => (
              <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{s.label}</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
