import { useState } from 'react'
import { getHistory } from '../api'
import { Search, Music, Trophy, ChevronDown, ChevronUp, History, XCircle, CalendarDays } from 'lucide-react'
import { PageHeader, Alert, EmptyState } from '../components/ui'

export default function HistoryPage() {
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [weeks, setWeeks] = useState([])
  const [total, setTotal] = useState(null)
  const [periodQualified, setPeriodQualified] = useState([])
  const [neverQualified, setNeverQualified] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState({})
  const [searched, setSearched] = useState(false)
  const [view, setView] = useState('weeks')

  async function handleSearch(e) {
    e.preventDefault()
    setLoading(true); setError(''); setSearched(true)
    try {
      const params = {}
      if (search.trim()) params.search = search.trim()
      if (from) params.from = from
      if (to) params.to = to
      const { data } = await getHistory(params)
      setWeeks(data.weeks); setTotal(data.total)
      setPeriodQualified(data.periodQualified || [])
      setNeverQualified(data.neverQualified || [])
      if (data.weeks.length > 0) setExpanded({ [data.weeks[0].weekLabel]: true })
      setView('weeks')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load history.')
    } finally { setLoading(false) }
  }

  function toggleExpand(label) { setExpanded((prev) => ({ ...prev, [label]: !prev[label] })) }
  function handleClear() { setSearch(''); setFrom(''); setTo(''); setWeeks([]); setTotal(null); setPeriodQualified([]); setNeverQualified([]); setSearched(false); setError(''); setView('weeks') }
  const tabClass = (t) => 'tab' + (view === t ? ' tab-active' : '')

  const muted = { color: 'var(--text-muted)' }
  const faint = { color: 'var(--text-faint)' }
  const strong = { color: 'var(--text-primary)' }
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's')

  return (
    <div className="page">
      <PageHeader icon={History} eyebrow="Archive" title="Song History" subtitle="Search past weeks, qualified members and those who missed out." />

      <form onSubmit={handleSearch} className="card p-6 flex flex-col gap-4">
        <div>
          <label className="label" htmlFor="h-search">Search</label>
          <input id="h-search" type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Song title, member name or week label…" className="input-glass" />
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="flex-1 min-w-[140px]">
            <label className="label" htmlFor="h-from">From</label>
            <input id="h-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input-glass" />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="label" htmlFor="h-to">To</label>
            <input id="h-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input-glass" />
          </div>
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-glass flex-1">
            <Search size={15} /> {loading ? 'Searching…' : 'Search'}
          </button>
          {searched && <button type="button" onClick={handleClear} className="btn-glass-outline">Clear</button>}
        </div>
      </form>

      <Alert>{error}</Alert>

      {searched && !loading && total !== null && (
        <div className="flex flex-col gap-4">
          <p className="kicker">{total === 0 ? 'No results found' : plural(total, 'week') + ' found'}</p>
          {total > 0 && (
            <div className="tabs" role="tablist">
              <button type="button" role="tab" aria-selected={view === 'weeks'} className={tabClass('weeks')} onClick={() => setView('weeks')}>
                <CalendarDays size={14} /> By week
              </button>
              <button type="button" role="tab" aria-selected={view === 'qualified'} className={tabClass('qualified')} onClick={() => setView('qualified')}>
                <Trophy size={14} /> Qualified ({periodQualified.length})
              </button>
              <button type="button" role="tab" aria-selected={view === 'never'} className={tabClass('never')} onClick={() => setView('never')}>
                <XCircle size={14} /> Did not qualify ({neverQualified.length})
              </button>
            </div>
          )}

          {view === 'weeks' && (
            <div className="flex flex-col gap-3">
              {weeks.map((w) => (
                <div key={w.weekLabel} className="card overflow-hidden">
                  <button type="button" onClick={() => toggleExpand(w.weekLabel)} aria-expanded={!!expanded[w.weekLabel]}
                    className="w-full flex items-center justify-between gap-3 px-6 py-5 text-left transition hover:bg-[var(--bg-soft)]">
                    <div className="flex flex-col gap-1">
                      <span className="font-serif-display text-xl font-semibold" style={{ color: 'var(--text-heading)' }}>{w.weekLabel}</span>
                      <div className="flex gap-4 text-xs" style={muted}>
                        <span className="flex items-center gap-1"><Music size={12} />{plural(w.totalSongs, 'song')}</span>
                        <span className="flex items-center gap-1"><Trophy size={12} />{w.qualifiedCount} qualified</span>
                      </div>
                    </div>
                    {expanded[w.weekLabel] ? <ChevronUp size={18} style={faint} /> : <ChevronDown size={18} style={faint} />}
                  </button>
                  {expanded[w.weekLabel] && (
                    <div className="px-6 pb-6 pt-5 flex flex-col gap-5" style={{ borderTop: '1px solid var(--border-soft)' }}>
                      <div>
                        <p className="kicker mb-2">Songs</p>
                        <ul className="flex flex-col gap-1.5">
                          {w.songs.map((s) => (
                            <li key={s.title} className="list-row text-sm">
                              <span className="flex items-center gap-2" style={strong}><Music size={13} style={{ color: 'var(--gold)' }} />{s.title}</span>
                              <span className="chip-neutral">{s.approvedCount} approved</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="kicker mb-2">Qualified ({w.qualifiedCount})</p>
                        {w.qualifiedMembers.length === 0 ? <p className="text-sm italic" style={faint}>No one qualified.</p> : (
                          <ol className="flex flex-col gap-1.5">
                            {w.qualifiedMembers.map((m, i) => (
                              <li key={i} className="list-row text-sm">
                                <span className="flex items-center gap-3"><span className="rank">{i + 1}</span><span className="font-medium" style={strong}>{m.name}</span></span>
                                <span className="text-xs" style={muted}>{m.voicePart}</span>
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {view === 'qualified' && (
            <section className="card p-6">
              <h2 className="section-title"><Trophy size={18} /> Qualified members ({periodQualified.length})</h2>
              <p className="text-sm mt-1 mb-4" style={muted}>Members who qualified in at least one week, sorted by most weeks qualified.</p>
              {periodQualified.length === 0 ? <p className="text-sm italic" style={faint}>No qualified members in this period.</p> : (
                <ol className="flex flex-col gap-1.5">
                  {periodQualified.map((m, i) => (
                    <li key={i} className="list-row">
                      <span className="flex items-center gap-3"><span className="rank">{i + 1}</span>
                        <span><span className="block font-semibold text-sm" style={strong}>{m.name}</span><span className="block text-xs" style={muted}>{m.voicePart}</span></span>
                      </span>
                      <span className="chip-approved">{plural(m.weeksQualified, 'week')}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}

          {view === 'never' && (
            <section className="card p-6">
              <h2 className="section-title"><XCircle size={18} /> Did not qualify ({neverQualified.length})</h2>
              <p className="text-sm mt-1 mb-4" style={muted}>Members who took part but never made the qualified list during this period.</p>
              {neverQualified.length === 0 ? <p className="text-sm italic" style={faint}>Everyone who took part qualified at least once.</p> : (
                <ul className="flex flex-col gap-1.5">
                  {neverQualified.map((m, i) => (
                    <li key={i} className="list-row">
                      <span><span className="block font-semibold text-sm" style={strong}>{m.name}</span><span className="block text-xs" style={muted}>{m.voicePart}</span></span>
                      <span className="text-xs" style={muted}>{plural(m.weeksParticipated, 'week')} participated</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      )}

      {!searched && (
        <EmptyState icon={History} title="Search to view past weeks">Leave every field empty and choose Search to see all history.</EmptyState>
      )}
    </div>
  )
}
