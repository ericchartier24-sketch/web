'use client'
import { useState } from 'react'

const initialMessages = [
  {
    type: 'ai',
    text: "Welcome back. I've analyzed your current portfolio and goals. Your retirement projection shows an 87% success probability — strong, but your estate transfer goal at 42% needs attention. Want me to run scenarios?",
    time: '09:41:02'
  },
  {
    type: 'user',
    text: "What's pulling down the estate goal?",
    time: '09:41:18'
  },
  {
    type: 'ai',
    text: "Three primary factors: (1) Current life insurance coverage gap of ~$800K vs estate tax exposure. (2) No trust structure for the taxable account ($1.32M). (3) RMDs from Robert's 401k will erode the estate by ~$340K over 10 years in the base case.",
    time: '09:41:21'
  }
]

const quickChips = [
  'Retirement %',
  'Tax Strategy',
  'Allocation',
  'Risk Analysis',
  'Stress Test',
  'Monte Carlo',
]

export default function RightPanel() {
  const [messages, setMessages] = useState(initialMessages)
  const [input, setInput] = useState('')

  function getTime() {
    const now = new Date()
    return `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`
  }

  function sendMessage(text?: string) {
    const msg = text || input.trim()
    if (!msg) return

    setMessages(prev => [...prev, { type: 'user', text: msg, time: getTime() }])
    setInput('')

    setTimeout(() => {
      setMessages(prev => [...prev, {
        type: 'ai',
        text: 'AI Advisor coming soon. Connect your Anthropic API key to enable live insights for this portfolio.',
        time: getTime()
      }])
    }, 800)
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div style={{
      background: 'var(--bg-panel)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      height: '100%'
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
        <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>AI ADVISOR</span>
        <span style={{ fontSize: '8px', color: 'var(--text-dim)' }}>CLAUDE · WEALTH</span>
      </div>

      {/* MESSAGES */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '8px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{
              fontSize: '8px',
              color: msg.type === 'ai' ? 'var(--orange)' : 'var(--cyan)',
              letterSpacing: '1px',
              textAlign: msg.type === 'user' ? 'right' : 'left'
            }}>
              {msg.type === 'ai' ? `▶ AI ADVISOR · ${msg.time}` : `CLIENT · ${msg.time} ◀`}
            </div>
            <div style={{
              padding: '8px 10px',
              fontSize: '10px',
              lineHeight: 1.5,
              fontFamily: 'IBM Plex Sans, sans-serif',
              background: msg.type === 'ai' ? 'var(--orange-glow)' : 'rgba(0,170,204,0.08)',
              border: `1px solid ${msg.type === 'ai' ? 'rgba(255,102,0,0.2)' : 'rgba(0,170,204,0.15)'}`,
              borderLeft: msg.type === 'ai' ? '2px solid var(--orange)' : '1px solid rgba(0,170,204,0.15)',
              borderRight: msg.type === 'user' ? '2px solid var(--cyan)' : '1px solid rgba(255,102,0,0.2)',
              color: 'var(--text-primary)',
              textAlign: msg.type === 'user' ? 'right' : 'left'
            }}>
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* QUICK CHIPS */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '4px',
        padding: '8px',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)'
      }}>
        {quickChips.map(chip => (
          <div
            key={chip}
            onClick={() => sendMessage(chip)}
            style={{
              padding: '3px 7px',
              fontSize: '8px',
              fontFamily: 'IBM Plex Mono',
              background: 'var(--bg-panel2)',
              border: '1px solid var(--border-bright)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              letterSpacing: '0.5px',
              transition: 'all 0.15s'
            }}
            onMouseEnter={e => {
              (e.target as HTMLElement).style.borderColor = 'var(--orange)'
              ;(e.target as HTMLElement).style.color = 'var(--orange)'
            }}
            onMouseLeave={e => {
              (e.target as HTMLElement).style.borderColor = 'var(--border-bright)'
              ;(e.target as HTMLElement).style.color = 'var(--text-secondary)'
            }}
          >
            {chip}
          </div>
        ))}
      </div>

      {/* INPUT */}
      <div style={{
        padding: '8px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        gap: '6px',
        alignItems: 'flex-end',
        background: 'var(--bg-panel2)',
        flexShrink: 0
      }}>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask about your portfolio, goals, projections..."
          rows={1}
          style={{
            flex: 1,
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-bright)',
            color: 'var(--text-primary)',
            fontFamily: 'IBM Plex Mono',
            fontSize: '10px',
            padding: '6px 8px',
            resize: 'none',
            outline: 'none',
            minHeight: '32px',
            maxHeight: '80px'
          }}
        />
        <button
          onClick={() => sendMessage()}
          style={{
            background: 'var(--orange)',
            border: 'none',
            color: '#000',
            fontFamily: 'IBM Plex Mono',
            fontSize: '9px',
            fontWeight: 700,
            padding: '6px 10px',
            cursor: 'pointer',
            letterSpacing: '1px',
            alignSelf: 'stretch'
          }}
        >
          SEND
        </button>
      </div>

    </div>
  )
}
