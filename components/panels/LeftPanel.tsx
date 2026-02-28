'use client'
import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useClients, Account } from '@/lib/clientStore'

function fmtVal(v: number): string {
  return v >= 1000000 ? `$${(v / 1000000).toFixed(2)}M` : `$${Math.round(v / 1000)}K`
}

function probColor(p: number): string {
  return p >= 75 ? 'var(--green)' : p >= 50 ? 'var(--yellow)' : 'var(--red)'
}

function riskColor(risk: number): string {
  return risk >= 66 ? 'var(--red)' : risk >= 41 ? 'var(--yellow)' : 'var(--green)'
}

const ACCOUNT_TYPES = ['Brokerage', '401k', 'Roth 401k', 'IRA', 'Roth IRA', 'SEP IRA', 'Savings', 'HYSA', '529', 'Real Estate', 'Business', 'Trust', 'Pension', 'Other']

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border-bright)',
  color: 'var(--text-primary)', fontFamily: 'IBM Plex Mono', fontSize: '11px',
  padding: '8px 10px', outline: 'none', boxSizing: 'border-box'
}
const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer' }

const blankForm = { type: 'Brokerage', institution: '', accountName: '', accountNumber: '', value: '', owner: '', notes: '' }

export default function LeftPanel() {
  const { id } = useParams()
  const { getClient, updateClient } = useClients()
  const client = getClient(id as string)
  const [activeGoal, setActiveGoal] = useState(0)
  const [modal, setModal] = useState<null | 'add' | 'edit'>(null)
  const [editAccountId, setEditAccountId] = useState<number | null>(null)
  const [form, setForm] = useState(blankForm)

  const gs = client?.goalScore ?? 87
  const risk = client?.risk ?? 65

  const goals = [
    { name: 'Retirement', prob: gs },
    { name: 'College Fund', prob: Math.round(gs * 0.84) },
    { name: 'Vacation Home', prob: Math.round(gs * 0.67) },
    { name: 'Estate Transfer', prob: Math.round(gs * 0.48) },
  ].map(g => ({ ...g, color: probColor(g.prob) }))

  const metrics = [
    { label: 'Net Worth', value: client?.netWorth ?? '$0', color: 'var(--green)' },
    { label: 'Portfolio', value: client?.portfolio ?? '$0', color: 'var(--text-primary)' },
    { label: 'YTD Return', value: client?.ytd ?? '+0.0%', color: client?.ytdUp ? 'var(--green)' : 'var(--red)' },
    { label: 'Benchmark', value: '+9.8%', color: 'var(--orange)' },
    { label: 'Alpha', value: '+1.6%', color: 'var(--green)' },
    { label: 'Sharpe', value: '1.42', color: 'var(--text-primary)' },
    { label: 'Volatility', value: '12.3%', color: 'var(--yellow)' },
    { label: 'Max DD', value: '-18.2%', color: 'var(--text-primary)' },
  ]

  const advisorDisplay = client?.advisor ? client.advisor.trim().toUpperCase().replace(/\s+/g, '.') : 'ADVISOR'

  function openAdd() {
    setForm(blankForm)
    setModal('add')
  }

  function openEdit(account: Account) {
    setEditAccountId(account.id)
    setForm({
      type: account.type, institution: account.institution,
      accountName: account.accountName, accountNumber: account.accountNumber,
      value: String(account.value), owner: account.owner, notes: account.notes
    })
    setModal('edit')
  }

  function saveAccount() {
    const value = parseInt(form.value.replace(/[^0-9]/g, '')) || 0
    const currentAccounts = client?.accounts ?? []
    let updated: Account[]
    if (modal === 'add') {
      updated = [...currentAccounts, {
        id: Date.now(), type: form.type, institution: form.institution,
        accountName: form.accountName || form.type, accountNumber: form.accountNumber,
        value, owner: form.owner, notes: form.notes
      }]
    } else {
      updated = currentAccounts.map(a => a.id === editAccountId
        ? { ...a, type: form.type, institution: form.institution, accountName: form.accountName || form.type, accountNumber: form.accountNumber, value, owner: form.owner, notes: form.notes }
        : a
      )
    }
    recalcAndSave(updated)
    setModal(null)
  }

  function deleteAccount(accountId: number) {
    const updated = (client?.accounts ?? []).filter(a => a.id !== accountId)
    recalcAndSave(updated)
    setModal(null)
  }

  function recalcAndSave(accounts: Account[]) {
    const total = accounts.reduce((s, a) => s + a.value, 0)
    const valStr = total >= 1000000 ? '$' + (total / 1000000).toFixed(2) + 'M' : '$' + Math.round(total / 1000) + 'K'
    updateClient(id as string, { accounts, portfolio: valStr, netWorth: valStr })
  }

  return (
    <div style={{
      background: 'var(--bg-panel)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* HEADER */}
      <div style={{
        background: 'var(--bg-panel2)',
        borderBottom: '1px solid var(--border)',
        padding: '6px 10px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0
      }}>
        <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>CLIENT PROFILE</span>
        <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{client?.id ?? '—'}</span>
      </div>

      <div style={{ overflowY: 'auto', flex: 1 }}>

        {/* CLIENT CARD */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'IBM Plex Sans', color: 'var(--text-primary)' }}>
            {client?.name ?? 'Client'}
          </div>
          <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px' }}>
            {client?.id ?? '—'} · ADVISOR: {advisorDisplay}
          </div>
          <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>RISK</span>
            <div style={{ flex: 1, height: '4px', background: 'var(--border-bright)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${risk}%`, background: 'linear-gradient(90deg, var(--green), var(--yellow), var(--red))', borderRadius: '2px' }} />
            </div>
            <span style={{ fontSize: '9px', color: riskColor(risk), fontWeight: 700 }}>{risk}/100</span>
          </div>
        </div>

        {/* METRICS */}
        {metrics.map(m => (
          <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '5px 10px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{m.label}</span>
            <span style={{ fontSize: '11px', fontWeight: 600, color: m.color }}>{m.value}</span>
          </div>
        ))}

        {/* GOALS */}
        <div style={{ padding: '6px 10px 4px', fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', textTransform: 'uppercase', background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)' }}>
          Goals · Success Probability
        </div>

        {goals.map((g, i) => (
          <div key={g.name} onClick={() => setActiveGoal(i)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', borderBottom: '1px solid var(--border)', borderLeft: activeGoal === i ? '2px solid var(--orange)' : '2px solid transparent', background: activeGoal === i ? 'var(--orange-glow)' : 'transparent', cursor: 'pointer' }}>
            <div>
              <div style={{ fontSize: '10px', color: 'var(--text-primary)' }}>{g.name}</div>
              <div style={{ width: '32px', height: '3px', background: 'var(--border-bright)', borderRadius: '2px', marginTop: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${g.prob}%`, height: '100%', background: g.color, borderRadius: '2px' }} />
              </div>
            </div>
            <span style={{ fontSize: '10px', fontWeight: 700, color: g.color }}>{g.prob}%</span>
          </div>
        ))}

        {/* ACCOUNTS */}
        <div style={{ padding: '6px 10px 4px', fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', textTransform: 'uppercase', background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)' }}>
          Accounts
        </div>

        {(client?.accounts ?? []).length === 0 ? (
          <div style={{ padding: '8px 10px', fontSize: '9px', color: 'var(--text-dim)' }}>No accounts on file</div>
        ) : (client?.accounts ?? []).map(a => (
          <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 10px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '4px' }}>{a.accountName}</span>
            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-primary)', flexShrink: 0, marginRight: '4px' }}>{fmtVal(a.value)}</span>
            <button onClick={() => openEdit(a)} style={{ flexShrink: 0, padding: '1px 5px', fontSize: '8px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-dim)', cursor: 'pointer' }}>✎</button>
          </div>
        ))}

        {/* ADD ACCOUNT BUTTON */}
        <div style={{ padding: '8px 10px' }}>
          <button onClick={openAdd} style={{ width: '100%', padding: '6px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px dashed var(--border-bright)', color: 'var(--text-dim)', cursor: 'pointer', letterSpacing: '1px', textAlign: 'center' }}>
            + ADD ACCOUNT
          </button>
        </div>
      </div>

      {/* ACCOUNT MODAL */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--orange)', width: '460px', maxHeight: '88vh', overflowY: 'auto' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-panel2)' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>{modal === 'add' ? '+ ADD ACCOUNT' : '✎ EDIT ACCOUNT'}</span>
              <span onClick={() => setModal(null)} style={{ fontSize: '14px', color: 'var(--text-dim)', cursor: 'pointer' }}>✕</span>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>

              <div>
                <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>ACCOUNT TYPE</div>
                <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} style={selectStyle}>
                  {ACCOUNT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {[
                { label: 'INSTITUTION', key: 'institution', placeholder: 'e.g. Fidelity, Vanguard' },
                { label: 'ACCOUNT NAME', key: 'accountName', placeholder: 'e.g. Joint Brokerage, Robert 401k' },
                { label: 'ACCOUNT NUMBER (LAST 4)', key: 'accountNumber', placeholder: 'e.g. 4821' },
                { label: 'CURRENT VALUE ($)', key: 'value', placeholder: 'e.g. 250000' },
                { label: 'OWNER', key: 'owner', placeholder: 'e.g. Joint, Robert, Sarah' },
                { label: 'NOTES', key: 'notes', placeholder: 'Optional notes' },
              ].map(field => (
                <div key={field.key}>
                  <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{field.label}</div>
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={(form as any)[field.key]}
                    onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
                    style={inputStyle}
                    onFocus={e => (e.target as HTMLElement).style.borderColor = 'var(--orange)'}
                    onBlur={e => (e.target as HTMLElement).style.borderColor = 'var(--border-bright)'}
                  />
                </div>
              ))}

              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                {modal === 'edit' && editAccountId !== null && (
                  <button onClick={() => deleteAccount(editAccountId)} style={{ padding: '10px', fontSize: '9px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid rgba(255,34,68,0.4)', color: 'var(--red)', cursor: 'pointer', letterSpacing: '1px' }}>DELETE</button>
                )}
                <button onClick={() => setModal(null)} style={{ flex: 1, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'transparent', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)', cursor: 'pointer', letterSpacing: '1px' }}>CANCEL</button>
                <button onClick={saveAccount} style={{ flex: 2, padding: '10px', fontSize: '10px', fontFamily: 'IBM Plex Mono', background: 'var(--orange)', border: 'none', color: '#000', cursor: 'pointer', fontWeight: 700, letterSpacing: '2px' }}>
                  {modal === 'add' ? '+ ADD ACCOUNT' : '✓ SAVE CHANGES'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
