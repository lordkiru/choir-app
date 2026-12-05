import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../api'
import { useAuth } from '../contexts/AuthContext'
import { Music } from 'lucide-react'
import { AuthCard, Alert } from '../components/ui'

const VOICE_PARTS = ['Soprano', 'Alto', 'Tenor', 'Bass']
const FIELDS = [
  { label: 'Full name', key: 'name', type: 'text', ph: 'Jane Doe', ac: 'name' },
  { label: 'Email', key: 'email', type: 'email', ph: 'you@example.com', ac: 'email' },
  { label: 'Password', key: 'password', type: 'password', ph: '••••••••', ac: 'new-password' },
]

export default function Register() {
  const { loginUser } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', voicePart: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.voicePart) return setError('Please select your voice part.')
    setBusy(true); setError('')
    try { const { data } = await register(form); loginUser(data.token); navigate('/') }
    catch (err) { setError(err.response?.data?.error || 'Registration failed.') }
    finally { setBusy(false) }
  }

  return (
    <AuthCard
      icon={Music}
      title="Join ChoirApp"
      subtitle="Create your account"
      footer={<>Already registered? <Link to="/login" className="btn-link">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {FIELDS.map(({ label, key, type, ph, ac }) => (
          <div key={key}>
            <label className="label" htmlFor={key}>{label}</label>
            <input id={key} type={type} required autoComplete={ac} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input-glass" placeholder={ph} />
          </div>
        ))}
        <div>
          <label className="label" htmlFor="voicePart">Voice part</label>
          <select id="voicePart" value={form.voicePart} onChange={(e) => setForm({ ...form, voicePart: e.target.value })} className="input-glass cursor-pointer">
            <option value="">Select your part…</option>
            {VOICE_PARTS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <Alert>{error}</Alert>
        <button type="submit" disabled={busy} className="btn-glass w-full py-2.5 mt-1">{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthCard>
  )
}
