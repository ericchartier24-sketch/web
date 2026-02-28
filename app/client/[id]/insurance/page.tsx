'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useClients, PolicyItem } from '@/lib/clientStore'

function parseVal(str: string): number {
  if (!str) return 0
  const clean = str.replace('$', '').trim()
  if (clean.endsWith('M')) return parseFloat(clean) * 1000000
  if (clean.endsWith('K')) return parseFloat(clean) * 1000
  return parseFloat(clean) || 0
}

function fmt(v: number): string {
  if (v >= 1000000) return '$' + (v / 1000000).toFixed(1) + 'M'
  if (v >= 1000) return '$' + Math.round(v / 1000) + 'K'
  return '$' + v.toLocaleString()
}

function scoreColor(score: number) {
  if (score >= 80) return 'var(--green)'
  if (score >= 60) return 'var(--yellow)'
  return 'var(--red)'
}

function makePolicyDefaults(scale: number, firstName: string, clientId: string): PolicyItem[] {
  const idNum = clientId.split('-')[1] || '0000'
  return [
    { id: 1, type: 'Life Insurance', icon: '🛡', carrier: 'Northwestern Mutual', policyNum: 'NM-' + idNum + '-L', coverageAmount: Math.round(2000000 * scale), annualPremium: Math.round(4200 * scale), status: 'ACTIVE', expiry: 'Term to 2038', score: 68 },
    { id: 2, type: 'Disability', icon: '💼', carrier: 'Guardian Life', policyNum: 'GL-' + idNum + '-D', coverageAmount: Math.round(12000 * scale) * 12, annualPremium: Math.round(3800 * scale), status: 'ACTIVE', expiry: 'To Age 65', score: 82 },
    { id: 3, type: 'Long-Term Care', icon: '🏥', carrier: 'Not Insured', policyNum: 'N/A', coverageAmount: 0, annualPremium: 0, status: 'NOT COVERED', expiry: 'N/A', score: 20 },
    { id: 4, type: 'Property & Umbrella', icon: '🏠', carrier: 'Chubb Insurance', policyNum: 'CH-' + idNum + '-P', coverageAmount: Math.round(3300000 * scale), annualPremium: Math.round(6800 * scale), status: 'ACTIVE', expiry: 'Dec 2026', score: 88 },
  ]
}

function getPolicyDetails(p: PolicyItem): { label: string; value: string }[] {
  return [
    { label: 'Policy Type', value: p.type },
    { label: 'Carrier', value: p.carrier },
    { label: 'Policy Number', value: p.policyNum },
    { label: 'Coverage Amount', value: p.coverageAmount > 0 ? fmt(p.coverageAmount) : 'None' },
    { label: 'Annual Premium', value: p.annualPremium > 0 ? '$' + p.annualPremium.toLocaleString() : '$0' },
    { label: 'Status', value: p.status },
    { label: 'Expiry / End Date', value: p.expiry },
    { label: 'Coverage Score', value: p.score + '/100' },
  ]
}

function getPolicyRecs(p: PolicyItem): string[] {
  const cov = p.coverageAmount > 0 ? fmt(p.coverageAmount) : 'no coverage'
  if (p.score < 50) return [
    `${p.type} has significant gaps — immediate review required`,
    `Coverage of ${cov} is insufficient — consider increasing limits`,
    'Schedule comprehensive insurance audit with your advisor',
  ]
  if (p.score < 75) return [
    `${p.type} is adequate but has room for improvement`,
    `Review ${cov} coverage against current asset values annually`,
    'Consider inflation adjustments to policy limits',
  ]
  return [
    `${p.type} coverage at ${cov} is strong`,
    'Review annually and after major life events (marriage, property purchase)',
    'Consider bundling with other policies for premium discounts',
  ]
}

const POLICY_TYPES = ['Life Insurance', 'Disability', 'Long-Term Care', 'Property & Umbrella', 'Health', 'Auto', 'Umbrella', 'Business', 'Other']
const POLICY_STATUSES = ['ACTIVE', 'PENDING', 'NOT COVERED', 'LAPSED', 'REVIEW']
const POLICY_ICONS = ['🛡', '💼', '🏥', '🏠', '🚗', '☂️', '💊', '🏢', '⭐']

