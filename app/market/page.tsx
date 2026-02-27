'use client'
import { useState, useEffect, useRef } from 'react'
import LeftPanel from '@/components/panels/LeftPanel'
import RightPanel from '@/components/panels/RightPanel'

const indices = [
  { sym: 'S&P 500', val: '5,248.39', chg: '+21.64', pct: '+0.41%', up: true, ytd: '+7.2%' },
  { sym: 'NASDAQ', val: '18,401.22', chg: '+113.42', pct: '+0.62%', up: true, ytd: '+6.8%' },
  { sym: 'DOW JONES', val: '39,131.53', chg: '-48.22', pct: '-0.12%', up: false, ytd: '+3.1%' },
  { sym: 'RUSSELL 2K', val: '2,061.32', chg: '+8.14', pct: '+0.40%', up: true, ytd: '+1.4%' },
  { sym: 'VIX', val: '14.82', chg: '-0.49', pct: '-3.20%', up: false, ytd: '-22.1%' },
  { sym: '10-YR YIELD', val: '4.438%', chg: '-0.012', pct: '-0.27%', up: false, ytd: '+0.3%' },
]

const sectors = [
  { name: 'Technology', pct: '+1.24%', up: true, weight: '29.2%' },
  { name: 'Healthcare', pct: '+0.38%', up: true, weight: '12.8%' },
  { name: 'Financials', pct: '+0.52%', up: true, weight: '13.1%' },
  { name: 'Consumer Disc', pct: '-0.21%', up: false, weight: '10.4%' },
  { name: 'Industrials', pct: '+0.14%', up: true, weight: '8.9%' },
  { name: 'Energy', pct: '-0.88%', up: false, weight: '4.2%' },
  { name: 'Real Estate', pct: '-0.44%', up: false, weight: '2.4%' },
  { name: 'Utilities', pct: '+0.62%', up: true, weight: '2.6%' },
  { name: 'Materials', pct: '+0.09%', up: true, weight: '2.5%' },
  { name: 'Comm Services', pct: '+0.91%', up: true, weight: '8.7%' },
  { name: 'Cons Staples', pct: '-0.11%', up: false, weight: '5.2%' },
]

const holdings = [
  { sym: 'VTI', name: 'Vanguard Total Market', shares: '2,840', price: '$248.12', value: '$704,661', chg: '+0.44%', up: true, alloc: '24.0%' },
  { sym: 'VXUS', name: 'Vanguard Intl', shares: '4,120', price: '$62.84', value: '$258,901', chg: '+0.31%', up: true, alloc: '8.8%' },
  { sym: 'BND', name: 'Vanguard Bond', shares: '6,200', price: '$72.14', value: '$447,268', chg: '-0.08%', up: false, alloc: '15.2%' },
  { sym: 'QQQ', name: 'Invesco NASDAQ', shares: '820', price: '$448.22', value: '$367,540', chg: '+0.71%', up: true, alloc: '12.5%' },
  { sym: 'VNQ', name: 'Vanguard Real Estate', shares: '1,840', price: '$84.32', value: '$155,149', chg: '-0.44%', up: false, alloc: '5.3%' },
  { sym: 'GLD', name: 'SPDR Gold Shares', shares: '620', price: '$187.43', value: '$116,207', chg: '+0.23%', up: true, alloc: '4.0%' },
  { sym: 'AAPL', name: 'Apple Inc', shares: '480', price: '$182.41', value: '$87,557', chg: '+0.92%', up: true, alloc: '3.0%' },
  { sym: 'MSFT', name: 'Microsoft Corp', shares: '180', price: '$414.28', value: '$74,570', chg: '+0.54%', up: true, alloc: '2.5%' },
]

