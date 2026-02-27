'use client'
import { useState } from 'react'
import LeftPanel from '@/components/panels/LeftPanel'
import RightPanel from '@/components/panels/RightPanel'

const goals = [
  {
    id: 1,
    name: 'Retirement 2031',
    icon: '🎯',
    prob: 87,
    status: 'ON TRACK',
    statusColor: 'var(--green)',
    target: '$6,800,000',
    current: '$2,940,000',
    monthly: '$4,000',
    timeframe: '6 Years',
    gap: '$0',
    details: [
      { label: 'Target Date', value: 'Jan 2031' },
      { label: 'Target Amount', value: '$6,800,000' },
      { label: 'Current Savings', value: '$2,940,000' },
      { label: 'Monthly Contribution', value: '$4,000' },
      { label: 'Required Return', value: '6.8%' },
      { label: 'Expected Return', value: '7.2%' },
      { label: 'Success Probability', value: '87%' },
      { label: 'Shortfall Risk', value: 'Low' },
    ]
  },
  {
    id: 2,
    name: 'College Fund',
    icon: '🎓',
    prob: 73,
    status: 'NEEDS ATTENTION',
    statusColor: 'var(--yellow)',
    target: '$320,000',
    current: '$180,000',
    monthly: '$1,200',
    timeframe: '8 Years',
    gap: '$28,000',
    details: [
      { label: 'Target Date', value: 'Sep 2033' },
      { label: 'Target Amount', value: '$320,000' },
      { label: 'Current Savings', value: '$180,000' },
      { label: 'Monthly Contribution', value: '$1,200' },
      { label: 'Required Return', value: '5.2%' },
      { label: 'Expected Return', value: '6.1%' },
      { label: 'Success Probability', value: '73%' },
      { label: 'Shortfall Risk', value: 'Medium' },
    ]
  },
  {
    id: 3,
    name: 'Vacation Home',
    icon: '🏡',
    prob: 58,
    status: 'AT RISK',
    statusColor: 'var(--yellow)',
    target: '$850,000',
    current: '$120,000',
    monthly: '$2,500',
    timeframe: '5 Years',
    gap: '$142,000',
    details: [
      { label: 'Target Date', value: 'Jun 2030' },
      { label: 'Target Amount', value: '$850,000' },
      { label: 'Current Savings', value: '$120,000' },
      { label: 'Monthly Contribution', value: '$2,500' },
      { label: 'Required Return', value: '9.1%' },
      { label: 'Expected Return', value: '6.8%' },
      { label: 'Success Probability', value: '58%' },
      { label: 'Shortfall Risk', value: 'High' },
    ]
  },
  {
    id: 4,
    name: 'Estate Transfer',
    icon: '🏛️',
    prob: 42,
    status: 'CRITICAL',
    statusColor: 'var(--red)',
    target: '$5,000,000',
    current: '$1,340,000',
    monthly: '$0',
    timeframe: '20 Years',
    gap: '$800,000',
    details: [
      { label: 'Target Date', value: 'Dec 2045' },
      { label: 'Target Amount', value: '$5,000,000' },
      { label: 'Current Value', value: '$1,340,000' },
      { label: 'Insurance Gap', value: '$800,000' },
      { label: 'Estate Tax Risk', value: '$420,000' },
      { label: 'Trust Structure', value: 'None' },
      { label: 'Success Probability', value: '42%' },
      { label: 'Shortfall Risk', value: 'Critical' },
    ]
  },
]

const recommendations: Record<number, string[]> = {
  1: [
    'Increase monthly contribution by $500 to boost success rate to 92%',
    'Consider Roth conversion ladder to reduce future tax burden',
    'Review asset allocation — slight shift to growth may improve outcome',
  ],
  2: [
    'Increase 529 contributions by $400/mo to close projected gap',
    'Consider superfunding 529 with lump sum contribution this year',
    'Explore prepaid tuition plans as a hedge against tuition inflation',
  ],
  3: [
    'Current savings rate will not meet target by 2030 — increase by $1,200/mo',
    'Consider 5-year delay to 2035 which raises success rate to 81%',
    'Explore bridge financing or HELOC on primary residence as alternative',
  ],
  4: [
    'Establish irrevocable life insurance trust (ILIT) immediately',
    'Purchase $800K term life policy to close insurance coverage gap',
    'Set up family limited partnership to reduce estate tax exposure',
  ],
}

