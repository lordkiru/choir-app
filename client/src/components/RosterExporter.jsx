import { useState } from 'react'
import { Copy, CheckCheck, Trophy, Music, Check } from 'lucide-react'

export default function RosterExporter({ weekLabel, bySong, qualifiedMembers, totalSongs }) {
  const [copied, setCopied] = useState(false)

  function buildWhatsAppText() {
    const lines = []
    lines.push('🎵 *CHOIR REHEARSAL APPROVALS*')
    lines.push('📅 ' + weekLabel)
    lines.push('')
    lines.push('🎼 *APPROVED SONGS LIST*')
    lines.push('')
    bySong.forEach((g) => {
      lines.push('🎼 *' + g.songTitle + '*')
      if (g.members.length === 0) { lines.push('  _No approvals yet_') }
      else { g.members.forEach((m) => lines.push('  ✅ ' + m.name + ' (' + m.voicePart + ')')) }
      lines.push('')
    })
    lines.push('🏆 *QUALIFIED MEMBERS THIS WEEK*')
    lines.push('_(All ' + totalSongs + ' song' + (totalSongs === 1 ? '' : 's') + ' passed)_')
    lines.push('')
    if (qualifiedMembers.length === 0) { lines.push('  _None yet — keep going!_') }
    else { qualifiedMembers.forEach((m, i) => lines.push('  ' + (i + 1) + '. ' + m.name + ' — ' + m.voicePart)) }
    return lines.join('\n')
  }

  async function handleCopy() {
    try { await navigator.clipboard.writeText(buildWhatsAppText()); setCopied(true); setTimeout(() => setCopied(false), 3000) }
    catch { alert('Could not copy. Please copy manually.') }
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="card p-6 flex flex-col gap-5">
        <h2 className="section-title"><Music size={18} /> Approved by song</h2>
        {bySong.length === 0 ? <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>No song approvals yet this week.</p> : (
          bySong.map((group) => (
            <div key={group.songTitle} className="flex flex-col gap-2">
              <p className="kicker">{group.songTitle}</p>
              {group.members.length === 0 ? <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>No approvals yet.</p> : (
                <ul className="flex flex-col gap-1.5">
                  {group.members.map((m, i) => (
                    <li key={i} className="list-row text-sm">
                      <span className="flex items-center gap-2 font-medium" style={{ color: 'var(--text-primary)' }}><Check size={14} style={{ color: 'var(--success)' }} />{m.name}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{m.voicePart}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))
        )}
      </section>

      <section className="card p-6" style={{ borderTop: '3px solid var(--gold)' }}>
        <h2 className="section-title"><Trophy size={18} /> Qualified members</h2>
        <p className="text-sm mt-1 mb-4" style={{ color: 'var(--text-muted)' }}>Submitted and approved in all {totalSongs} song{totalSongs === 1 ? '' : 's'}.</p>
        {qualifiedMembers.length === 0 ? <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>No one has fully qualified yet.</p> : (
          <ol className="flex flex-col gap-1.5">{qualifiedMembers.map((m, i) => (
            <li key={i} className="list-row">
              <span className="flex items-center gap-3">
                <span className="rank">{i + 1}</span>
                <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{m.name}</span>
              </span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{m.voicePart}</span>
            </li>
          ))}</ol>
        )}
      </section>

      <button onClick={handleCopy} className="btn-glass w-full py-3">
        {copied ? <><CheckCheck size={17} /> Copied to clipboard</> : <><Copy size={17} /> Copy for WhatsApp</>}
      </button>
    </div>
  )
}
