import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../api'
import { useAuth } from '../contexts/AuthContext'
import { Music } from 'lucide-react'
import { AuthCard, Alert } from '../components/ui'

export default function Login() {
  const { loginUser } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try { const { data } = await login(form); loginUser(data.token); navigate('/') }
    catch (err) { setError(err.response?.data?.error || 'Login failed.') }
    finally { setBusy(false) }
  }

  return (
    <AuthCard
      icon={Music}
      title="Welcome back"
      subtitle="Sign in to ChoirApp"
      footer={<>No account yet? <Link to="/register" className="btn-link">Register</Link></>}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-glass" placeholder="you@example.com" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-glass" placeholder="••••••••" />
        </div>
        <Alert>{error}</Alert>
        <button type="submit" disabled={busy} className="btn-glass w-full py-2.5 mt-1">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </AuthCard>
  )
}
