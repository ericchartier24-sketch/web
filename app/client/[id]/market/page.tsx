'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { useClients } from '@/lib/clientStore'

const indices = [
  { sym: 'S&P 500', val: '5,248.39', chg: '+21.44', pct: '+0.41%', ytd: '+8.2%', up: true },
  { sym: 'NASDAQ', val: '18,401.22', chg: '+113.26', pct: '+0.62%', ytd: '+11.4%', up: true },
  { sym: 'DOW', val: '39,118.86', chg: '-42.18', pct: '-0.11%', ytd: '+4.8%', up: false },
  { sym: 'RUSSELL 2K', val: '2,081.44', chg: '+8.92', pct: '+0.43%', ytd: '+3.1%', up: true },
  { sym: 'VIX', val: '14.82', chg: '-0.49', pct: '-3.20%', ytd: '-18.4%', up: false },
  { sym: '10-YR YIELD', val: '4.438%', chg: '-0.012', pct: '-0.27%', ytd: '+0.3%', up: false },
]

const sectors = [
  { name: 'Technology', chg: '+1.24%', weight: '29.3%', up: true },
  { name: 'Healthcare', chg: '+0.48%', weight: '12.8%', up: true },
  { name: 'Financials', chg: '+0.31%', weight: '13.1%', up: true },
  { name: 'Consumer Disc.', chg: '-0.22%', weight: '10.4%', up: false },
  { name: 'Industrials', chg: '+0.18%', weight: '8.9%', up: true },
  { name: 'Comm. Services', chg: '+0.84%', weight: '8.7%', up: true },
  { name: 'Energy', chg: '-0.91%', weight: '4.2%', up: false },
  { name: 'Utilities', chg: '+0.12%', weight: '2.4%', up: true },
  { name: 'Real Estate', chg: '-0.44%', weight: '2.3%', up: false },
  { name: 'Materials', chg: '+0.09%', weight: '2.6%', up: true },
  { name: 'Consumer Staples', chg: '-0.18%', weight: '5.3%', up: false },
]

const holdings = [
  { ticker: 'VTI', name: 'Vanguard Total Market', shares: 2840, price: 248.42, value: 705512, chg: '+0.44%', alloc: '24.0%', up: true },
  { ticker: 'VXUS', name: 'Vanguard Intl', shares: 3200, price: 61.18, value: 195776, chg: '-0.18%', alloc: '6.7%', up: false },
  { ticker: 'BND', name: 'Vanguard Bond', shares: 4100, price: 72.84, value: 298644, alloc: '10.2%', chg: '-0.08%', up: false },
  { ticker: 'QQQ', name: 'Invesco NASDAQ', shares: 820, price: 448.22, value: 367540, alloc: '12.5%', chg: '+0.68%', up: true },
  { ticker: 'VNQ', name: 'Vanguard REIT', shares: 1240, price: 88.14, value: 109294, alloc: '3.7%', chg: '-0.44%', up: false },
  { ticker: 'GLD', name: 'SPDR Gold Shares', shares: 480, price: 187.43, value: 89966, alloc: '3.1%', chg: '+0.23%', up: true },
  { ticker: 'AAPL', name: 'Apple Inc.', shares: 620, price: 224.18, value: 138992, alloc: '4.7%', chg: '+1.12%', up: true },
  { ticker: 'MSFT', name: 'Microsoft Corp.', shares: 380, price: 412.84, value: 156879, alloc: '5.3%', chg: '+0.88%', up: true },
]

const news = [
  { time: '2m ago', source: 'Reuters', tag: 'MACRO', headline: 'Fed signals patient approach to rate cuts amid cooling inflation data' },
  { time: '8m ago', source: 'Bloomberg', tag: 'EQUITY', headline: 'S&P 500 edges higher as tech shares extend weekly gains' },
  { time: '14m ago', source: 'WSJ', tag: 'BONDS', headline: 'Treasury yields slip after softer-than-expected jobs report' },
  { time: '22m ago', source: 'CNBC', tag: 'TECH', headline: 'Nvidia surges on AI chip demand, drags NASDAQ to session highs' },
  { time: '31m ago', source: 'FT', tag: 'GLOBAL', headline: 'European Central Bank holds rates steady, hints at June cut' },
  { time: '44m ago', source: 'Reuters', tag: 'ENERGY', headline: 'Oil dips below $78 as OPEC+ signals production flexibility' },
  { time: '58m ago', source: 'Bloomberg', tag: 'MACRO', headline: 'Consumer sentiment index beats estimates for third straight month' },
  { time: '1h ago', source: 'WSJ', tag: 'RATES', headline: 'Mortgage rates fall to lowest level since October 2024' },
]

function tagColor(tag) {
  const colors = { MACRO: '#00aacc', EQUITY: '#00cc44', BONDS: '#ffcc00', TECH: '#ff6600', GLOBAL: '#aa88ff', ENERGY: '#ff8800', RATES: '#ff2244' }
  return colors[tag] || '#888'
}

