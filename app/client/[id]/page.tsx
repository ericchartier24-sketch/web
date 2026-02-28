'use client'
import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useClients } from '@/lib/clientStore'
import LeftPanel from '@/components/panels/LeftPanel'
import CenterPanel from '@/components/panels/CenterPanel'
import RightPanel from '@/components/panels/RightPanel'

const setupCards = [
  { icon: '🏦', title: 'Add Accounts', desc: 'Add brokerage, retirement, and bank accounts', tab: 'accounts', color: 'var(--orange)' },
  { icon: '🎯', title: 'Set Goals', desc: 'Define retirement, education and other financial goals', tab: 'goals', color: 'var(--cyan)' },
  { icon: '📈', title: 'Run Projections', desc: 'Generate wealth projections and scenario analysis', tab: 'projections', color: 'var(--green)' },
  { icon: '🛡', title: 'Insurance Review', desc: 'Document and review all insurance policies', tab: 'insurance', color: 'var(--yellow)' },
  { icon: '📋', title: 'Tax Planning', desc: 'Set up income sources and tax strategies', tab: 'tax', color: 'var(--yellow)' },
  { icon: '🏛', title: 'Estate Planning', desc: 'Document estate assets, trusts and beneficiaries', tab: 'estate', color: 'var(--cyan)' },
]

const accountTypes = [
  { type: 'Brokerage', icon: '📈', desc: 'Taxable investment account', color: 'var(--orange)' },
  { type: '401k', icon: '🏢', desc: 'Employer retirement plan', color: 'var(--green)' },
  { type: 'IRA', icon: '🏦', desc: 'Individual retirement account', color: 'var(--cyan)' },
  { type: 'Roth IRA', icon: '⭐', desc: 'Tax-free growth retirement account', color: 'var(--green)' },
  { type: 'Savings', icon: '💰', desc: 'High-yield savings account', color: 'var(--yellow)' },
  { type: 'Checking', icon: '🏧', desc: 'Primary checking account', color: 'var(--text-secondary)' },
  { type: '529 Plan', icon: '🎓', desc: 'Education savings account', color: 'var(--cyan)' },
  { type: 'Trust', icon: '⚖️', desc: 'Trust or estate account', color: 'var(--yellow)' },
  { type: 'Real Estate', icon: '🏠', desc: 'Property or real estate asset', color: 'var(--orange)' },
  { type: 'Business', icon: '💼', desc: 'Business interest or equity', color: 'var(--red)' },
  { type: 'Pension', icon: '🎖', desc: 'Defined benefit pension plan', color: 'var(--text-secondary)' },
  { type: 'Other', icon: '📦', desc: 'Other asset or account', color: 'var(--text-dim)' },
]

const emptyAccountForm = {
  institution: '',
  accountName: '',
  accountNumber: '',
  value: '',
  owner: '',
  notes: '',
}

