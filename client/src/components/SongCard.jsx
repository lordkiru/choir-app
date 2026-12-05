import { CheckCircle, Clock, AlertCircle, Mic } from 'lucide-react'

const STATUS = {
  pending: { label: 'Pending review', chip: 'chip-pending', Icon: Clock },
  approved: { label: 'Approved', chip: 'chip-approved', Icon: CheckCircle },
  revision_requested: { label: 'Revision requested', chip: 'chip-revision', Icon: AlertCircle },
}

export default function SongCard({ song, submission, onRecord }) {
  const s = submission ? STATUS[submission.status] : null

  return (
    <article className="card p-6 flex flex-col gap-4" style={{ borderTop: '3px solid var(--gold)' }}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif-display text-2xl font-semibold leading-tight" style={{ color: 'var(--text-heading)' }}>{song.title}</h2>
          {song.composer && <p className="text-sm mt-1 italic" style={{ color: 'var(--text-muted)' }}>{song.composer}</p>}
        </div>
        {s && <span className={s.chip}><s.Icon size={11} />{s.label}</span>}
      </div>

      {song.weekLabel && <p className="kicker">{song.weekLabel}</p>}

      {submission?.status === 'revision_requested' && submission.leaderFeedback && (
        <div className="alert alert-error text-xs">
          <div><span className="font-semibold">Feedback: </span>{submission.leaderFeedback}</div>
        </div>
      )}

      <button onClick={() => onRecord(song)} className={(submission ? 'btn-glass-outline' : 'btn-glass') + ' mt-auto w-full'}>
        <Mic size={15} />
        {submission ? 'Re-record' : 'Record & submit'}
      </button>
    </article>
  )
}
