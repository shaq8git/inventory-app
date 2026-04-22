import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { LogOut, User, ChevronDown } from 'lucide-react'
import { useNavigation } from '../../contexts/NavigationContext'

const PAGE_TITLES = {
  dashboard:    'Dashboard',
  items:        'Items',
  categories:   'Categories',
  suppliers:    'Suppliers',
  requisitions: 'Requisitions',
  users:        'Users',
}

const ROLE_STYLE = {
  admin:     { bg: 'var(--role-admin-lt)',   color: 'var(--role-admin)' },
  manager:   { bg: 'var(--role-manager-lt)', color: 'var(--role-manager)' },
  requester: { bg: 'var(--role-req-lt)',     color: 'var(--role-req)' },
}

function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

export default function TopBar() {
  const { user, logout } = useAuth()
  const { activePage }   = useNavigation()
  const [open, setOpen]  = useState(false)
  const ref = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    function handle(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const roleStyle = ROLE_STYLE[user?.role] || {}

  return (
    <header style={styles.bar}>
      <div style={styles.title}>
        {PAGE_TITLES[activePage] || 'Dashboard'}
      </div>

      <div style={styles.right} ref={ref}>
        {/* User pill */}
        <button style={styles.userBtn} onClick={() => setOpen(o => !o)}>
          {/* Avatar */}
          <div style={styles.avatar}>
            {user?.photo_url
              ? <img src={user.photo_url} alt={user?.full_name} style={styles.avatarImg} />
              : <span style={styles.avatarInitials}>{getInitials(user?.full_name)}</span>
            }
            <span style={styles.onlineDot} />
          </div>

          {/* Info */}
          <div style={styles.userInfo}>
            <span style={styles.userName}>{user?.full_name}</span>
            <span style={{ ...styles.roleBadge, background: roleStyle.bg, color: roleStyle.color }}>
              {user?.role}
            </span>
          </div>

          <ChevronDown size={14} style={{ color: 'var(--ink-light)', flexShrink: 0, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
        </button>

        {/* Dropdown */}
        {open && (
          <div style={styles.dropdown}>
            <div style={styles.dropHeader}>
              <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink)' }}>{user?.full_name}</div>
              <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>{user?.email}</div>
              {user?.department && (
                <div style={{ fontSize: '11px', color: 'var(--ink-light)', marginTop: '4px' }}>
                  {user.department}
                </div>
              )}
            </div>
            <div style={styles.dropDivider} />
            <button style={styles.dropItem} onClick={logout}>
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

const styles = {
  bar: {
    height: 'var(--topbar-h)', background: 'var(--surface)',
    borderBottom: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 24px', flexShrink: 0, position: 'sticky', top: 0, zIndex: 50,
  },
  title: { fontSize: '16px', fontWeight: 600, color: 'var(--ink)' },
  right: { position: 'relative' },
  userBtn: {
    display: 'flex', alignItems: 'center', gap: '10px',
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: '99px', padding: '5px 12px 5px 5px', cursor: 'pointer',
    transition: 'background 0.12s',
  },
  avatar: {
    width: '30px', height: '30px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    position: 'relative', flexShrink: 0,
  },
  avatarImg: { width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' },
  avatarInitials: { fontSize: '11px', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-mono)' },
  onlineDot: {
    position: 'absolute', bottom: '1px', right: '1px',
    width: '7px', height: '7px', borderRadius: '50%',
    background: 'var(--success)', border: '1.5px solid var(--surface)',
  },
  userInfo: { display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'flex-start' },
  userName: { fontSize: '13px', fontWeight: 500, color: 'var(--ink)', lineHeight: 1 },
  roleBadge: {
    fontSize: '10px', fontWeight: 600, padding: '1px 7px',
    borderRadius: '99px', textTransform: 'capitalize', lineHeight: 1.4,
  },
  dropdown: {
    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)', boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
    minWidth: '200px', zIndex: 100, overflow: 'hidden',
  },
  dropHeader: { padding: '14px 16px' },
  dropDivider: { height: '1px', background: 'var(--border)' },
  dropItem: {
    display: 'flex', alignItems: 'center', gap: '10px',
    width: '100%', padding: '10px 16px', border: 'none',
    background: 'transparent', cursor: 'pointer', fontSize: '13px',
    color: 'var(--danger)', fontWeight: 500, transition: 'background 0.12s',
  },
}
