'use client'
import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useClients } from '@/lib/clientStore'

const defaultGoals = [
  {
    id: 1,
    icon: '🎯',
    name: 'Retirement',
    status: 'ON TRACK',
    statusColor: 'var(--green)',
    targetYear: 2031,
    targetAmount: 4000000,
    currentSaved: 2940000,
    monthlyContrib: 4000,
    successProb: 87,
    requiredReturn: 5.2,
    expectedReturn: 6.8,
    shortfallRisk: 'Low',
    recommendations: [
      'Increase 401k contribution to maximum $23,000 for 2025',
      'Consider Roth conversion of $42,000 before hitting next bracket',
      'Maintain current asset allocation — on pace for 2031 target',
    ]
  },
  {
    id: 2,
    icon: '🎓',
    name: 'College Fund',
    status: 'NEEDS ATTENTION',
    statusColor: 'var(--yellow)',
    targetYear: 2032,
    targetAmount: 280000,
    currentSaved: 180000,
    monthlyContrib: 1200,
    successProb: 73,
    requiredReturn: 7.1,
    expectedReturn: 6.8,
    shortfallRisk: 'Medium',
    recommendations: [
      'Increase 529 monthly contribution by $300 to close projected gap',
      'Consider superfunding 529 with lump sum up to $90,000 this year',
      'Review investment options — current allocation is too conservative for timeline',
    ]
  },
  {
    id: 3,
    icon: '🏡',
    name: 'Vacation Home',
    status: 'AT RISK',
    statusColor: 'var(--yellow)',
    targetYear: 2028,
    targetAmount: 600000,
    currentSaved: 120000,
    monthlyContrib: 2000,
    successProb: 58,
    requiredReturn: 9.8,
    expectedReturn: 6.8,
    shortfallRisk: 'High',
    recommendations: [
      'Current savings rate falls $180K short of 2028 target',
      'Consider extending timeline to 2030 to improve success rate to 78%',
      'Explore bridge financing options or reduce target property budget',
    ]
  },
  {
    id: 4,
    icon: '🏛',
    name: 'Estate Transfer',
    status: 'CRITICAL',
    statusColor: 'var(--red)',
    targetYear: 2045,
    targetAmount: 5000000,
    currentSaved: 4280000,
    monthlyContrib: 0,
    successProb: 42,
    requiredReturn: 8.4,
    expectedReturn: 6.8,
    shortfallRisk: 'Critical',
    recommendations: [
      'Establish ILIT immediately to remove $2M life insurance from taxable estate',
      'Begin annual gifting program — $18,000 per recipient tax-free',
      'Engage estate attorney to review and update trust documents',
    ]
  },
]

function probColor(prob) {
  if (prob >= 80) return 'var(--green)'
  if (prob >= 60) return 'var(--yellow)'
  return 'var(--red)'
}