export default function ClientMarket() {
  const { id } = useParams()
  const { getClient } = useClients()
  const client = getClient(id as string)
  const chartRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => { loadChart() }, [activeIndex])

  async function loadChart() {
    if (typeof window !== 'undefined' && !window.Chart) {
      await new Promise((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js'
        script.onload = () => resolve(true)
        document.head.appendChild(script)
      })
    }
    const ctx = chartRef.current?.getContext('2d')
    if (!ctx) return
    const existing = window.Chart?.getChart(chartRef.current)
    if (existing) existing.destroy()
    const days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (29 - i))
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    })
    const base = [5100, 5120, 5090, 5140, 5180, 5160, 5200, 5240, 5220, 5260, 5290, 5270, 5310, 5280, 5320, 5300, 5340, 5360, 5320, 5380, 5400, 5370, 5410, 5390, 5430, 5420, 5460, 5480, 5440, 5248]
    const data = base.map(v => Math.round(v + (Math.random() - 0.5) * 30))
    new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [{
          data,
          borderColor: indices[activeIndex].up ? '#00cc44' : '#ff2244',
          backgroundColor: indices[activeIndex].up ? 'rgba(0,204,68,0.06)' : 'rgba(255,34,68,0.06)',
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#111', borderColor: '#ff6600', borderWidth: 1, titleColor: '#ff6600', bodyColor: '#e8e8e8', titleFont: { family: 'IBM Plex Mono', size: 10 }, bodyFont: { family: 'IBM Plex Mono', size: 10 } } },
        scales: {
          x: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 8 }, maxTicksLimit: 8 } },
          y: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } }
        }
      }
    })
  }

  if (!client) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)', fontSize: '11px', letterSpacing: '2px' }}>CLIENT NOT FOUND</div>
  )

  if (!client.hasData) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
      <div style={{ fontSize: '32px' }}>📈</div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>NO MARKET DATA YET</div>
      <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Complete account setup first to view market analysis for {client.name}</div>
    </div>
  )

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)', flexShrink: 0 }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans' }}>{client.name}</div>
        <div style={{ fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px', letterSpacing: '1px' }}>{client.id} · MARKET DATA · LIVE</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        {indices.map((idx, i) => (
          <div key={idx.sym} onClick={() => setActiveIndex(i)} style={{ padding: '10px 12px', borderRight: '1px solid var(--border)', cursor: 'pointer', background: i === activeIndex ? 'var(--orange-glow)' : 'transparent', borderBottom: i === activeIndex ? '2px solid var(--orange)' : 'none' }}>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', marginBottom: '3px' }}>{idx.sym}</div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>{idx.val}</div>
            <div style={{ fontSize: '9px', fontWeight: 700, color: idx.up ? 'var(--green)' : 'var(--red)', marginTop: '2px' }}>{idx.pct}</div>
            <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginTop: '1px' }}>YTD {idx.ytd}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', flex: 1, minHeight: 0 }}>

        <div style={{ overflowY: 'auto', borderRight: '1px solid var(--border)' }}>

          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>
              {indices[activeIndex].sym} · 30-DAY PERFORMANCE
            </div>
            <div style={{ height: '180px' }}><canvas ref={chartRef} /></div>
          </div>

          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>CLIENT HOLDINGS</div>
            <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 60px 70px 80px 60px 50px', padding: '4px 6px', borderBottom: '1px solid var(--border-bright)' }}>
              {['TICKER', 'NAME', 'SHARES', 'PRICE', 'VALUE', 'ALLOC', 'CHG'].map(h => (
                <span key={h} style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px' }}>{h}</span>
              ))}
            </div>
            {holdings.map(h => (
              <div key={h.ticker} style={{ display: 'grid', gridTemplateColumns: '60px 1fr 60px 70px 80px 60px 50px', padding: '7px 6px', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--cyan)' }}>{h.ticker}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{h.name}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-primary)' }}>{h.shares.toLocaleString()}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-primary)' }}>${h.price.toFixed(2)}</span>
                <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-primary)' }}>${(h.value/1000).toFixed(1)}K</span>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{h.alloc}</span>
                <span style={{ fontSize: '9px', fontWeight: 700, color: h.up ? 'var(--green)' : 'var(--red)' }}>{h.chg}</span>
              </div>
            ))}
          </div>

          <div style={{ padding: '12px 16px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '10px' }}>MARKET NEWS</div>
            {news.map((n, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', padding: '8px 0', borderBottom: '1px solid var(--border)', alignItems: 'flex-start' }}>
                <div style={{ flexShrink: 0, textAlign: 'right', width: '40px' }}>
                  <div style={{ fontSize: '8px', color: 'var(--text-dim)' }}>{n.time}</div>
                  <div style={{ fontSize: '7px', color: 'var(--text-dim)', marginTop: '2px' }}>{n.source}</div>
                </div>
                <span style={{ flexShrink: 0, padding: '1px 5px', fontSize: '7px', border: '1px solid ' + tagColor(n.tag), color: tagColor(n.tag), letterSpacing: '0.5px', height: 'fit-content', marginTop: '1px' }}>{n.tag}</span>
                <span style={{ fontSize: '10px', color: 'var(--text-primary)', lineHeight: 1.5 }}>{n.headline}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ overflowY: 'auto', background: 'var(--bg-panel)' }}>
          <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel2)' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px' }}>SECTOR PERFORMANCE</div>
          </div>
          {sectors.map(s => (
            <div key={s.name} style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{s.name}</span>
                <span style={{ fontSize: '9px', fontWeight: 700, color: s.up ? 'var(--green)' : 'var(--red)' }}>{s.chg}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ flex: 1, height: '4px', background: 'var(--border-bright)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: s.weight, height: '100%', background: s.up ? 'var(--green)' : 'var(--red)', borderRadius: '2px' }} />
                </div>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)', width: '32px', textAlign: 'right' }}>{s.weight}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
