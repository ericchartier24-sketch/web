'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useClients, GoalItem } from '@/lib/clientStore'

function parseVal(str: string): number {
  if (!str) return 0
  const clean = str.replace('$', '').trim()
  if (clean.endsWith('M')) return parseFloat(clean) * 1000000
  if (clean.endsWith('K')) return parseFloat(clean) * 1000
  return parseFloat(clean) || 0
}

function fmtGoal(v: number): string {
  if (v >= 1000000) return '$' + (v / 1000000).toFixed(2) + 'M'
  if (v >= 1000) return '$' + Math.round(v / 1000) + 'K'
  return '$' + v.toLocaleString()
}

function makeGoalDefaults(portfolioVal: number, netWorthVal: number): GoalItem[] {
  const s = portfolioVal / 2940000
  const ns = netWorthVal / 4280000
  return [
    { id: 1, icon: '🎯', name: 'Retirement', targetYear: 2031, targetAmount: Math.round(4000000 * s), currentSaved: Math.round(portfolioVal), monthlyContrib: Math.round(4000 * s), successProb: 87 },
    { id: 2, icon: '🎓', name: 'College Fund', targetYear: 2032, targetAmount: Math.round(280000 * s), currentSaved: Math.round(180000 * s), monthlyContrib: Math.round(1200 * s), successProb: 73 },
    { id: 3, icon: '🏡', name: 'Vacation Home', targetYear: 2028, targetAmount: Math.round(600000 * s), currentSaved: Math.round(120000 * s), monthlyContrib: Math.round(2000 * s), successProb: 58 },
    { id: 4, icon: '🏛', name: 'Estate Transfer', targetYear: 2045, targetAmount: Math.round(5000000 * ns), currentSaved: Math.round(netWorthVal), monthlyContrib: 0, successProb: 42 },
  ]
}

function goalStatus(prob: number) {
  if (prob >= 80) return { status: 'ON TRACK', statusColor: 'var(--green)', shortfallRisk: 'Low' }
  if (prob >= 60) return { status: 'NEEDS ATTENTION', statusColor: 'var(--yellow)', shortfallRisk: 'Medium' }
  if (prob >= 40) return { status: 'AT RISK', statusColor: 'var(--yellow)', shortfallRisk: 'High' }
  return { status: 'CRITICAL', statusColor: 'var(--red)', shortfallRisk: 'Critical' }
}

function goalRecs(name: string, prob: number): string[] {
  if (prob >= 80) return [
    `${name} is on track — continue current savings rate`,
    'Review allocation annually to maintain target return assumptions',
    'Consider increasing contributions to further strengthen success rate',
  ]
  if (prob >= 60) return [
    'Increase monthly contribution to improve success probability',
    'Review investment allocation for better risk-adjusted returns',
    'Consider extending timeline if current savings rate is constrained',
  ]
  return [
    'Immediate review recommended — goal is at significant risk',
    'Increase contributions substantially or adjust target amount',
    'Consult with advisor on restructuring savings strategy',
  ]
}

function probColor(prob: number) {
  if (prob >= 80) return 'var(--green)'
  if (prob >= 60) return 'var(--yellow)'
  return 'var(--red)'
}

const ICONS = ['🎯', '🎓', '🏡', '🏛', '💰', '🚀', '🏖', '✈️', '💼', '⭐']
const blankForm = { icon: '⭐', name: '', targetYear: String(new Date().getFullYear() + 6), targetAmount: '', currentSaved: '0', monthlyContrib: '0', successProb: '50' }

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border-bright)',
  color: 'var(--text-primary)', fontFamily: 'IBM Plex Mono', fontSize: '11px',
  padding: '8px 10px', outline: 'none', boxSizing: 'border-box'
}

