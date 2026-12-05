import { useEffect, useState } from 'react'
import { getFinalList } from '../api'
import RosterExporter from '../components/RosterExporter'
import { Users } from 'lucide-react'
import { PageHeader, Alert, EmptyState, Loading } from '../components/ui'

export default function FinalRoster() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getFinalList()
      .then(({ data }) => setData(data))
      .catch(() => setError('Failed to load approved songs list.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading>Loading approved songs list…</Loading>
  if (error) return <div className="page"><Alert>{error}</Alert></div>

  return (
    <div className="page">
      <PageHeader icon={Users} eyebrow={data.weekLabel || 'This week'} title="Approved Songs List" subtitle="Who has been approved for each song, and who qualified for every song this week." />

      {data.bySong.length === 0 && data.qualifiedMembers.length === 0 ? (
        <EmptyState icon={Users} title="No approvals yet">Approvals will appear here as part leaders review recordings.</EmptyState>
      ) : (
        <RosterExporter
          weekLabel={data.weekLabel}
          bySong={data.bySong}
          qualifiedMembers={data.qualifiedMembers}
          totalSongs={data.totalSongs}
        />
      )}
    </div>
  )
}
