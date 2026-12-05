import { useState } from 'react'
import { CheckCircle, MessageSquare, RotateCcw } from 'lucide-react'

export default function ReviewCard({ submission, onReview }) {
  const [feedback, setFeedback] = useState(submission.leaderFeedback || '')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(submission.status === 'approved')

  async function handle(status) {
    setBusy(true)
    try {
      await onReview(submission._id, { status, leaderFeedback: feedback })
      if (status === 'approved') setDone(true)
    } finally { setBusy(false) }
  }

  return (
    <article className="card p-6 flex flex-col gap-4" style={{ borderLeft: `3px solid ${done ? 'var(--success)' : 'var(--gold)'}` }}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-serif-display text-xl font-semibold leading-tight" style={{ color: 'var(--text-heading)' }}>{submission.member?.name}</p>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {submission.voicePartSnapshot}
            <span style={{ color: 'var(--text-faint)' }}> · {new Date(submission.submittedAt).toLocaleString()}</span>
          </p>
        </div>
        {done
          ? <span className="chip-approved"><CheckCircle size={11} /> Approved</span>
          : submission.status === 'revision_requested' && <span className="chip-revision">Revision requested</span>}
      </div>

      {submission.audioUrl ? (
        <audio controls src={submission.audioUrl} className="w-full h-10" />
      ) : (
        <p className="text-sm italic" style={{ color: 'var(--text-faint)' }}>No audio available.</p>
      )}

      {!done && (
        <>
          <div>
            <label className="label flex items-center gap-1.5" htmlFor={`fb-${submission._id}`}>
              <MessageSquare size={12} /> Feedback (optional)
            </label>
            <textarea id={`fb-${submission._id}`} rows={2} value={feedback} onChange={(e) => setFeedback(e.target.value)}
              className="input-glass resize-none" placeholder="Leave a note for the member…" />
          </div>
          <div className="flex gap-3">
            <button disabled={busy} onClick={() => handle('approved')} className="btn-glass-green flex-1">
              <CheckCircle size={15} /> {busy ? 'Saving…' : 'Approve'}
            </button>
            <button disabled={busy} onClick={() => handle('revision_requested')} className="btn-glass-outline flex-1">
              <RotateCcw size={15} /> {busy ? 'Saving…' : 'Request revision'}
            </button>
          </div>
        </>
      )}
    </article>
  )
}