const news = [
  { time: '09:42', source: 'REUTERS', headline: 'Fed signals patience on rate cuts as inflation remains sticky above 2% target', tag: 'MACRO', tagColor: 'var(--orange)' },
  { time: '09:38', source: 'BLOOMBERG', headline: 'S&P 500 edges higher as tech earnings beat expectations for third straight quarter', tag: 'EQUITY', tagColor: 'var(--green)' },
  { time: '09:31', source: 'WSJ', headline: 'Treasury yields dip after softer-than-expected jobs data released this morning', tag: 'BONDS', tagColor: 'var(--cyan)' },
  { time: '09:18', source: 'CNBC', headline: 'Apple hits new 52-week high driven by AI integration announcements at developer conf', tag: 'TECH', tagColor: 'var(--green)' },
  { time: '09:02', source: 'FT', headline: 'Global markets mixed as European inflation data surprises to the upside', tag: 'GLOBAL', tagColor: 'var(--yellow)' },
  { time: '08:44', source: 'REUTERS', headline: 'Oil prices slip on demand concerns despite OPEC+ production cut extension', tag: 'COMMODITY', tagColor: 'var(--red)' },
  { time: '08:31', source: 'BLOOMBERG', headline: 'Dollar weakens as traders price in two Fed rate cuts before year end 2026', tag: 'FX', tagColor: 'var(--cyan)' },
  { time: '08:12', source: 'WSJ', headline: 'Hedge funds increase equity exposure to highest level since pre-pandemic era', tag: 'FLOWS', tagColor: 'var(--orange)' },
]

