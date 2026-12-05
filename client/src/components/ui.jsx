// Shared building blocks so every page has the same structure and look.
import { AlertCircle, CheckCircle2 } from 'lucide-react'

export function PageHeader({ icon: Icon, eyebrow, title, subtitle, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="page-header">
        {eyebrow && <p className="page-eyebrow">{Icon && <Icon size={13} />}{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
        <hr className="gold-rule" />
      </div>
      {children}
    </header>
  )
}

export function Alert({ type = 'error', children }) {
  if (!children) return null
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={16} className="shrink-0 mt-0.5" />
      <div>{children}</div>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="card px-6 py-14 text-center flex flex-col items-center gap-2">
      {Icon && <Icon size={36} style={{ color: 'var(--gold)' }} strokeWidth={1.5} />}
      <p className="font-serif-display text-xl font-semibold" style={{ color: 'var(--text-heading)' }}>{title}</p>
      {children && <p className="text-sm max-w-sm" style={{ color: 'var(--text-muted)' }}>{children}</p>}
    </div>
  )
}

export function Loading({ children = 'Loading…' }) {
  return <div className="page"><p className="text-sm animate-pulse text-center py-12" style={{ color: 'var(--text-muted)' }}>{children}</p></div>
}

// Centred card used by the sign-in and registration pages
export function AuthCard({ icon: Icon, title, subtitle, children, footer }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-sm p-8 sm:p-10 flex flex-col gap-7">
        <div className="text-center flex flex-col items-center gap-3">
          <span className="w-14 h-14 rounded-full flex items-center justify-center" style={{ border: '1px solid var(--gold)', color: 'var(--gold)', background: 'var(--gold-soft)' }}>
            <Icon size={24} strokeWidth={1.75} />
          </span>
          <div>
            <h1 className="page-title text-[2rem]">{title}</h1>
            <p className="page-subtitle mt-1">{subtitle}</p>
          </div>
          <hr className="gold-rule mt-0" />
        </div>
        {children}
        {footer && <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>{footer}</p>}
      </div>
    </div>
  )
}
