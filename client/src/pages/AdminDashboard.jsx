import { useEffect, useRef, useState } from 'react'
import { getActiveSongs, createSong, deleteSong, resetWeek, getUsers, updateUserRole, deleteUser } from '../api'
import { Shield, Trash2, Upload, RefreshCw, Music, Paperclip, X, Users, ChevronDown, AlertTriangle } from 'lucide-react'
import { PageHeader, Alert } from '../components/ui'

const ROLES = ['member', 'part_leader', 'admin']
const ROLE_LABELS = { member: 'Member', part_leader: 'Part Leader', admin: 'Admin' }

export default function AdminDashboard() {
  const [songs, setSongs] = useState([])
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({ title: '', composer: '' })
  const [items, setItems] = useState([]) // one entry per chosen audio file → one song each
  const [progress, setProgress] = useState('')
  const [busy, setBusy] = useState(false)
  const [resetBusy, setResetBusy] = useState(false)
  const [roleBusy, setRoleBusy] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const fileInputRef = useRef(null)
  const MUTED = { color: 'var(--text-muted)' }
  const DARK = { color: 'var(--text-primary)' }
  async function load() {
    try { const [sR,uR]=await Promise.all([getActiveSongs(),getUsers()]); setSongs(sR.data.songs); setUsers(uR.data.users) }
    catch(err){setError(err.response?.data?.error||'Failed to load.')} }
  useEffect(()=>{load()},[]) // eslint-disable-line
  // "02_Ave-Maria_final.mp3" → "02 Ave Maria final"
  const titleFromFile = (name) => name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
  function handleFilesChosen(e) {
    const chosen = Array.from(e.target.files || [])
    e.target.value = '' // allow picking the same file again later
    if (!chosen.length) return
    setItems((prev) => [...prev, ...chosen.map((f, i) => ({
      key: `${Date.now()}-${i}-${f.name}`,
      file: f,
      title: titleFromFile(f.name),
      composer: form.composer,
      error: '',
    }))])
  }
  const updateItem = (key, patch) => setItems((prev) => prev.map((it) => it.key === key ? { ...it, ...patch } : it))
  const removeItem = (key) => setItems((prev) => prev.filter((it) => it.key !== key))
  async function handleCreate(e) {
    e.preventDefault(); setError(''); setSuccess('')
    // No files chosen: add a single song without reference audio (original behaviour)
    if (items.length === 0) {
      if (!form.title) return setError('Title required.')
      setBusy(true)
      try { const fd=new FormData(); fd.append('title',form.title); fd.append('composer',form.composer); await createSong(fd); setForm({title:'',composer:''}); setSuccess('Song added.'); await load() }
      catch(err){setError(err.response?.data?.error||'Failed.')} finally{setBusy(false)}
      return
    }
    if (items.some((it) => !it.title.trim())) return setError('Every song needs a title.')
    setBusy(true)
    // Upload one at a time so one bad file doesn't sink the rest and each request stays under the size limit
    const queue = [...items]
    let added = 0
    const failed = []
    for (let i = 0; i < queue.length; i++) {
      const it = queue[i]
      setProgress(`Uploading ${i + 1} of ${queue.length}…`)
      try {
        const fd = new FormData()
        fd.append('title', it.title.trim())
        fd.append('composer', it.composer.trim())
        fd.append('referenceAudio', it.file)
        await createSong(fd)
        added++
      } catch (err) {
        failed.push({ ...it, error: err.response?.data?.error || err.message || 'Upload failed.' })
      }
    }
    setItems(failed) // keep only the ones that failed so they can be retried
    setProgress('')
    if (added) { setSuccess(added === 1 ? '1 song added.' : `${added} songs added.`); setForm({ title: '', composer: '' }) }
    if (failed.length) setError(`${failed.length} file${failed.length > 1 ? 's' : ''} failed to upload. Fix or remove them below and try again.`)
    await load()
    setBusy(false)
  }
  async function handleDelete(id){if(!window.confirm('Delete this song?'))return; try{await deleteSong(id);await load()}catch(err){setError(err.response?.data?.error||'Failed.')}}
  async function handleRoleChange(uid,role){
    setRoleBusy(uid);setError('');setSuccess('')
    try{await updateUserRole(uid,role);setUsers((p)=>p.map((u)=>u._id===uid?{...u,role}:u));setSuccess('Role updated.')}
    catch(err){setError(err.response?.data?.error||'Failed.')}finally{setRoleBusy('')}}
  async function handleDeleteUser(uid,name){
    if(!window.confirm('Delete "'+name+'"?'))return
    try{await deleteUser(uid);setUsers((p)=>p.filter((u)=>u._id!==uid));setSuccess(name+' removed.')}
    catch(err){setError(err.response?.data?.error||'Failed.')}}
  async function handleReset(){
    if(!window.confirm('Reset the week? Cannot be undone.'))return
    setResetBusy(true);setError('');setSuccess('')
    try{const{data}=await resetWeek();setSuccess('Done. '+data.summary.unapprovedDeleted+' deleted, '+data.summary.songsArchived+' archived.');await load()}
    catch(err){setError(err.response?.data?.error||'Reset failed.')}finally{setResetBusy(false)}}
  return (
    <div className="page">
      <PageHeader icon={Shield} eyebrow="Administration" title="Admin Dashboard" subtitle="Manage this week's songs, choir members and the weekly reset." />

      <Alert>{error}</Alert>
      <Alert type="success">{success}</Alert>

      <section className="card p-6 flex flex-col gap-4">
        <h2 className="section-title"><Music size={18} /> Add songs for this week</h2>
        <form onSubmit={handleCreate} className="flex flex-col gap-3">
          {items.length === 0 ? (
            <>
              <div>
                <label className="label" htmlFor="song-title">Song title</label>
                <input id="song-title" type="text" placeholder="e.g. Ave Maria" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-glass" />
              </div>
              <div>
                <label className="label" htmlFor="song-composer">Composer <span style={{ color: 'var(--text-faint)', fontWeight: 400 }}>(optional)</span></label>
                <input id="song-composer" type="text" placeholder="e.g. Schubert" value={form.composer} onChange={(e) => setForm({ ...form, composer: e.target.value })} className="input-glass" />
              </div>
            </>
          ) : (
            <ul className="flex flex-col gap-2">
              {items.map((it) => (
                <li key={it.key} className="glass-light p-4 flex flex-col gap-2" style={it.error ? { borderColor: 'var(--danger-border)' } : undefined}>
                  <div className="flex items-center gap-2 text-xs min-w-0" style={MUTED}>
                    <Music size={12} className="shrink-0" style={{ color: 'var(--gold)' }} /><span className="truncate">{it.file.name}</span>
                    <button type="button" disabled={busy} onClick={() => removeItem(it.key)} className="icon-btn ml-auto" aria-label={`Remove ${it.file.name}`}><X size={13} /></button>
                  </div>
                  <input type="text" placeholder="Song title *" aria-label="Song title" value={it.title} disabled={busy} onChange={(e) => updateItem(it.key, { title: e.target.value })} className="input-glass" />
                  <input type="text" placeholder="Composer (optional)" aria-label="Composer" value={it.composer} disabled={busy} onChange={(e) => updateItem(it.key, { composer: e.target.value })} className="input-glass" />
                  {it.error && <p className="text-xs" style={{ color: 'var(--danger)' }}>{it.error}</p>}
                </li>
              ))}
            </ul>
          )}
          <input ref={fileInputRef} type="file" accept="audio/*" multiple className="hidden" onChange={handleFilesChosen} />
          <div>
            <span className="label">Reference audio <span style={{ color: 'var(--text-faint)', fontWeight: 400 }}>(optional, choose several files to add one song per file)</span></span>
            <div className="flex items-center gap-3 flex-wrap">
              <button type="button" disabled={busy} onClick={() => fileInputRef.current.click()} className="btn-glass-outline"><Paperclip size={14} />{items.length ? 'Add more files' : 'Choose audio files'}</button>
              {items.length > 0 && <button type="button" disabled={busy} onClick={() => setItems([])} className="btn-link text-xs">Clear all</button>}
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn-glass w-full mt-1"><Upload size={15} /> {busy ? (progress || 'Adding…') : items.length > 1 ? `Add ${items.length} songs` : 'Add song'}</button>
        </form>
      </section>

      <section className="card p-6 flex flex-col gap-3">
        <h2 className="section-title"><Music size={18} /> Active songs <span className="font-sans text-sm font-normal" style={MUTED}>({songs.length})</span></h2>
        {songs.length === 0 ? <p className="text-sm italic" style={MUTED}>No active songs yet.</p> : (
          <ul className="flex flex-col gap-1.5">
            {songs.map((s) => (
              <li key={s._id} className="list-row">
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate" style={DARK}>{s.title}</p>
                  {s.composer && <p className="text-xs italic" style={MUTED}>{s.composer}</p>}
                </div>
                <button onClick={() => handleDelete(s._id)} className="icon-btn" aria-label={`Delete ${s.title}`}><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-6 flex flex-col gap-3">
        <h2 className="section-title"><Users size={18} /> Members <span className="font-sans text-sm font-normal" style={MUTED}>({users.length})</span></h2>
        {users.length === 0 ? <p className="text-sm italic" style={MUTED}>No users yet.</p> : (
          <ul className="flex flex-col gap-1.5">
            {users.map((u) => (
              <li key={u._id} className="list-row flex-wrap">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm" style={DARK}>{u.name}</p>
                  <p className="text-xs truncate" style={MUTED}>{u.email} · {u.voicePart}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <select value={u.role} disabled={roleBusy === u._id} onChange={(e) => handleRoleChange(u._id, e.target.value)} aria-label={`Role for ${u.name}`}
                      className="input-glass appearance-none py-1.5 pl-3 pr-8 text-xs font-semibold cursor-pointer w-auto">
                      {ROLES.map((ro) => <option key={ro} value={ro}>{ROLE_LABELS[ro]}</option>)}
                    </select>
                    <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={MUTED} />
                  </div>
                  <button onClick={() => handleDeleteUser(u._id, u.name)} disabled={roleBusy === u._id} className="icon-btn" aria-label={`Delete ${u.name}`}><Trash2 size={14} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-6 flex flex-col gap-3" style={{ borderColor: 'var(--danger-border)' }}>
        <h2 className="section-title"><RefreshCw size={18} /> Weekly reset</h2>
        <p className="text-sm flex items-start gap-2" style={MUTED}>
          <AlertTriangle size={15} className="shrink-0 mt-0.5" style={{ color: 'var(--danger)' }} />
          Archives active songs and deletes unapproved recordings. Approval records are kept permanently.
        </p>
        <button onClick={handleReset} disabled={resetBusy} className="btn-glass-red"><RefreshCw size={15} /> {resetBusy ? 'Resetting…' : 'Reset this week'}</button>
      </section>
    </div>
  )
}