export default function Market() {
  const chartRef = useRef<HTMLCanvasElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    loadChart()
  }, [activeIndex])

  async function loadChart() {
    // @ts-ignore
    if (typeof window !== 'undefined' && !window.Chart) {
      await new Promise<void>((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js'
        script.onload = () => resolve()
        document.head.appendChild(script)
      })
    }
    drawChart()
  }

  function drawChart() {
    const ctx = chartRef.current?.getContext('2d')
    if (!ctx) return
    // @ts-ignore
    const existing = window.Chart.getChart(chartRef.current)
    if (existing) existing.destroy()

    const labels = Array.from({ length: 30 }, (_, i) => `Feb ${i + 1}`)
    const base = 5100
    const data = labels.map((_, i) => Math.round(base + (Math.random() - 0.45) * 80 * i * 0.3 + i * 4.8))

    // @ts-ignore
    new window.Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          data,
          borderColor: '#ff6600',
          backgroundColor: 'rgba(255,102,0,0.06)',
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#111',
            borderColor: '#ff6600',
            borderWidth: 1,
            titleColor: '#ff6600',
            bodyColor: '#e8e8e8',
            titleFont: { family: 'IBM Plex Mono', size: 10 },
            bodyFont: { family: 'IBM Plex Mono', size: 10 },
          }
        },
        scales: {
          x: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 8 }, maxTicksLimit: 8 } },
          y: { grid: { color: '#1a1a1a' }, ticks: { color: '#555', font: { family: 'IBM Plex Mono', size: 9 } } }
        }
      }
    })
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', height: '100%', overflow: 'hidden' }}>
      <LeftPanel />

      <div style={{ borderRight: '1px solid var(--border)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

        {/* MARKET INDICES */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', borderBottom: '1px solid var(--border)' }}>
          {indices.map((idx, i) => (
            <div
              key={idx.sym}
              onClick={() => setActiveIndex(i)}
              style={{
                padding: '10px',
                borderRight: '1px solid var(--border)',
                borderBottom: '1px solid var(--border)',
                cursor: 'pointer',
                background: activeIndex === i ? 'var(--orange-glow)' : 'transparent',
                borderLeft: activeIndex === i ? '2px solid var(--orange)' : '2px solid transparent'
              }}
            >
              <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1.5px', marginBottom: '4px' }}>{idx.sym}</div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>{idx.val}</div>
              <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
                <span style={{ fontSize: '10px', color: idx.up ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>{idx.chg}</span>
                <span style={{ fontSize: '10px', color: idx.up ? 'var(--green)' : 'var(--red)' }}>{idx.pct}</span>
              </div>
              <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginTop: '2px' }}>YTD {idx.ytd}</div>
            </div>
          ))}
        </div>

        {/* CHART */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            {indices[activeIndex].sym} · 30-DAY PERFORMANCE
          </div>
          <div style={{ height: '160px', position: 'relative' }}>
            <canvas ref={chartRef} />
          </div>
        </div>

        {/* SECTOR PERFORMANCE */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            SECTOR PERFORMANCE · TODAY
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            {sectors.map(s => (
              <div key={s.name} style={{
                display: 'grid',
                gridTemplateColumns: '100px 1fr 50px 40px',
                gap: '6px',
                alignItems: 'center',
                padding: '4px 6px',
                borderBottom: '1px solid var(--border)',
                borderRight: '1px solid var(--border)'
              }}>
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{s.name}</span>
                <div style={{ height: '3px', background: 'var(--border-bright)', borderRadius: '1px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${Math.abs(parseFloat(s.pct)) * 40}%`,
                    height: '100%',
                    background: s.up ? 'var(--green)' : 'var(--red)',
                    borderRadius: '1px'
                  }} />
                </div>
                <span style={{ fontSize: '9px', fontWeight: 600, color: s.up ? 'var(--green)' : 'var(--red)', textAlign: 'right' }}>{s.pct}</span>
                <span style={{ fontSize: '8px', color: 'var(--text-dim)', textAlign: 'right' }}>{s.weight}</span>
              </div>
            ))}
          </div>
        </div>

        {/* HOLDINGS TABLE */}
        <div style={{ padding: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            PORTFOLIO HOLDINGS · LIVE PRICES
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '50px 1fr 60px 70px 80px 50px 40px',
            padding: '4px 6px',
            borderBottom: '1px solid var(--border-bright)'
          }}>
            {['SYM', 'NAME', 'SHARES', 'PRICE', 'VALUE', 'CHG', 'ALLOC'].map(h => (
              <span key={h} style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '1px' }}>{h}</span>
            ))}
          </div>
          {holdings.map(h => (
            <div key={h.sym} style={{
              display: 'grid',
              gridTemplateColumns: '50px 1fr 60px 70px 80px 50px 40px',
              padding: '5px 6px',
              borderBottom: '1px solid var(--border)',
              cursor: 'pointer'
            }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,102,0,0.04)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
            >
              <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--cyan)' }}>{h.sym}</span>
              <span style={{ fontSize: '9px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.name}</span>
              <span style={{ fontSize: '9px', color: 'var(--text-primary)' }}>{h.shares}</span>
              <span style={{ fontSize: '9px', color: 'var(--text-primary)' }}>{h.price}</span>
              <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-primary)' }}>{h.value}</span>
              <span style={{ fontSize: '9px', fontWeight: 600, color: h.up ? 'var(--green)' : 'var(--red)' }}>{h.chg}</span>
              <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>{h.alloc}</span>
            </div>
          ))}
        </div>

        {/* NEWS FEED */}
        <div style={{ padding: '10px' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--orange)', letterSpacing: '2px', marginBottom: '8px' }}>
            MARKET NEWS · LIVE FEED
          </div>
          {news.map((n, i) => (
            <div key={i} style={{
              display: 'flex',
              gap: '10px',
              padding: '8px 0',
              borderBottom: '1px solid var(--border)',
              cursor: 'pointer'
            }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,102,0,0.03)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
            >
              <div style={{ flexShrink: 0, textAlign: 'right', width: '36px' }}>
                <div style={{ fontSize: '8px', color: 'var(--orange)', fontWeight: 700 }}>{n.time}</div>
                <div style={{ fontSize: '7px', color: 'var(--text-dim)', marginTop: '2px' }}>{n.source}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '10px', color: 'var(--text-primary)', fontFamily: 'IBM Plex Sans, sans-serif', lineHeight: 1.4 }}>
                  {n.headline}
                </div>
              </div>
              <div style={{ flexShrink: 0 }}>
                <span style={{
                  padding: '2px 6px',
                  fontSize: '7px',
                  fontFamily: 'IBM Plex Mono',
                  border: `1px solid ${n.tagColor}`,
                  color: n.tagColor,
                  letterSpacing: '1px'
                }}>{n.tag}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
      <RightPanel />
    </div>
  )
}