export default function Goals() {
  const [activeGoal, setActiveGoal] = useState(0)
  const goal = goals[activeGoal]

  function probColor(prob: number) {
    if (prob >= 80) return 'var(--green)'
    if (prob >= 60) return 'var(--yellow)'
    return 'var(--red)'
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', height: '100%', overflow: 'hidden' }}>
      <LeftPanel />

      <div style={{ borderRight: '1px solid var(--border)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

        {/* GOAL SELECTOR TABS */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          {goals.map((g, i) => (
            <div
              key={g.id}
              onClick={() => setActiveGoal(i)}
              style={{
                flex: 1,
                padding: '10px 8px',
                cursor: 'pointer',
                borderRight: '1px solid var(--border)',
                borderBottom: i === activeGoal ? '2px solid var(--orange)' : 'none',
                background: i === activeGoal ? 'var(--orange-glow)' : 'transparent',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '16px', marginBottom: '4px' }}>{g.icon}</div>
              <div style={{ fontSize: '9px', color: i === activeGoal ? 'var(--orange)' : 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.5px' }}>
                {g.name}
              </div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: probColor(g.prob), marginTop: '4px' }}>
                {g.prob}%
              </div>
            </div>
          ))}
        </div>

        {/* GOAL STATUS BANNER */}
        <div style={{
          padding: '8px 12px',
          background: `${goal.statusColor}15`,
          borderBottom: `1px solid ${goal.statusColor}40`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, color: goal.statusColor, letterSpacing: '2px' }}>
            ● {goal.status}
          </div>
          <div style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>
            {goal.timeframe} remaining · Gap: <span style={{ color: goal.gap === '$0' ? 'var(--green)' : 'var(--red)', fontWeight: 700 }}>{goal.gap}</span>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div style={{ padding: '12px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>CURRENT: <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{goal.current}</span></span>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>TARGET: <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{goal.target}</span></span>
          </div>
          <div style={{ height: '8px', background: 'var(--border-bright)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${Math.min((parseInt(goal.current.replace(/[$,M]/g, '')) / parseInt(goal.target.replace(/[$,]/g, ''))) * 100 * (goal.current.includes('M') ? 1000 : 1), 100)}%`,
              background: `linear-gradient(90deg, ${goal.statusColor}, ${goal.statusColor}aa)`,
              borderRadius: '4px',
              transition: 'width 0.6s ease'
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
            <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>$0</span>
            <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{goal.target}</span>
          </div>
        </div>

        {/* SUCCESS PROBABILITY METER */}
        <div style={{ padding: '12px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>SUCCESS PROBABILITY</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: probColor(goal.prob) }}>{goal.prob}%</span>
          </div>
          <div style={{ height: '12px', background: 'var(--border-bright)', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${goal.prob}%`,
              background: `linear-gradient(90deg, var(--red), var(--yellow) 60%, var(--green))`,
              borderRadius: '6px',
              transition: 'width 0.6s ease'
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
            <span style={{ fontSize: '8px', color: 'var(--red)' }}>0% CRITICAL</span>
            <span style={{ fontSize: '8px', color: 'var(--yellow)' }}>50% AT RISK</span>
            <span style={{ fontSize: '8px', color: 'var(--green)' }}>100% SECURE</span>
          </div>
        </div>

        {/* GOAL DETAILS */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            GOAL DETAILS
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            {goal.details.map(d => (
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

        {/* AI RECOMMENDATIONS */}
        <div style={{ padding: '10px' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            ▶ AI RECOMMENDATIONS
          </div>
          {recommendations[goal.id].map((rec, i) => (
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
              <span style={{ fontSize: '10px', color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans, sans-serif', lineHeight: 1.5 }}>{rec}</span>
            </div>
          ))}
        </div>

      </div>
      <RightPanel />
    </div>
  )
}
