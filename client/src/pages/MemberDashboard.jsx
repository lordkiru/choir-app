import { useEffect, useState } from 'react'
import { getActiveSongs, getMySubmissions, submitRecording } from '../api'
import SongCard from '../components/SongCard'
import AudioRecorder from '../components/AudioRecorder'
import { Music2 } from 'lucide-react'
import { PageHeader, Alert, EmptyState, Loading } from '../components/ui'

export default function MemberDashboard() {
  const [songs, setSongs] = useState([])
  const [submissionMap, setSubmissionMap] = useState({}) // songId -> submission
  const [activeSong, setActiveSong] = useState(null) // song currently open in recorder
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    try {
      const [songsRes, subsRes] = await Promise.all([getActiveSongs(), getMySubmissions()])
      setSongs(songsRes.data.songs)
      const map = {}
      subsRes.data.submissions.forEach((s) => { map[String(s.song._id || s.song)] = s })
      setSubmissionMap(map)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load songs.')
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function handleSubmit(blob, songId) {
    const fd = new FormData()
    fd.append('audio', blob, 'recording.webm')
    fd.append('songId', songId)
    await submitRecording(fd)
    setActiveSong(null)
    await load() // refresh status
  }

  if (loading) return <Loading>Loading songs…</Loading>

  return (
    <div className="page">
      <PageHeader icon={Music2} eyebrow="Rehearsal" title="This Week's Songs" subtitle="Record your part for each song and submit it for review." />

      <Alert>{error}</Alert>

      {songs.length === 0 ? (
        <EmptyState icon={Music2} title="No songs this week yet">Check back soon or ask your director.</EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {songs.map((song) => (
            <SongCard
              key={song._id}
              song={song}
              submission={submissionMap[String(song._id)]}
              onRecord={() => setActiveSong(song)}
            />
          ))}
        </div>
      )}

      {activeSong && (
        <AudioRecorder
          song={activeSong}
          onSubmit={handleSubmit}
          onClose={() => setActiveSong(null)}
        />
      )}
    </div>
  )
}
