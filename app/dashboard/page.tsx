import LeftPanel from '@/components/panels/LeftPanel'
import CenterPanel from '@/components/panels/CenterPanel'
import RightPanel from '@/components/panels/RightPanel'

export default function Home() {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '220px 1fr 280px',
      height: '100%',
      overflow: 'hidden'
    }}>
      <LeftPanel />
      <CenterPanel />
      <RightPanel />
    </div>
  )
}