export default function ClientDashboard() {
  const { id } = useParams()
  const router = useRouter()
  const { getClient, updateClient } = useClients()
  const client = getClient(id as string)

  const [showAccounts, setShowAccounts] = useState(false)
  const [showAddAccount, setShowAddAccount] = useState(false)
  const [selectedType, setSelectedType] = useState('')
  const [form, setForm] = useState(emptyAccountForm)
  const [step, setStep] = useState(1)

  function handleAddAccount() {
    if (!form.institution || !form.value) return
    const newAccount = {
      id: Date.now(),
      type: selectedType,
      institution: form.institution,
      accountName: form.accountName || selectedType + ' Account',
      accountNumber: form.accountNumber || '',
      value: parseFloat(form.value.replace(/[^0-9.]/g, '')),
      owner: form.owner || client?.name || '',
      notes: form.notes,
    }
    const updatedAccounts = [...(client?.accounts || []), newAccount]
    const totalValue = updatedAccounts.reduce((s, a) => s + a.value, 0)
    const valStr = '$' + (totalValue >= 1000000 ? (totalValue/1000000).toFixed(2) + 'M' : (totalValue/1000).toFixed(0) + 'K')
    updateClient(id as string, {
      accounts: updatedAccounts,
      portfolio: valStr,
      netWorth: valStr,
      hasData: true,
      goalScore: client?.goalScore || 25,
    })
    setForm(emptyAccountForm)
    setSelectedType('')
    setStep(1)
    setShowAddAccount(false)
  }

  function removeAccount(accountId: number) {
    const updatedAccounts = (client?.accounts || []).filter(a => a.id !== accountId)
    const totalValue = updatedAccounts.reduce((s, a) => s + a.value, 0)
    updateClient(id as string, {
      accounts: updatedAccounts,
      portfolio: updatedAccounts.length > 0 ? '$' + (totalValue >= 1000000 ? (totalValue/1000000).toFixed(2) + 'M' : (totalValue/1000).toFixed(0) + 'K') : '$0',
    })
  }

  function handleFinishSetup() {
    const totalValue = (client?.accounts || []).reduce((s, a) => s + a.value, 0)
    updateClient(id as string, {
      hasData: true,
      portfolio: '$' + (totalValue >= 1000000 ? (totalValue/1000000).toFixed(2) + 'M' : (totalValue/1000).toFixed(0) + 'K'),
      netWorth: '$' + (totalValue >= 1000000 ? (totalValue/1000000).toFixed(2) + 'M' : (totalValue/1000).toFixed(0) + 'K'),
      goalScore: 25,
    })
  }

  if (!client) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>CLIENT NOT FOUND</div>
  )

  if (client.hasData) return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', height: '100%', overflow: 'hidden' }}>
      <LeftPanel />
      <CenterPanel />
      <RightPanel />
    </div>
  )

  const accounts = client.accounts || []
  const totalValue = accounts.reduce((s, a) => s + a.value, 0)

  if (showAccounts) return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
          <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · ACCOUNT SETUP · {accounts.length} ACCOUNTS ADDED</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setShowAccounts(false)} style={{ padding: '6px 14px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>← BACK</button>
          <button onClick={() => setShowAddAccount(true)} style={{ padding: '6px 14px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--orange)', color: 'var(--orange)', cursor: 'pointer', letterSpacing: '1px' }}>+ ADD ACCOUNT</button>
          {accounts.length > 0 && (
            <button onClick={handleFinishSetup} style={{ padding: '6px 16px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '1px' }}>FINISH SETUP →</button>
          )}
        </div>
      </div>

      {accounts.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '16px' }}>
          <div style={{ fontSize: '48px' }}>🏦</div>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>NO ACCOUNTS YET</div>
          <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '320px', lineHeight: 1.8 }}>
            Add accounts to build {client.name}'s financial profile.
          </div>
          <button onClick={() => setShowAddAccount(true)} style={{ padding: '10px 24px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>
            + ADD FIRST ACCOUNT
          </button>
        </div>
      ) : (
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '16px' }}>
            {[
              { label: 'Total Accounts', value: accounts.length.toString(), color: 'var(--text-primary)' },
              { label: 'Total Value', value: '$' + (totalValue >= 1000000 ? (totalValue/1000000).toFixed(2) + 'M' : (totalValue/1000).toFixed(0) + 'K'), color: 'var(--green)' },
              { label: 'Account Types', value: [...new Set(accounts.map(a => a.type))].length.toString(), color: 'var(--cyan)' },
            ].map(m => (
              <div key={m.label} style={{ padding: '12px', background: 'var(--bg-panel2)', border: '1px solid var(--border)', borderLeft: '2px solid var(--orange)' }}>
                <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{m.label}</div>
                <div style={{ fontSize: '22px', fontWeight: 700, color: m.color }}>{m.value}</div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>ADDED ACCOUNTS</div>
          <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 120px 120px 120px 80px 50px', padding: '4px 8px', borderBottom: '1px solid var(--border-bright)' }}>
            {['', 'ACCOUNT', 'TYPE', 'INSTITUTION', 'VALUE', 'OWNER', ''].map((h, i) => (
              <span key={i} style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px' }}>{h}</span>
            ))}
          </div>
          {accounts.map(acc => {
            const acctType = accountTypes.find(a => a.type === acc.type)
            return (
              <div key={acc.id} style={{ display: 'grid', gridTemplateColumns: '40px 1fr 120px 120px 120px 80px 50px', padding: '10px 8px', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <span style={{ fontSize: '18px' }}>{acctType?.icon || '📦'}</span>
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-primary)' }}>{acc.accountName}</div>
                  {acc.accountNumber && <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginTop: '1px' }}>····{acc.accountNumber.slice(-4)}</div>}
                </div>
                <span style={{ fontSize: '9px', color: acctType?.color || 'var(--text-secondary)', fontWeight: 600 }}>{acc.type}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{acc.institution}</span>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--green)' }}>
                  ${acc.value >= 1000000 ? (acc.value/1000000).toFixed(2) + 'M' : acc.value >= 1000 ? (acc.value/1000).toFixed(0) + 'K' : acc.value}
                </span>
                <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>{acc.owner.split(' ')[0]}</span>
                <button onClick={() => removeAccount(acc.id)} style={{ padding: '3px 6px', fontSize: '9px', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-dim)', cursor: 'pointer' }}>✕</button>
              </div>
            )
          })}

          <button onClick={() => setShowAddAccount(true)} style={{ marginTop: '12px', width: '100%', padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px dashed var(--orange)', color: 'var(--orange)', cursor: 'pointer', letterSpacing: '2px' }}>
            + ADD ANOTHER ACCOUNT
          </button>
        </div>
      )}

      {showAddAccount && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--orange)', width: '560px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-panel2)', position: 'sticky', top: 0, zIndex: 1 }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>+ ADD ACCOUNT</span>
                <span style={{ fontSize: '9px', color: 'var(--text-dim)', marginLeft: '10px' }}>Step {step} of 2</span>
              </div>
              <span onClick={() => { setShowAddAccount(false); setStep(1); setSelectedType(''); setForm(emptyAccountForm) }} style={{ fontSize: '14px', color: 'var(--text-dim)', cursor: 'pointer' }}>✕</span>
            </div>

            {step === 1 && (
              <div style={{ padding: '16px' }}>
                <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '12px' }}>SELECT ACCOUNT TYPE</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {accountTypes.map(at => (
                    <div key={at.type} onClick={() => { setSelectedType(at.type); setStep(2) }}
                      style={{ padding: '12px', border: '1px solid var(--border-bright)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = at.color; (e.currentTarget as HTMLElement).style.background = at.color + '10' }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-bright)'; (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                    >
                      <span style={{ fontSize: '20px' }}>{at.icon}</span>
                      <div>
                        <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-primary)' }}>{at.type}</div>
                        <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginTop: '2px' }}>{at.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', padding: '10px 12px', background: 'var(--orange-glow)', border: '1px solid rgba(255,102,0,0.2)' }}>
                  <span style={{ fontSize: '20px' }}>{accountTypes.find(a => a.type === selectedType)?.icon}</span>
                  <div>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--orange)' }}>{selectedType}</div>
                    <div style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{accountTypes.find(a => a.type === selectedType)?.desc}</div>
                  </div>
                  <button onClick={() => setStep(1)} style={{ marginLeft: 'auto', fontSize: '8px', color: 'var(--text-dim)', background: 'transparent', border: '1px solid var(--border-bright)', padding: '3px 8px', cursor: 'pointer', fontFamily: 'IBM Plex Mono', letterSpacing: '1px' }}>CHANGE</button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { label: 'INSTITUTION *', key: 'institution', placeholder: 'e.g. Fidelity, Vanguard, Chase' },
                    { label: 'ACCOUNT NAME', key: 'accountName', placeholder: 'e.g. Joint Brokerage, Roberts 401k' },
                    { label: 'ACCOUNT NUMBER (last 4)', key: 'accountNumber', placeholder: 'e.g. 4821' },
                    { label: 'CURRENT VALUE *', key: 'value', placeholder: 'e.g. 250000' },
                    { label: 'PRIMARY OWNER', key: 'owner', placeholder: 'e.g. Robert Chen, Joint' },
                    { label: 'NOTES', key: 'notes', placeholder: 'e.g. Rollover IRA from previous employer' },
                  ].map(field => (
                    <div key={field.key}>
                      <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{field.label}</div>
                      <input
                        type="text"
                        placeholder={field.placeholder}
                        value={(form as any)[field.key]}
                        onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                        style={{ width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border-bright)', color: 'var(--text-primary)', fontFamily: 'IBM Plex Mono', fontSize: '11px', padding: '8px 10px', outline: 'none', boxSizing: 'border-box' }}
                        onFocus={e => (e.target as HTMLElement).style.borderColor = 'var(--orange)'}
                        onBlur={e => (e.target as HTMLElement).style.borderColor = 'var(--border-bright)'}
                      />
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                  <button onClick={() => { setStep(1); setSelectedType('') }} style={{ flex: 1, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>← BACK</button>
                  <button onClick={handleAddAccount} style={{ flex: 2, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>+ ADD ACCOUNT</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', flexShrink: 0 }}>
        <div style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '6px' }}>{client.id} · {client.riskLabel} · RISK {client.risk}/100</div>
        <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
        <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '4px' }}>Advisor: {client.advisor} · Added: {client.lastReview}</div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 20px 20px', gap: '8px' }}>
        <div style={{ fontSize: '36px' }}>📁</div>
        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '3px' }}>NO DATA ON FILE</div>
        <div style={{ fontSize: '10px', color: 'var(--text-secondary)', letterSpacing: '1px' }}>Begin setup to build this client's financial profile</div>
        {accounts.length > 0 && (
          <button onClick={handleFinishSetup} style={{ marginTop: '8px', padding: '8px 20px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>
            ACTIVATE CLIENT ({accounts.length} ACCOUNT{accounts.length !== 1 ? 'S' : ''} ON FILE) →
          </button>
        )}
      </div>

      <div style={{ padding: '0 20px 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          {setupCards.map(card => (
            <div
              key={card.tab}
              onClick={() => card.tab === 'accounts' ? setShowAccounts(true) : router.push(`/client/${id}/${card.tab}`)}
              style={{ padding: '16px', border: '1px solid var(--border)', borderTop: '2px solid ' + card.color, background: 'var(--bg-panel)', cursor: 'pointer' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg-panel2)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg-panel)' }}
            >
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{card.icon}</div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>{card.title}</div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{card.desc}</div>
              <div style={{ marginTop: '10px', fontSize: '9px', color: card.color, fontWeight: 700, letterSpacing: '1px' }}>BEGIN →</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
