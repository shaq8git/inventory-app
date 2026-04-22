// ─── Card ─────────────────────────────────────────────────
export function Card({ children, style }) {
  return (
    <div style={{
      background: 'var(--surface)', borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border)', padding: '20px 22px', ...style,
    }}>
      {children}
    </div>
  )
}

// ─── Stat Card ────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon, color = 'var(--accent)', bg = 'var(--accent-lt)' }) {
  return (
    <div style={{
      background: 'var(--surface)', borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border)', padding: '18px 20px',
      display: 'flex', alignItems: 'center', gap: '14px',
    }}>
      <div style={{
        width: '42px', height: '42px', borderRadius: 'var(--radius-sm)',
        background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--ink)', lineHeight: 1 }}>{value ?? '—'}</div>
        <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '3px' }}>{label}</div>
      </div>
    </div>
  )
}

// ─── Badge ────────────────────────────────────────────────
const STATUS_STYLES = {
  draft:     { bg: 'var(--surface-3)',   color: 'var(--ink-muted)' },
  pending:   { bg: 'var(--warning-lt)',  color: 'var(--warning)' },
  approved:  { bg: 'var(--success-lt)',  color: 'var(--success)' },
  rejected:  { bg: 'var(--danger-lt)',   color: 'var(--danger)' },
  fulfilled: { bg: 'var(--info-lt)',     color: 'var(--info)' },
  active:    { bg: 'var(--success-lt)',  color: 'var(--success)' },
  inactive:  { bg: 'var(--danger-lt)',   color: 'var(--danger)' },
}

export function StatusBadge({ status }) {
  const st = STATUS_STYLES[status] || STATUS_STYLES.draft
  return (
    <span style={{
      fontSize: '11px', fontWeight: 600, padding: '3px 9px', borderRadius: '99px',
      background: st.bg, color: st.color, textTransform: 'capitalize',
    }}>
      {status}
    </span>
  )
}

// ─── Table ────────────────────────────────────────────────
export function Table({ columns, data, emptyText = 'No records found.' }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={tStyles.table}>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} style={{ ...tStyles.th, width: col.width, textAlign: col.align || 'left' }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0
            ? <tr><td colSpan={columns.length} style={tStyles.empty}>{emptyText}</td></tr>
            : data.map((row, i) => (
              <tr key={row.id ?? i} style={tStyles.tr}>
                {columns.map(col => (
                  <td key={col.key} style={{ ...tStyles.td, textAlign: col.align || 'left' }}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          }
        </tbody>
      </table>
    </div>
  )
}

const tStyles = {
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  th: {
    padding: '10px 14px', fontSize: '11px', fontWeight: 600,
    color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.4px',
    borderBottom: '1px solid var(--border)', background: 'var(--surface-2)', whiteSpace: 'nowrap',
  },
  tr: { borderBottom: '1px solid var(--border)', transition: 'background 0.1s' },
  td: { padding: '11px 14px', color: 'var(--ink)', verticalAlign: 'middle' },
  empty: { padding: '40px', textAlign: 'center', color: 'var(--ink-light)', fontSize: '13px' },
}

// ─── Modal ────────────────────────────────────────────────
export function Modal({ title, onClose, children, width = '480px' }) {
  return (
    <div style={mStyles.overlay} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{ ...mStyles.modal, maxWidth: width }}>
        <div style={mStyles.header}>
          <span style={mStyles.title}>{title}</span>
          <button style={mStyles.closeBtn} onClick={onClose}>✕</button>
        </div>
        <div style={mStyles.body}>{children}</div>
      </div>
    </div>
  )
}

const mStyles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(15,15,35,0.55)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 200, padding: '20px',
  },
  modal: {
    background: 'var(--surface)', borderRadius: 'var(--radius-lg)',
    boxShadow: '0 24px 80px rgba(0,0,0,0.22)', width: '100%',
    maxHeight: '90vh', display: 'flex', flexDirection: 'column',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 22px', borderBottom: '1px solid var(--border)',
  },
  title: { fontSize: '15px', fontWeight: 600, color: 'var(--ink)' },
  closeBtn: {
    border: 'none', background: 'transparent', cursor: 'pointer',
    color: 'var(--ink-muted)', fontSize: '16px', padding: '2px 6px', borderRadius: '4px',
  },
  body: { padding: '22px', overflowY: 'auto', flex: 1 },
}

// ─── Spinner ──────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px' }}>
      <div style={{
        width: '28px', height: '28px', borderRadius: '50%',
        border: '2.5px solid var(--border)', borderTopColor: 'var(--accent)',
        animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

// ─── Form Field ───────────────────────────────────────────
export function Field({ label, children, required }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
        {label}{required && <span style={{ color: 'var(--danger)' }}> *</span>}
      </label>
      {children}
    </div>
  )
}

export const inputStyle = {
  padding: '9px 12px', borderRadius: 'var(--radius-sm)',
  border: '1.5px solid var(--border)', fontSize: '13px', color: 'var(--ink)',
  outline: 'none', background: 'var(--surface)', width: '100%',
}

// ─── Button ───────────────────────────────────────────────
export function Button({ children, onClick, variant = 'primary', size = 'md', disabled, style: extra, type = 'button' }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
    fontWeight: 500, fontFamily: 'var(--font-sans)', borderRadius: 'var(--radius-sm)',
    fontSize: size === 'sm' ? '12px' : '13px',
    padding: size === 'sm' ? '6px 12px' : '9px 16px',
    opacity: disabled ? 0.6 : 1, transition: 'background 0.12s, opacity 0.12s',
    ...extra,
  }
  const variants = {
    primary: { background: 'var(--accent)', color: '#fff' },
    secondary: { background: 'var(--surface-2)', color: 'var(--ink)', border: '1px solid var(--border)' },
    danger: { background: 'var(--danger-lt)', color: 'var(--danger)' },
    ghost: { background: 'transparent', color: 'var(--ink-muted)' },
  }
  return (
    <button type={type} style={{ ...base, ...variants[variant] }} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

// ─── Page Header ──────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '22px' }}>
      <div>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--ink)', lineHeight: 1.2 }}>{title}</h2>
        {subtitle && <p style={{ fontSize: '13px', color: 'var(--ink-muted)', marginTop: '4px' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