export default function ClientGoals() {
  const { id } = useParams()
  const { getClient } = useClients()
  const client = getClient(id as string)
  const [activeGoal, setActiveGoal] = useState(0)
  const [goals, setGoals] = useState(defaultGoals)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', targetYear: '2030', targetAmount: '', currentSaved: '', monthlyContrib: '' })

  const goal = goals[activeGoal]
  const progress = Math.min(100, Math.round((goal.currentSaved / goal.targetAmount) * 100))
  const yearsLeft = goal.targetYear - 2025
  const amountLeft = goal.targetAmount - goal.currentSaved

  function addGoal() {
    if (!form.name || !form.targetAmount) return
    const newGoal = {
      id: goals.length + 1,
      icon: '⭐',
      name: form.name,
      status: 'IN PROGRESS',
      statusColor: 'var(--cyan)',
      targetYear: parseInt(form.targetYear),
      targetAmount: parseInt(form.targetAmount.replace(/\D/g, '')),
      currentSaved: parseInt((form.currentSaved || '0').replace(/\D/g, '')),
      monthlyContrib: parseInt((form.monthlyContrib || '0').replace(/\D/g, '')),
      successProb: 50,
      requiredReturn: 6.0,
      expectedReturn: 6.8,
      shortfallRisk: 'Medium',
      recommendations: ['Complete financial analysis to generate recommendations for this goal.']
    }
    setGoals(prev => [...prev, newGoal])
    setActiveGoal(goals.length)
    setForm({ name: '', targetYear: '2030', targetAmount: '', currentSaved: '', monthlyContrib: '' })
    setShowAdd(false)
  }

  if (!client) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>CLIENT NOT FOUND</div>
  )

  if (!client.hasData) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
      <div style={{ fontSize: '32px' }}>🎯</div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>NO GOALS YET</div>
      <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Complete account setup first to manage financial goals for {client.name}</div>
    </div>
  )

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
          <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · FINANCIAL GOALS · {goals.length} ACTIVE GOALS</div>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ padding: '6px 16px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>
          + ADD GOAL
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {goals.map((g, i) => (
          <div key={g.id} onClick={() => setActiveGoal(i)} style={{ padding: '12px 14px', borderRight: '1px solid var(--border)', cursor: 'pointer', background: i === activeGoal ? 'var(--orange-glow)' : 'transparent', borderBottom: i === activeGoal ? '2px solid var(--orange)' : 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '18px' }}>{g.icon}</span>
              <span style={{ fontSize: '7px', padding: '1px 6px', border: '1px solid ' + g.statusColor, color: g.statusColor, letterSpacing: '1px' }}>{g.status}</span>
            </div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: i === activeGoal ? 'var(--orange)' : 'var(--text-primary)' }}>{g.name}</div>
            <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>Target: {g.targetYear}</div>
            <div style={{ marginTop: '6px', height: '3px', background: 'var(--border-bright)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: Math.min(100, Math.round((g.currentSaved / g.targetAmount) * 100)) + '%', height: '100%', background: probColor(g.successProb), borderRadius: '2px' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px' }}>
              <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{Math.min(100, Math.round((g.currentSaved / g.targetAmount) * 100))}% funded</span>
              <span style={{ fontSize: '8px', fontWeight: 700, color: probColor(g.successProb) }}>{g.successProb}%</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', flex: 1, minHeight: 0 }}>

        <div style={{ overflowY: 'auto', borderRight: '1px solid var(--border)' }}>

          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-panel)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>{goal.icon}</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{goal.name}</div>
                <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px' }}>Target: {goal.targetYear} · {yearsLeft} years away</div>
              </div>
            </div>
            <span style={{ fontSize: '9px', padding: '3px 10px', border: '1px solid ' + goal.statusColor, color: goal.statusColor, fontWeight: 700, letterSpacing: '1px' }}>{goal.status}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderBottom: '1px solid var(--border)' }}>
            {[
              { label: 'Target Amount', value: '$' + (goal.targetAmount/1000000).toFixed(2) + 'M', color: 'var(--text-primary)' },
              { label: 'Current Saved', value: '$' + (goal.currentSaved/1000000).toFixed(2) + 'M', color: 'var(--orange)' },
              { label: 'Amount Needed', value: '$' + (amountLeft/1000).toFixed(0) + 'K', color: amountLeft > 0 ? 'var(--red)' : 'var(--green)' },
            ].map(m => (
              <div key={m.label} style={{ padding: '12px 16px', borderRight: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
                <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{m.label}</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: m.color }}>{m.value}</div>
              </div>
            ))}
          </div>

          <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>FUNDING PROGRESS</span>
              <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{progress}% funded</span>
            </div>
            <div style={{ height: '12px', background: 'var(--border-bright)', borderRadius: '6px', overflow: 'hidden', marginBottom: '6px' }}>
              <div style={{ width: progress + '%', height: '100%', background: 'linear-gradient(90deg, var(--orange), ' + probColor(goal.successProb) + ')', borderRadius: '6px', transition: 'width 0.6s ease' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>$0</span>
              <span style={{ fontSize: '8px', color: 'var(--orange)', fontWeight: 700 }}>${(goal.currentSaved/1000).toFixed(0)}K saved</span>
              <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>${(goal.targetAmount/1000000).toFixed(1)}M target</span>
            </div>
          </div>

          <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>SUCCESS PROBABILITY</span>
              <span style={{ fontSize: '28px', fontWeight: 700, color: probColor(goal.successProb) }}>{goal.successProb}%</span>
            </div>
            <div style={{ height: '16px', background: 'linear-gradient(90deg, var(--red), var(--yellow) 50%, var(--green))', borderRadius: '8px', position: 'relative', marginBottom: '8px' }}>
              <div style={{ position: 'absolute', top: '-4px', left: goal.successProb + '%', transform: 'translateX(-50%)', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg-primary)', border: '3px solid ' + probColor(goal.successProb), transition: 'left 0.4s ease' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '8px', color: 'var(--red)' }}>0% — Critical</span>
              <span style={{ fontSize: '8px', color: 'var(--yellow)' }}>50% — Moderate</span>
              <span style={{ fontSize: '8px', color: 'var(--green)' }}>100% — Excellent</span>
            </div>
          </div>

          <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>GOAL DETAILS</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              {[
                { label: 'Target Date', value: goal.targetYear.toString() },
                { label: 'Years Remaining', value: yearsLeft + ' years' },
                { label: 'Monthly Contribution', value: '$' + goal.monthlyContrib.toLocaleString() },
                { label: 'Required Return', value: goal.requiredReturn + '%' },
                { label: 'Expected Return', value: goal.expectedReturn + '%' },
                { label: 'Shortfall Risk', value: goal.shortfallRisk },
              ].map(d => (
                <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderBottom: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{d.label}</span>
                  <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-primary)' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: '16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>AI RECOMMENDATIONS</div>
            {goal.recommendations.map((rec, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', padding: '10px 12px', marginBottom: '6px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)', borderLeft: '2px solid var(--orange)' }}>
                <span style={{ fontSize: '9px', color: 'var(--orange)', fontWeight: 700, flexShrink: 0 }}>0{i + 1}</span>
                <span style={{ fontSize: '10px', color: 'var(--text-primary)', lineHeight: 1.6 }}>{rec}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ overflowY: 'auto', background: 'var(--bg-panel)' }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>ALL GOALS SUMMARY</div>
          </div>
          {goals.map((g, i) => (
            <div key={g.id} onClick={() => setActiveGoal(i)} style={{ padding: '12px', borderBottom: '1px solid var(--border)', cursor: 'pointer', background: i === activeGoal ? 'var(--orange-glow)' : 'transparent' }}
              onMouseEnter={e => { if (i !== activeGoal) (e.currentTarget as HTMLElement).style.background = 'rgba(255,102,0,0.04)' }}
              onMouseLeave={e => { if (i !== activeGoal) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '14px' }}>{g.icon}</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, color: i === activeGoal ? 'var(--orange)' : 'var(--text-primary)' }}>{g.name}</span>
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: probColor(g.successProb) }}>{g.successProb}%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>${(g.currentSaved/1000).toFixed(0)}K of ${(g.targetAmount/1000).toFixed(0)}K</span>
                <span style={{ fontSize: '8px', color: g.statusColor }}>{g.status}</span>
              </div>
              <div style={{ height: '4px', background: 'var(--border-bright)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: Math.min(100, Math.round((g.currentSaved / g.targetAmount) * 100)) + '%', height: '100%', background: probColor(g.successProb), borderRadius: '2px' }} />
              </div>
            </div>
          ))}

          <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>OVERALL PLAN HEALTH</div>
            {[
              { label: 'Goals On Track', value: goals.filter(g => g.successProb >= 80).length.toString(), color: 'var(--green)' },
              { label: 'Needs Attention', value: goals.filter(g => g.successProb >= 60 && g.successProb < 80).length.toString(), color: 'var(--yellow)' },
              { label: 'At Risk', value: goals.filter(g => g.successProb < 60).length.toString(), color: 'var(--red)' },
              { label: 'Avg Success Rate', value: Math.round(goals.reduce((s, g) => s + g.successProb, 0) / goals.length) + '%', color: 'var(--orange)' },
            ].map(s => (
              <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{s.label}</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--orange)', width: '420px' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-panel2)' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>+ NEW GOAL</span>
              <span onClick={() => setShowAdd(false)} style={{ fontSize: '14px', color: 'var(--text-dim)', cursor: 'pointer' }}>✕</span>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'GOAL NAME *', key: 'name', placeholder: 'e.g. Retirement, College Fund' },
                { label: 'TARGET YEAR', key: 'targetYear', placeholder: 'e.g. 2035' },
                { label: 'TARGET AMOUNT *', key: 'targetAmount', placeholder: 'e.g. 2000000' },
                { label: 'CURRENT SAVED', key: 'currentSaved', placeholder: 'e.g. 500000' },
                { label: 'MONTHLY CONTRIBUTION', key: 'monthlyContrib', placeholder: 'e.g. 2000' },
              ].map(field => (
                <div key={field.key}>
                  <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{field.label}</div>
                  <input type="text" placeholder={field.placeholder} value={(form as any)[field.key]} onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                    style={{ width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border-bright)', color: 'var(--text-primary)', fontFamily: 'IBM Plex Mono', fontSize: '11px', padding: '8px 10px', outline: 'none' }}
                    onFocus={e => (e.target as HTMLElement).style.borderColor = 'var(--orange)'}
                    onBlur={e => (e.target as HTMLElement).style.borderColor = 'var(--border-bright)'}
                  />
                </div>
              ))}
              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>CANCEL</button>
                <button onClick={addGoal} style={{ flex: 2, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>+ CREATE GOAL</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
