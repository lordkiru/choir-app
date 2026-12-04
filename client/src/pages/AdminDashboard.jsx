import { useEffect, useRef, useState } from 'react'
import { getActiveSongs, createSong, deleteSong, resetWeek, getUsers, updateUserRole, deleteUser } from '../api'
import { Shield, Trash2, Upload, RefreshCw, Music, Paperclip, X, Users, ChevronDown } from 'lucide-react'

const ROLES = ['member', 'part_leader', 'admin']
const ROLE_LABELS = { member: '🎵 Member', part_leader: '🎤 Part Leader', admin: '🛡 Admin' }
const ROLE_COLORS = { member: 'bg-rose-50 text-rose-700', part_leader: 'bg-red-100 text-red-800', admin: 'bg-amber-100 text-amber-800' }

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
  const RED = { color: 'var(--text-heading)' }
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
    <div className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Shield size={28} style={{ color:'var(--text-accent)' }} />
        <h1 className="text-2xl font-bold text-glow" style={{ color:'var(--text-heading)' }}>Admin Dashboard</h1>
      </div>
      {error&&<div className="rounded-xl px-4 py-3 text-sm" style={{background:'var(--bg-soft)',border:'1px solid rgba(220,30,60,0.22)',color:'var(--text-heading)'}}>{error}</div>}
      {success&&<div className="rounded-xl px-4 py-3 text-sm" style={{background:'rgba(34,197,94,0.1)',border:'1px solid rgba(34,197,94,0.3)',color:'#14532d'}}>{success}</div>}
      <div className="glass p-6 flex flex-col gap-4">
        <h2 className="font-bold flex items-center gap-2" style={{ color:'var(--text-heading)' }}><Music size={18}/> Add Song for This Week</h2>
        <form onSubmit={handleCreate} className="flex flex-col gap-3">
          {items.length === 0 ? (
            <>
              <input type="text" placeholder="Song title *" required value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} className="input-glass" />
              <input type="text" placeholder="Composer (optional)" value={form.composer} onChange={(e)=>setForm({...form,composer:e.target.value})} className="input-glass" />
            </>
          ) : (
            <ul className="flex flex-col gap-2">
              {items.map((it) => (
                <li key={it.key} className="rounded-xl p-3 flex flex-col gap-2" style={{background:'var(--bg-soft)',border:it.error?'1px solid rgba(220,30,60,0.45)':'1px solid var(--border-soft)'}}>
                  <div className="flex items-center gap-2 text-xs min-w-0" style={MUTED}>
                    <Music size={12} className="shrink-0"/><span className="truncate">{it.file.name}</span>
                    <button type="button" disabled={busy} onClick={()=>removeItem(it.key)} className="ml-auto" title="Remove"><X size={13}/></button>
                  </div>
                  <input type="text" placeholder="Song title *" value={it.title} disabled={busy} onChange={(e)=>updateItem(it.key,{title:e.target.value})} className="input-glass" />
                  <input type="text" placeholder="Composer (optional)" value={it.composer} disabled={busy} onChange={(e)=>updateItem(it.key,{composer:e.target.value})} className="input-glass" />
                  {it.error&&<p className="text-xs" style={{color:'var(--text-accent)'}}>{it.error}</p>}
                </li>
              ))}
            </ul>
          )}
          <input ref={fileInputRef} type="file" accept="audio/*" multiple className="hidden" onChange={handleFilesChosen} />
          <div>
            <label className="text-xs font-semibold block mb-2" style={{ color:'var(--text-heading)' }}>Reference audio (optional, pick several to add one song per file)</label>
            <div className="flex items-center gap-3 flex-wrap">
              <button type="button" disabled={busy} onClick={()=>fileInputRef.current.click()} className="btn-glass-outline flex items-center gap-2 text-sm py-2"><Paperclip size={13}/>{items.length?'Add more files':'Choose audio files'}</button>
              {items.length>0&&<button type="button" disabled={busy} onClick={()=>setItems([])} className="text-xs underline" style={MUTED}>Clear all</button>}
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn-glass w-full text-sm py-2.5 flex items-center justify-center gap-2"><Upload size={15}/> {busy?(progress||'Adding…'):items.length>1?`Add ${items.length} Songs`:'Add Song'}</button>
        </form>
      </div>
      <div className="glass p-6 flex flex-col gap-3">
        <h2 className="font-bold flex items-center gap-2" style={{ color:'var(--text-heading)' }}><Music size={18}/> Active Songs ({songs.length})</h2>
        {songs.length===0?<p className="text-sm italic" style={{color:'var(--text-muted)'}}>No active songs yet.</p>:(<ul className="flex flex-col gap-2">{songs.map((s)=>(<li key={s._id} className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-xl" style={{border:'1px solid var(--border-soft)'}}><div><p className="font-semibold text-sm" style={{color:'var(--text-primary)'}}>{s.title}</p>{s.composer&&<p className="text-xs" style={{color:'var(--text-muted)'}}>{s.composer}</p>}</div><button onClick={()=>handleDelete(s._id)} className="p-1.5 rounded-lg" style={{color:'rgba(220,30,60,0.5)'}}><Trash2 size={15}/></button></li>))}</ul>)}
      </div>
      <div className="glass p-6 flex flex-col gap-3">
        <h2 className="font-bold flex items-center gap-2" style={{ color:'var(--text-heading)' }}><Users size={18}/> User Management ({users.length})</h2>
        {users.length===0?<p className="text-sm italic" style={{color:'var(--text-muted)'}}>No users yet.</p>:(<ul className="flex flex-col gap-2">{users.map((u)=>(<li key={u._id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 rounded-xl" style={{border:'1px solid var(--border-soft)'}}><div className="flex-1 min-w-0"><p className="font-semibold text-sm" style={{color:'var(--text-primary)'}}>{u.name}</p><p className="text-xs" style={{color:'var(--text-muted)'}}>{u.email} · {u.voicePart}</p></div><div className="flex items-center gap-2"><div className="relative"><select value={u.role} disabled={roleBusy===u._id} onChange={(e)=>handleRoleChange(u._id,e.target.value)} className={`appearance-none pl-3 pr-7 py-1.5 rounded-lg text-xs font-semibold border-0 cursor-pointer ${ROLE_COLORS[u.role]}`}>{ROLES.map((ro)=>(<option key={ro} value={ro}>{ROLE_LABELS[ro]}</option>))}</select><ChevronDown size={11} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-50"/></div><button onClick={()=>handleDeleteUser(u._id,u.name)} disabled={roleBusy===u._id} className="p-1.5 rounded-lg" style={{color:'rgba(220,30,60,0.5)'}}><Trash2 size={14}/></button></div></li>))}</ul>)}
      </div>
      <div className="glass p-6 flex flex-col gap-3" style={{border:'1.5px solid rgba(220,30,60,0.22)'}}>
        <h2 className="font-bold flex items-center gap-2" style={{ color:'var(--text-heading)' }}><RefreshCw size={18}/> Weekly Reset</h2>
        <p className="text-sm" style={{color:'var(--text-muted)'}}>Archives active songs and deletes unapproved recordings. Approval records are preserved permanently.</p>
        <button onClick={handleReset} disabled={resetBusy} className="btn-glass-red flex items-center justify-center gap-2 text-sm py-2.5"><RefreshCw size={15}/> {resetBusy?'Resetting…':'Reset This Week'}</button>
      </div>
    </div>
  )
}