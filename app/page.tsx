'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useClients, Client } from '@/lib/clientStore'

const emptyForm = {
  name: '',
  advisor: '',
  risk: 50,
  riskLabel: 'Moderate',
  netWorth: '',
  portfolio: '',
  tags: '',
}

function goalColor(score: number) {
  if (score >= 75) return 'var(--green)'
  if (score >= 55) return 'var(--yellow)'
  return 'var(--red)'
}

function statusColor(status: string) {
  if (status === 'Active') return 'var(--green)'
  if (status === 'Review') return 'var(--yellow)'
  return 'var(--red)'
}

export default function ClientManager() {
  const router = useRouter()
  const { clients, addClient } = useClients()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [sortBy, setSortBy] = useState('name')

  const filters = ['All', 'Active', 'Review', 'Inactive']

  const filtered = clients
    .filter(c => {
      const matchSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.id.toLowerCase().includes(search.toLowerCase()) ||
        c.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
      const matchFilter = filter === 'All' || c.status === filter
      return matchSearch && matchFilter
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      if (sortBy === 'goalScore') return b.goalScore - a.goalScore
      if (sortBy === 'netWorth') return b.netWorth.localeCompare(a.netWorth)
      return 0
    })

  function handleAddClient() {
    if (!form.name) return
    const newClient: Client = {
      id: 'CLT-' + Math.floor(1000 + Math.random() * 9000),
      name: form.name,
      advisor: form.advisor || 'Unassigned',
      status: 'Active',
      risk: form.risk,
      riskLabel: form.riskLabel,
      netWorth: form.netWorth || '$0',
      portfolio: form.portfolio || '$0',
      ytd: '0.0%',
      ytdUp: true,
      goalScore: 0,
      lastReview: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      tags: form.tags ? form.tags.split(',').map((t: string) => t.trim()) : [],
      hasData: false,
    }
    addClient(newClient)
    setForm(emptyForm)
    setShowAdd(false)
  }

  const totalAUM = '$28.4M'
  const activeCount = clients.filter(c => c.status === 'Active').length
  const reviewCount = clients.filter(c => c.status === 'Review').length
  const avgGoalScore = clients.length > 0
    ? Math.round(clients.reduce((s, c) => s + c.goalScore, 0) / clients.length)
    : 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-primary)' }}>

      {/* FIRM METRICS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {[
          { label: 'Total AUM', value: totalAUM, color: 'var(--green)' },
          { label: 'Total Clients', value: clients.length.toString(), color: 'var(--text-primary)' },
          { label: 'Active', value: activeCount.toString(), color: 'var(--green)' },
          { label: 'Needs Review', value: reviewCount.toString(), color: 'var(--yellow)' },
          { label: 'Avg Goal Score', value: avgGoalScore + '%', color: goalColor(avgGoalScore) },
        ].map(m => (
          <div key={m.label} style={{ padding: '12px 16px', borderRight: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '4px' }}>{m.label}</div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* SEARCH & CONTROLS */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '8px 12px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-panel)',
        flexShrink: 0
      }}>
        {/* SEARCH */}
        <div style={{ position: 'relative', flex: 1, maxWidth: '380px' }}>
          <span style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)', fontSize: '11px' }}>⌕</span>
          <input
            type="text"
            placeholder="Search clients, IDs, tags..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-bright)',
              color: 'var(--text-primary)',
              fontFamily: 'IBM Plex Mono',
              fontSize: '10px',
              padding: '6px 8px 6px 24px',
              outline: 'none',
            }}
          />
        </div>

        {/* FILTERS */}
        <div style={{ display: 'flex', gap: '4px' }}>
          {filters.map(f => (
            <div
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '4px 10px',
                fontSize: '9px',
                fontFamily: 'IBM Plex Mono',
                border: `1px solid ${filter === f ? 'var(--orange)' : 'var(--border-bright)'}`,
                color: filter === f ? 'var(--orange)' : 'var(--text-secondary)',
                background: filter === f ? 'var(--orange-glow)' : 'transparent',
                cursor: 'pointer',
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}
            >
              {f}
            </div>
          ))}
        </div>

        {/* SORT */}
        <div style={{ display: 'flex', gap: '4px', marginLeft: '8px' }}>
          <span style={{ fontSize: '9px', color: 'var(--text-dim)', alignSelf: 'center', letterSpacing: '1px' }}>SORT</span>
          {[
            { key: 'name', label: 'Name' },
            { key: 'goalScore', label: 'Goal %' },
            { key: 'netWorth', label: 'AUM' }
          ].map(s => (
            <div
              key={s.key}
              onClick={() => setSortBy(s.key)}
              style={{
                padding: '4px 10px',
                fontSize: '9px',
                fontFamily: 'IBM Plex Mono',
                border: `1px solid ${sortBy === s.key ? 'var(--cyan)' : 'var(--border-bright)'}`,
                color: sortBy === s.key ? 'var(--cyan)' : 'var(--text-secondary)',
                background: sortBy === s.key ? 'rgba(0,170,204,0.08)' : 'transparent',
                cursor: 'pointer',
                letterSpacing: '1px'
              }}
            >
              {s.label}
            </div>
          ))}
        </div>

        {/* ADD CLIENT */}
        <button
          onClick={() => setShowAdd(true)}
          style={{
            marginLeft: 'auto',
            padding: '6px 16px',
            fontSize: '10px',
            fontFamily: 'IBM Plex Mono',
            background: 'var(--orange)',
            border: 'none',
            color: '#000',
            cursor: 'pointer',
            fontWeight: 700,
            letterSpacing: '2px',
            textTransform: 'uppercase'
          }}
        >
          + ADD CLIENT
        </button>
      </div>

      {/* TABLE HEADER */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '90px 1fr 100px 80px 100px 100px 80px 100px 120px 80px',
        padding: '6px 12px',
        borderBottom: '1px solid var(--border-bright)',
        background: 'var(--bg-panel2)',
        flexShrink: 0
      }}>
        {['ID', 'CLIENT NAME', 'STATUS', 'RISK', 'NET WORTH', 'PORTFOLIO', 'YTD', 'GOAL SCORE', 'LAST REVIEW', 'ACTION'].map(h => (
          <span key={h} style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', fontWeight: 700 }}>{h}</span>
        ))}
      </div>

      {/* CLIENT ROWS */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {filtered.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>
            NO CLIENTS FOUND
          </div>
        )}
        {filtered.map((client, i) => (
          <div
            key={client.id}
            onClick={() => router.push(`/client/${client.id}`)}
            style={{
              display: 'grid',
              gridTemplateColumns: '90px 1fr 100px 80px 100px 100px 80px 100px 120px 80px',
              padding: '10px 12px',
              borderBottom: '1px solid var(--border)',
              alignItems: 'center',
              background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
              transition: 'background 0.1s',
              cursor: 'pointer'
            }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--orange-glow)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}
          >
            <span style={{ fontSize: '9px', color: 'var(--cyan)', fontWeight: 700 }}>{client.id}</span>

            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
              <div style={{ display: 'flex', gap: '4px', marginTop: '3px', flexWrap: 'wrap' }}>
                {client.tags.map(tag => (
                  <span key={tag} style={{
                    padding: '1px 5px',
                    fontSize: '7px',
                    border: '1px solid var(--border-bright)',
                    color: 'var(--text-dim)',
                    letterSpacing: '0.5px'
                  }}>{tag}</span>
                ))}
                {!client.hasData && (
                  <span style={{
                    padding: '1px 5px',
                    fontSize: '7px',
                    border: '1px solid var(--orange)',
                    color: 'var(--orange)',
                    letterSpacing: '0.5px'
                  }}>NEW</span>
                )}
              </div>
            </div>

            <span style={{
              fontSize: '8px',
              fontWeight: 700,
              color: statusColor(client.status),
              letterSpacing: '1px',
              border: `1px solid ${statusColor(client.status)}`,
              padding: '2px 6px',
              width: 'fit-content'
            }}>{client.status}</span>

            <div>
              <div style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{client.riskLabel}</div>
              <div style={{ height: '3px', background: 'var(--border-bright)', borderRadius: '1px', marginTop: '3px', overflow: 'hidden', width: '50px' }}>
                <div style={{
                  width: client.risk + '%',
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--green), var(--yellow), var(--red))',
                  borderRadius: '1px'
                }} />
              </div>
            </div>

            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>{client.netWorth}</span>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{client.portfolio}</span>
            <span style={{ fontSize: '11px', fontWeight: 700, color: client.ytdUp ? 'var(--green)' : 'var(--red)' }}>{client.ytd}</span>

            <div>
              {client.hasData ? (
                <>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: goalColor(client.goalScore) }}>{client.goalScore}%</span>
                  <div style={{ height: '3px', background: 'var(--border-bright)', borderRadius: '1px', marginTop: '3px', overflow: 'hidden', width: '60px' }}>
                    <div style={{
                      width: client.goalScore + '%',
                      height: '100%',
                      background: goalColor(client.goalScore),
                      borderRadius: '1px'
                    }} />
                  </div>
                </>
              ) : (
                <span style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '1px' }}>NO DATA</span>
              )}
            </div>

            <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>{client.lastReview}</span>

            <button
              onClick={e => {
                e.stopPropagation()
                router.push(`/client/${client.id}`)
              }}
              style={{
                padding: '4px 10px',
                fontSize: '8px',
                fontFamily: 'IBM Plex Mono',
                background: 'var(--orange)',
                border: 'none',
                color: '#000',
                cursor: 'pointer',
                fontWeight: 700,
                letterSpacing: '1px'
              }}
            >
              OPEN →
            </button>
          </div>
        ))}
      </div>

      {/* ADD CLIENT MODAL */}
      {showAdd && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'var(--bg-panel)',
            border: '1px solid var(--orange)',
            width: '480px',
          }}>
            <div style={{
              padding: '12px 16px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--bg-panel2)'
            }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>+ NEW CLIENT</span>
              <span onClick={() => setShowAdd(false)} style={{ fontSize: '14px', color: 'var(--text-dim)', cursor: 'pointer' }}>✕</span>
            </div>

            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'CLIENT NAME *', key: 'name', placeholder: 'e.g. John & Jane Smith' },
                { label: 'ADVISOR', key: 'advisor', placeholder: 'e.g. T. Morgan' },
                { label: 'NET WORTH', key: 'netWorth', placeholder: 'e.g. $1.2M' },
                { label: 'PORTFOLIO VALUE', key: 'portfolio', placeholder: 'e.g. $800K' },
                { label: 'TAGS (comma separated)', key: 'tags', placeholder: 'e.g. Retirement, Estate, Tax' },
              ].map(field => (
                <div key={field.key}>
                  <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px', marginBottom: '4px' }}>{field.label}</div>
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={(form as any)[field.key]}
                    onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                    style={{
                      width: '100%',
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-bright)',
                      color: 'var(--text-primary)',
                      fontFamily: 'IBM Plex Mono',
                      fontSize: '11px',
                      padding: '8px 10px',
                      outline: 'none'
                    }}
                    onFocus={e => (e.target as HTMLElement).style.borderColor = 'var(--orange)'}
                    onBlur={e => (e.target as HTMLElement).style.borderColor = 'var(--border-bright)'}
                  />
                </div>
              ))}

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '2px' }}>RISK TOLERANCE</span>
                  <span style={{ fontSize: '9px', color: 'var(--orange)', fontWeight: 700 }}>{form.risk}/100 · {form.riskLabel}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={form.risk}
                  onChange={e => {
                    const v = parseInt(e.target.value)
                    const label = v < 30 ? 'Conservative' : v < 50 ? 'Mod-Conservative' : v < 70 ? 'Moderate' : v < 85 ? 'Mod-Aggressive' : 'Aggressive'
                    setForm(prev => ({ ...prev, risk: v, riskLabel: label }))
                  }}
                  style={{ width: '100%', accentColor: '#ff6600' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                  <span style={{ fontSize: '8px', color: 'var(--green)' }}>Conservative</span>
                  <span style={{ fontSize: '8px', color: 'var(--red)' }}>Aggressive</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button
                  onClick={() => setShowAdd(false)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    fontSize: '10px',
                    fontFamily: 'IBM Plex Mono',
                    background: 'transparent',
                    border: '1px solid var(--border-bright)',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    letterSpacing: '1px'
                  }}
                >
                  CANCEL
                </button>
                <button
                  onClick={handleAddClient}
                  style={{
                    flex: 2,
                    padding: '10px',
                    fontSize: '10px',
                    fontFamily: 'IBM Plex Mono',
                    background: 'var(--orange)',
                    border: 'none',
                    color: '#000',
                    cursor: 'pointer',
                    fontWeight: 700,
                    letterSpacing: '2px'
                  }}
                >
                  + CREATE CLIENT
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}