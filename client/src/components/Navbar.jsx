import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Music, LogOut, Users, Mic, ClipboardList, Shield, History, Sun, Moon } from 'lucide-react'

const ROLE_NAME = { admin: 'Admin', part_leader: 'Part Leader', member: 'Member' }

export default function Navbar() {
  const { user, logoutUser, theme, toggleTheme } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logoutUser()
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-40" style={{ background: 'var(--nav-bg)', borderBottom: '1px solid color-mix(in srgb, var(--gold) 35%, transparent)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0" style={{ color: 'var(--nav-text)' }}>
          <span className="w-9 h-9 rounded-full flex items-center justify-center" style={{ border: '1px solid var(--gold)', color: 'var(--gold)' }}>
            <Music size={16} />
          </span>
          <span className="font-serif-display text-2xl font-semibold tracking-wide">ChoirApp</span>
        </Link>

        {user && (
          <div className="flex items-center gap-1 flex-wrap justify-end">
            <span className="hidden md:inline text-xs mr-3 pr-3" style={{ color: 'color-mix(in srgb, var(--nav-text) 70%, transparent)', borderRight: '1px solid color-mix(in srgb, var(--nav-text) 20%, transparent)' }}>
              {user.voicePart && <>{user.voicePart} · </>}{ROLE_NAME[user.role] || user.role}
            </span>

            {(user.role === 'member' || user.role === 'part_leader') && (
              <NavLink to="/dashboard" icon={<Mic size={14} />} label="Songs" />
            )}
            {(user.role === 'part_leader' || user.role === 'admin') && (
              <NavLink to="/review" icon={<ClipboardList size={14} />} label="Review" />
            )}
            <NavLink to="/roster" icon={<Users size={14} />} label="Approved" />
            <NavLink to="/history" icon={<History size={14} />} label="History" />
            {user.role === 'admin' && <NavLink to="/admin" icon={<Shield size={14} />} label="Admin" />}

            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="nav-item ml-1"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button onClick={handleLogout} className="nav-item" title="Log out">
              <LogOut size={14} /> <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}

function NavLink({ to, icon, label }) {
  const { pathname } = useLocation()
  const active = pathname === to || pathname.startsWith(to + '/')
  return (
    <Link to={to} className={'nav-item' + (active ? ' nav-item-active' : '')} aria-current={active ? 'page' : undefined}>
      {icon} <span className="hidden sm:inline">{label}</span>
    </Link>
  )
}