export default function ClientGoals() {
  const { id } = useParams()
  const { getClient, updateClient } = useClients()
  const client = getClient(id as string)

  const portfolioVal = parseVal(client?.portfolio || '$2.94M')
  const netWorthVal = parseVal(client?.netWorth || '$4.28M')

  const [activeGoal, setActiveGoal] = useState(0)
  const [goals, setGoals] = useState<GoalItem[]>(() =>
    client?.goals !== undefined ? client.goals : makeGoalDefaults(portfolioVal, netWorthVal)
  )
  const [modal, setModal] = useState<null | 'add' | 'edit'>(null)
  const [form, setForm] = useState(blankForm)

  useEffect(() => {
    const pv = parseVal(client?.portfolio || '$2.94M')
    const nv = parseVal(client?.netWorth || '$4.28M')
    setGoals(client?.goals !== undefined ? client.goals : makeGoalDefaults(pv, nv))
    setActiveGoal(0)
    setModal(null)
  }, [client?.id])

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

  const safeIdx = Math.min(activeGoal, Math.max(0, goals.length - 1))
  const goal = goals[safeIdx]

  function openAdd() {
    setForm(blankForm)
    setModal('add')
  }

  function openEdit(g: GoalItem) {
    setForm({
      icon: g.icon, name: g.name, targetYear: String(g.targetYear),
      targetAmount: String(g.targetAmount), currentSaved: String(g.currentSaved),
      monthlyContrib: String(g.monthlyContrib), successProb: String(g.successProb)
    })
    setModal('edit')
  }

  function saveGoal() {
    if (!form.name.trim() || !form.targetAmount) return
    const parse = (s: string) => parseInt(s.replace(/[^0-9]/g, '')) || 0
    let newGoals: GoalItem[]
    if (modal === 'add') {
      const newGoal: GoalItem = {
        id: Date.now(), icon: form.icon, name: form.name.trim(),
        targetYear: parseInt(form.targetYear) || (new Date().getFullYear() + 6),
        targetAmount: parse(form.targetAmount), currentSaved: parse(form.currentSaved),
        monthlyContrib: parse(form.monthlyContrib),
        successProb: Math.min(100, Math.max(0, parseInt(form.successProb) || 50))
      }
      newGoals = [...goals, newGoal]
      setActiveGoal(newGoals.length - 1)
    } else {
      newGoals = goals.map(g => g.id === goal.id
        ? { ...g, icon: form.icon, name: form.name.trim(), targetYear: parseInt(form.targetYear) || g.targetYear, targetAmount: parse(form.targetAmount), currentSaved: parse(form.currentSaved), monthlyContrib: parse(form.monthlyContrib), successProb: Math.min(100, Math.max(0, parseInt(form.successProb) || g.successProb)) }
        : g
      )
    }
    setGoals(newGoals)
    updateClient(id as string, { goals: newGoals })
    setModal(null)
  }

  function deleteGoal(goalId: number) {
    const newGoals = goals.filter(g => g.id !== goalId)
    const newIdx = Math.min(safeIdx, Math.max(0, newGoals.length - 1))
    setGoals(newGoals)
    setActiveGoal(newIdx)
    setModal(null)
    updateClient(id as string, { goals: newGoals })
  }

  if (goals.length === 0) {
    return (
      <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
            <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · FINANCIAL GOALS · NO GOALS</div>
          </div>
          <button onClick={openAdd} style={{ padding: '6px 16px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>+ ADD GOAL</button>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          <div style={{ fontSize: '32px' }}>🎯</div>
          <div style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '2px' }}>NO GOALS — CLICK + ADD GOAL TO GET STARTED</div>
        </div>
        {modal && <GoalModal form={form} setForm={setForm} modal={modal} onSave={saveGoal} onClose={() => setModal(null)} onDelete={() => {}} />}
      </div>
    )
  }

  const { status, statusColor, shortfallRisk } = goalStatus(goal.successProb)
  const progress = Math.min(100, Math.round((goal.currentSaved / goal.targetAmount) * 100))
  const yearsLeft = goal.targetYear - new Date().getFullYear()
  const amountLeft = goal.targetAmount - goal.currentSaved
  const recs = goalRecs(goal.name, goal.successProb)
  const requiredReturn = goal.successProb >= 80 ? 5.2 : goal.successProb >= 60 ? 7.1 : 9.8

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
          <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · FINANCIAL GOALS · {goals.length} GOAL{goals.length !== 1 ? 'S' : ''}</div>
        </div>
        <button onClick={openAdd} style={{ padding: '6px 16px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>+ ADD GOAL</button>
      </div>

      {/* Goal Tab Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${goals.length}, 1fr)`, borderBottom: '1px solid var(--border)', flexShrink: 0, overflowX: 'auto' }}>
        {goals.map((g, i) => {
          const pct = Math.min(100, Math.round((g.currentSaved / g.targetAmount) * 100))
          const isActive = i === safeIdx
          return (
            <div key={g.id} onClick={() => setActiveGoal(i)} style={{ padding: '12px 14px', borderRight: '1px solid var(--border)', cursor: 'pointer', background: isActive ? 'var(--orange-glow)' : 'transparent', borderBottom: isActive ? '2px solid var(--orange)' : 'none', minWidth: '120px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '18px' }}>{g.icon}</span>
                <span style={{ fontSize: '7px', padding: '1px 5px', border: '1px solid ' + goalStatus(g.successProb).statusColor, color: goalStatus(g.successProb).statusColor, letterSpacing: '1px' }}>{goalStatus(g.successProb).status}</span>
              </div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: isActive ? 'var(--orange)' : 'var(--text-primary)' }}>{g.name}</div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>Target: {g.targetYear}</div>
              <div style={{ marginTop: '6px', height: '3px', background: 'var(--border-bright)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: pct + '%', height: '100%', background: probColor(g.successProb), borderRadius: '2px' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px' }}>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{pct}% funded</span>
                <span style={{ fontSize: '8px', fontWeight: 700, color: probColor(g.successProb) }}>{g.successProb}%</span>
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', flex: 1, minHeight: 0 }}>

        {/* Main detail panel */}
        <div style={{ overflowY: 'auto', borderRight: '1px solid var(--border)' }}>

          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-panel)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>{goal.icon}</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{goal.name}</div>
                <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px' }}>Target: {goal.targetYear} · {yearsLeft} year{yearsLeft !== 1 ? 's' : ''} away</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '9px', padding: '3px 10px', border: '1px solid ' + statusColor, color: statusColor, fontWeight: 700, letterSpacing: '1px' }}>{status}</span>
              <button onClick={() => openEdit(goal)} style={{ padding: '3px 10px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>✎ EDIT</button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderBottom: '1px solid var(--border)' }}>
            {[
              { label: 'Target Amount', value: fmtGoal(goal.targetAmount), color: 'var(--text-primary)' },
              { label: 'Current Saved', value: fmtGoal(goal.currentSaved), color: 'var(--orange)' },
              { label: amountLeft > 0 ? 'Amount Needed' : 'Surplus', value: fmtGoal(Math.abs(amountLeft)), color: amountLeft > 0 ? 'var(--red)' : 'var(--green)' },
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
              <span style={{ fontSize: '8px', color: 'var(--orange)', fontWeight: 700 }}>{fmtGoal(goal.currentSaved)} saved</span>
              <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{fmtGoal(goal.targetAmount)} target</span>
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
                { label: 'Target Date', value: String(goal.targetYear) },
                { label: 'Years Remaining', value: yearsLeft + ' year' + (yearsLeft !== 1 ? 's' : '') },
                { label: 'Monthly Contribution', value: '$' + goal.monthlyContrib.toLocaleString() },
                { label: 'Required Return', value: requiredReturn + '%' },
                { label: 'Expected Return', value: '6.8%' },
                { label: 'Shortfall Risk', value: shortfallRisk },
              ].map(d => (
                <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderBottom: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{d.label}</span>
                  <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-primary)' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: '16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>RECOMMENDATIONS</div>
            {recs.map((rec, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', padding: '10px 12px', marginBottom: '6px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)', borderLeft: '2px solid var(--orange)' }}>
                <span style={{ fontSize: '9px', color: 'var(--orange)', fontWeight: 700, flexShrink: 0 }}>0{i + 1}</span>
                <span style={{ fontSize: '10px', color: 'var(--text-primary)', lineHeight: 1.6 }}>{rec}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel - ALL GOALS SUMMARY */}
        <div style={{ overflowY: 'auto', background: 'var(--bg-panel)' }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>ALL GOALS SUMMARY</div>
          </div>
          {goals.map((g, i) => {
            const pct = Math.min(100, Math.round((g.currentSaved / g.targetAmount) * 100))
            const gs = goalStatus(g.successProb)
            const isActive = i === safeIdx
            return (
              <div key={g.id} onClick={() => setActiveGoal(i)} style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', cursor: 'pointer', background: isActive ? 'var(--orange-glow)' : 'transparent' }}
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'rgba(255,102,0,0.04)' }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '14px' }}>{g.icon}</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: isActive ? 'var(--orange)' : 'var(--text-primary)' }}>{g.name}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: probColor(g.successProb) }}>{g.successProb}%</span>
                    <button onClick={e => { e.stopPropagation(); setActiveGoal(i); openEdit(g) }} style={{ padding: '1px 5px', fontSize: '8px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-dim)', cursor: 'pointer' }}>✎</button>
                    <button onClick={e => { e.stopPropagation(); deleteGoal(g.id) }} style={{ padding: '1px 5px', fontSize: '8px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid rgba(255,34,68,0.3)', color: 'var(--red)', cursor: 'pointer' }}>✕</button>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{fmtGoal(g.currentSaved)} of {fmtGoal(g.targetAmount)}</span>
                  <span style={{ fontSize: '8px', color: gs.statusColor }}>{gs.status}</span>
                </div>
                <div style={{ height: '4px', background: 'var(--border-bright)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: pct + '%', height: '100%', background: probColor(g.successProb), borderRadius: '2px' }} />
                </div>
              </div>
            )
          })}

          <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>OVERALL PLAN HEALTH</div>
            {[
              { label: 'Goals On Track', value: String(goals.filter(g => g.successProb >= 80).length), color: 'var(--green)' },
              { label: 'Needs Attention', value: String(goals.filter(g => g.successProb >= 60 && g.successProb < 80).length), color: 'var(--yellow)' },
              { label: 'At Risk', value: String(goals.filter(g => g.successProb < 60).length), color: 'var(--red)' },
              { label: 'Avg Success Rate', value: goals.length ? Math.round(goals.reduce((s, g) => s + g.successProb, 0) / goals.length) + '%' : '—', color: 'var(--orange)' },
            ].map(s => (
              <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{s.label}</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {modal && (
        <GoalModal
          form={form} setForm={setForm} modal={modal}
          onSave={saveGoal} onClose={() => setModal(null)}
          onDelete={() => deleteGoal(goal.id)}
        />
      )}
    </div>
  )
}

function GoalModal({ form, setForm, modal, onSave, onClose, onDelete }: {
  form: any; setForm: any; modal: 'add' | 'edit'
  onSave: () => void; onClose: () => void; onDelete: () => void
}) {
  const f = (key: string, val: string) => setForm((p: any) => ({ ...p, [key]: val }))
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--orange)', width: '440px', maxHeight: '85vh', overflowY: 'auto' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-panel2)' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>{modal === 'add' ? '+ NEW GOAL' : '✎ EDIT GOAL'}</span>
          <span onClick={onClose} style={{ fontSize: '14px', color: 'var(--text-dim)', cursor: 'pointer' }}>✕</span>
        </div>
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>

          <div>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '6px' }}>ICON</div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {ICONS.map(ic => (
                <span key={ic} onClick={() => f('icon', ic)} style={{ fontSize: '20px', cursor: 'pointer', padding: '4px', border: form.icon === ic ? '2px solid var(--orange)' : '2px solid transparent', borderRadius: '4px', opacity: form.icon === ic ? 1 : 0.5 }}>{ic}</span>
              ))}
            </div>
          </div>

          {[
            { label: 'GOAL NAME *', key: 'name', placeholder: 'e.g. Retirement, College Fund' },
            { label: 'TARGET YEAR', key: 'targetYear', placeholder: 'e.g. 2035' },
            { label: 'TARGET AMOUNT ($) *', key: 'targetAmount', placeholder: 'e.g. 2000000' },
            { label: 'CURRENT SAVED ($)', key: 'currentSaved', placeholder: 'e.g. 500000' },
            { label: 'MONTHLY CONTRIBUTION ($)', key: 'monthlyContrib', placeholder: 'e.g. 2000' },
            { label: 'SUCCESS PROBABILITY (0–100)', key: 'successProb', placeholder: 'e.g. 75' },
          ].map(field => (
            <div key={field.key}>
              <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{field.label}</div>
              <input type="text" placeholder={field.placeholder} value={form[field.key]}
                onChange={e => f(field.key, e.target.value)}
                style={inputStyle}
                onFocus={e => (e.target as HTMLElement).style.borderColor = 'var(--orange)'}
                onBlur={e => (e.target as HTMLElement).style.borderColor = 'var(--border-bright)'}
              />
            </div>
          ))}

          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
            {modal === 'edit' && (
              <button onClick={onDelete} style={{ padding: '10px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid rgba(255,34,68,0.4)', color: 'var(--red)', cursor: 'pointer', letterSpacing: '1px' }}>DELETE</button>
            )}
            <button onClick={onClose} style={{ flex: 1, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>CANCEL</button>
            <button onClick={onSave} style={{ flex: 2, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>
              {modal === 'add' ? '+ CREATE GOAL' : '✓ SAVE CHANGES'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