const blankForm: Omit<PolicyItem, 'id'> = {
  type: 'Life Insurance', icon: '🛡', carrier: '', policyNum: '',
  coverageAmount: 0, annualPremium: 0, status: 'ACTIVE', expiry: '', score: 70
}

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border-bright)',
  color: 'var(--text-primary)', fontFamily: 'IBM Plex Mono', fontSize: '11px',
  padding: '8px 10px', outline: 'none', boxSizing: 'border-box'
}
const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer' }

export default function ClientInsurance() {
  const { id } = useParams()
  const { getClient, updateClient } = useClients()
  const client = getClient(id as string)
  const [activePolicy, setActivePolicy] = useState(0)
  const [modal, setModal] = useState<null | 'add' | 'edit'>(null)
  const [form, setForm] = useState<Omit<PolicyItem, 'id'>>(blankForm)

  const netWorthVal = parseVal(client?.netWorth || '$4.28M')
  const scale = netWorthVal / 4280000
  const firstName = (client?.name || '').split(/[\s&]+/)[0] || 'Client'

  const [policies, setPolicies] = useState<PolicyItem[]>(() =>
    client?.policies !== undefined ? client.policies : makePolicyDefaults(scale, firstName, client?.id || '')
  )

  useEffect(() => {
    const s = parseVal(client?.netWorth || '$4.28M') / 4280000
    const fn = (client?.name || '').split(/[\s&]+/)[0] || 'Client'
    setPolicies(client?.policies !== undefined ? client.policies : makePolicyDefaults(s, fn, client?.id || ''))
    setActivePolicy(0)
    setModal(null)
  }, [client?.id])

  function savePolicies(updated: PolicyItem[]) {
    setPolicies(updated)
    updateClient(id as string, { policies: updated })
  }

  function openAdd() {
    setForm({ ...blankForm })
    setModal('add')
  }

  function openEdit() {
    const p = policies[safeIdx]
    setForm({
      type: p.type, icon: p.icon, carrier: p.carrier, policyNum: p.policyNum,
      coverageAmount: p.coverageAmount, annualPremium: p.annualPremium,
      status: p.status, expiry: p.expiry, score: p.score
    })
    setModal('edit')
  }

  function savePolicy() {
    if (!form.carrier.trim() && !form.type) return
    let newPolicies: PolicyItem[]
    if (modal === 'add') {
      newPolicies = [...policies, { ...form, id: Date.now() }]
      setActivePolicy(newPolicies.length - 1)
    } else {
      const pId = policies[safeIdx].id
      newPolicies = policies.map(p => p.id === pId ? { ...p, ...form } : p)
    }
    savePolicies(newPolicies)
    setModal(null)
  }

  function deletePolicy(policyId: number) {
    const newPolicies = policies.filter(p => p.id !== policyId)
    setActivePolicy(prev => Math.min(prev, Math.max(0, newPolicies.length - 1)))
    savePolicies(newPolicies)
    setModal(null)
  }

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

  const safeIdx = Math.min(activePolicy, Math.max(0, policies.length - 1))
  const policy = policies[safeIdx]

  const totalCoverageVal = policies.reduce((s, p) => s + p.coverageAmount, 0)
  const totalPremiumVal = policies.reduce((s, p) => s + p.annualPremium, 0)
  const activeCount = policies.filter(p => p.status === 'ACTIVE').length
  const overallScore = policies.length ? Math.round(policies.reduce((s, p) => s + p.score, 0) / policies.length) : 0

  if (policies.length === 0) {
    return (
      <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
            <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · INSURANCE REVIEW · NO POLICIES</div>
          </div>
          <button onClick={openAdd} style={{ padding: '6px 16px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>+ ADD POLICY</button>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          <div style={{ fontSize: '32px' }}>🛡</div>
          <div style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '2px' }}>NO POLICIES — CLICK + ADD POLICY TO GET STARTED</div>
        </div>
        {modal && <PolicyModal form={form} setForm={setForm} modal={modal} onSave={savePolicy} onClose={() => setModal(null)} onDelete={() => {}} />}
      </div>
    )
  }

  const details = getPolicyDetails(policy)
  const recs = getPolicyRecs(policy)

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
          <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · INSURANCE REVIEW · {policies.length} POLIC{policies.length !== 1 ? 'IES' : 'Y'}</div>
        </div>
        <button onClick={openAdd} style={{ padding: '6px 16px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>+ ADD POLICY</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {[
          { label: 'Total Coverage', value: fmt(totalCoverageVal), color: 'var(--green)' },
          { label: 'Annual Premiums', value: '$' + totalPremiumVal.toLocaleString(), color: 'var(--orange)' },
          { label: 'Policies Active', value: activeCount + '/' + policies.length, color: activeCount === policies.length ? 'var(--green)' : 'var(--yellow)' },
          { label: 'Overall Score', value: overallScore + '/100', color: scoreColor(overallScore) },
        ].map(m => (
          <div key={m.label} style={{ padding: '12px 16px', borderRight: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '4px' }}>{m.label}</div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Policy selector tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0, overflowX: 'auto' }}>
        {policies.map((p, i) => (
          <div key={p.id} onClick={() => setActivePolicy(i)} style={{ flex: 1, padding: '10px 8px', cursor: 'pointer', borderRight: '1px solid var(--border)', borderBottom: i === safeIdx ? '2px solid var(--orange)' : 'none', background: i === safeIdx ? 'var(--orange-glow)' : 'transparent', textAlign: 'center', minWidth: '80px' }}>
            <div style={{ fontSize: '18px', marginBottom: '4px' }}>{p.icon}</div>
            <div style={{ fontSize: '8px', color: i === safeIdx ? 'var(--orange)' : 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.5px' }}>{p.type}</div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: p.status === 'ACTIVE' ? 'var(--green)' : p.status === 'NOT COVERED' ? 'var(--red)' : 'var(--yellow)', marginTop: '4px' }}>{p.status}</div>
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
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{policy.carrier || policy.type}</div>
              <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px' }}>Policy: {policy.policyNum} · {policy.expiry}</div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--orange)' }}>{policy.coverageAmount > 0 ? fmt(policy.coverageAmount) : 'No Coverage'}</div>
                <div style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>${policy.annualPremium.toLocaleString()}/yr premium</div>
              </div>
              <button onClick={openEdit} style={{ padding: '4px 10px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>✎ EDIT</button>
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
            {policy.score < 60 && (
              <div style={{ marginTop: '12px', padding: '8px 12px', background: 'rgba(255,34,68,0.08)', border: '1px solid rgba(255,34,68,0.2)', borderLeft: '2px solid var(--red)' }}>
                <span style={{ fontSize: '9px', color: 'var(--red)', fontWeight: 700 }}>COVERAGE NEEDS ATTENTION — Score: {policy.score}/100</span>
              </div>
            )}
          </div>

          <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>POLICY DETAILS</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              {details.map(d => (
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

        {/* Right panel */}
        <div style={{ overflowY: 'auto', background: 'var(--bg-panel)' }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>ALL POLICIES SUMMARY</div>
          </div>
          {policies.map((p, i) => {
            const isActive = i === safeIdx
            return (
              <div key={p.id} onClick={() => setActivePolicy(i)} style={{ padding: '12px', borderBottom: '1px solid var(--border)', cursor: 'pointer', background: isActive ? 'var(--orange-glow)' : 'transparent' }}
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'rgba(255,102,0,0.04)' }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '14px' }}>{p.icon}</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: isActive ? 'var(--orange)' : 'var(--text-primary)' }}>{p.type}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                    <span style={{ fontSize: '8px', color: p.status === 'ACTIVE' ? 'var(--green)' : 'var(--red)', border: '1px solid ' + (p.status === 'ACTIVE' ? 'var(--green)' : 'var(--red)'), padding: '1px 4px', letterSpacing: '0.5px' }}>{p.status}</span>
                    <button onClick={e => { e.stopPropagation(); setActivePolicy(i); setTimeout(openEdit, 0) }} style={{ padding: '1px 5px', fontSize: '8px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-dim)', cursor: 'pointer' }}>✎</button>
                    <button onClick={e => { e.stopPropagation(); deletePolicy(p.id) }} style={{ padding: '1px 5px', fontSize: '8px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid rgba(255,34,68,0.3)', color: 'var(--red)', cursor: 'pointer' }}>✕</button>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{p.carrier || '—'}</span>
                  <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-primary)' }}>{p.coverageAmount > 0 ? fmt(p.coverageAmount) : 'None'}</span>
                </div>
                <div style={{ height: '4px', background: 'var(--border-bright)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: p.score + '%', height: '100%', background: scoreColor(p.score), borderRadius: '2px' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px' }}>
                  <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>${p.annualPremium.toLocaleString()}/yr</span>
                  <span style={{ fontSize: '8px', fontWeight: 700, color: scoreColor(p.score) }}>{p.score}/100</span>
                </div>
              </div>
            )
          })}

          <div style={{ padding: '12px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>COVERAGE HEALTH</div>
            {[
              { label: 'Policies Active', value: activeCount + '/' + policies.length, color: 'var(--green)' },
              { label: 'Needs Review', value: String(policies.filter(p => p.score < 60).length), color: 'var(--red)' },
              { label: 'Total Annual Cost', value: '$' + totalPremiumVal.toLocaleString(), color: 'var(--text-primary)' },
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

      {modal && (
        <PolicyModal
          form={form} setForm={setForm} modal={modal}
          onSave={savePolicy} onClose={() => setModal(null)}
          onDelete={() => policy && deletePolicy(policy.id)}
        />
      )}
    </div>
  )
}

function PolicyModal({ form, setForm, modal, onSave, onClose, onDelete }: {
  form: Omit<PolicyItem, 'id'>; setForm: any; modal: 'add' | 'edit'
  onSave: () => void; onClose: () => void; onDelete: () => void
}) {
  const f = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }))
  const parseNum = (s: string) => parseInt(String(s).replace(/[^0-9]/g, '')) || 0

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--orange)', width: '460px', maxHeight: '88vh', overflowY: 'auto' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-panel2)' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>{modal === 'add' ? '+ ADD POLICY' : '✎ EDIT POLICY'}</span>
          <span onClick={onClose} style={{ fontSize: '14px', color: 'var(--text-dim)', cursor: 'pointer' }}>✕</span>
        </div>
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>

          <div>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '6px' }}>ICON</div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {POLICY_ICONS.map(ic => (
                <span key={ic} onClick={() => f('icon', ic)} style={{ fontSize: '20px', cursor: 'pointer', padding: '4px', border: form.icon === ic ? '2px solid var(--orange)' : '2px solid transparent', borderRadius: '4px', opacity: form.icon === ic ? 1 : 0.5 }}>{ic}</span>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>POLICY TYPE</div>
            <select value={form.type} onChange={e => f('type', e.target.value)} style={selectStyle}>
              {POLICY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {[
            { label: 'CARRIER / INSURER', key: 'carrier', placeholder: 'e.g. Northwestern Mutual' },
            { label: 'POLICY NUMBER', key: 'policyNum', placeholder: 'e.g. NM-4821-L' },
            { label: 'COVERAGE AMOUNT ($)', key: 'coverageAmount', placeholder: 'e.g. 2000000' },
            { label: 'ANNUAL PREMIUM ($)', key: 'annualPremium', placeholder: 'e.g. 4200' },
            { label: 'EXPIRY / TERM', key: 'expiry', placeholder: 'e.g. Term to 2038, To Age 65' },
            { label: 'COVERAGE SCORE (0–100)', key: 'score', placeholder: 'e.g. 80' },
          ].map(field => (
            <div key={field.key}>
              <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{field.label}</div>
              <input
                type="text"
                placeholder={field.placeholder}
                value={String((form as any)[field.key])}
                onChange={e => {
                  const isNum = ['coverageAmount', 'annualPremium', 'score'].includes(field.key)
                  f(field.key, isNum ? parseNum(e.target.value) : e.target.value)
                }}
                style={inputStyle}
                onFocus={e => (e.target as HTMLElement).style.borderColor = 'var(--orange)'}
                onBlur={e => (e.target as HTMLElement).style.borderColor = 'var(--border-bright)'}
              />
            </div>
          ))}

          <div>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>STATUS</div>
            <select value={form.status} onChange={e => f('status', e.target.value)} style={selectStyle}>
              {POLICY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
            {modal === 'edit' && (
              <button onClick={onDelete} style={{ padding: '10px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid rgba(255,34,68,0.4)', color: 'var(--red)', cursor: 'pointer', letterSpacing: '1px' }}>DELETE</button>
            )}
            <button onClick={onClose} style={{ flex: 1, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>CANCEL</button>
            <button onClick={onSave} style={{ flex: 2, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>
              {modal === 'add' ? '+ ADD POLICY' : '✓ SAVE CHANGES'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
