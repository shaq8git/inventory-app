import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.root}>
      <div style={styles.card}>
        {/* Brand */}
        <div style={styles.brand}>
          <div style={styles.logoMark}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="1" y="1" width="9" height="9" rx="2" fill="white" fillOpacity="0.9"/>
              <rect x="12" y="1" width="9" height="9" rx="2" fill="white" fillOpacity="0.5"/>
              <rect x="1" y="12" width="9" height="9" rx="2" fill="white" fillOpacity="0.5"/>
              <rect x="12" y="12" width="9" height="9" rx="2" fill="white" fillOpacity="0.7"/>
            </svg>
          </div>
          <span style={styles.logoText}>StoreIQ</span>
        </div>

        <h1 style={styles.heading}>Welcome back</h1>
        <p style={styles.sub}>Sign in to manage your inventory</p>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email address</label>
            <input
              style={styles.input}
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        {/* Demo credentials hint */}
        <div style={styles.hint}>
          <p style={styles.hintTitle}>Demo credentials</p>
          {[
            { role: 'Admin',     email: 'admin@store.com' },
            { role: 'Manager',   email: 'manager@store.com' },
            { role: 'Requester', email: 'alice@store.com' },
          ].map(({ role, email: e }) => (
            <button key={role} style={styles.demoBtn} onClick={() => { setEmail(e); setPassword('password123') }}>
              <span style={{ ...styles.rolePill, background: role === 'Admin' ? '#ede9fe' : role === 'Manager' ? '#e0f2fe' : '#d1fae5', color: role === 'Admin' ? '#7c3aed' : role === 'Manager' ? '#0369a1' : '#065f46' }}>{role}</span>
              <span style={{ color: 'var(--ink-muted)', fontSize: '12px' }}>{e}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const styles = {
  root: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    padding: '24px',
  },
  card: {
    background: 'var(--surface)',
    borderRadius: 'var(--radius-lg)',
    padding: '40px 36px',
    width: '100%',
    maxWidth: '400px',
    boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px',
  },
  logoMark: {
    width: '36px', height: '36px', borderRadius: '10px',
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoText: {
    fontSize: '18px', fontWeight: 600, letterSpacing: '-0.3px', color: 'var(--ink)',
  },
  heading: { fontSize: '22px', fontWeight: 600, color: 'var(--ink)', marginBottom: '4px' },
  sub: { fontSize: '13px', color: 'var(--ink-muted)', marginBottom: '24px' },
  errorBox: {
    background: 'var(--danger-lt)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)',
    padding: '10px 14px', fontSize: '13px', marginBottom: '16px',
    border: '1px solid #fecaca',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', fontWeight: 500, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: {
    padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: '14px',
    border: '1.5px solid var(--border)', outline: 'none', color: 'var(--ink)',
    transition: 'border-color 0.15s',
  },
  btn: {
    padding: '12px', borderRadius: 'var(--radius-sm)', border: 'none',
    background: 'var(--accent)', color: '#fff', fontWeight: 600,
    fontSize: '14px', cursor: 'pointer', marginTop: '4px', letterSpacing: '0.2px',
    transition: 'background 0.15s',
  },
  hint: {
    marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column', gap: '6px',
  },
  hintTitle: { fontSize: '11px', color: 'var(--ink-light)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' },
  demoBtn: {
    display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--surface-2)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
    padding: '8px 12px', cursor: 'pointer', textAlign: 'left', width: '100%',
    transition: 'background 0.12s',
  },
  rolePill: {
    fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '99px',
  },
}
