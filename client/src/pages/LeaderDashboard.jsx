import { useEffect, useState } from 'react'
import { getActiveSongs, getSubmissionsForReview, reviewSubmission } from '../api'
import ReviewCard from '../components/ReviewCard'
import { ClipboardList } from 'lucide-react'
import { PageHeader, Alert, EmptyState } from '../components/ui'

export default function LeaderDashboard() {
  const [songs, setSongs] = useState([])
  const [activeSongId, setActiveSongId] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getActiveSongs()
      .then(({ data }) => {
        setSongs(data.songs)
        if (data.songs.length > 0) setActiveSongId(data.songs[0]._id)
      })
      .catch(() => setError('Failed to load songs.'))
  }, [])

  useEffect(() => {
    if (!activeSongId) return
    setLoading(true)
    getSubmissionsForReview(activeSongId)
      .then(({ data }) => setSubmissions(data.submissions))
      .catch(() => setError('Failed to load submissions.'))
      .finally(() => setLoading(false))
  }, [activeSongId])

  async function handleReview(id, payload) {
    await reviewSubmission(id, payload)
    // Refresh list
    const { data } = await getSubmissionsForReview(activeSongId)
    setSubmissions(data.submissions)
  }

  return (
    <div className="page">
      <PageHeader icon={ClipboardList} eyebrow="Part leader" title="Review Submissions" subtitle="Listen to each recording from your voice part, then approve it or ask for a revision." />

      <Alert>{error}</Alert>

      {songs.length > 0 && (
        <div className="tabs" role="tablist">
          {songs.map((s) => (
            <button key={s._id} role="tab" aria-selected={activeSongId === s._id} onClick={() => setActiveSongId(s._id)}
              className={'tab' + (activeSongId === s._id ? ' tab-active' : '')}>
              {s.title}
            </button>
          ))}
        </div>
      )}

      {loading && <p className="text-sm animate-pulse" style={{ color: 'var(--text-muted)' }}>Loading submissions…</p>}

      {!loading && submissions.length === 0 && (
        <EmptyState icon={ClipboardList} title="All caught up">No pending submissions for your voice part on this song.</EmptyState>
      )}

      <div className="grid gap-5">
        {submissions.map((sub) => (
          <ReviewCard key={sub._id} submission={sub} onReview={handleReview} />
        ))}
      </div>
    </div>
  )
}
