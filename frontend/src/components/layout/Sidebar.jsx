import { useNavigation } from '../../contexts/NavigationContext'
import { useAuth } from '../../contexts/AuthContext'
import {
  LayoutDashboard, Package, Tag, Truck, ShoppingCart,
  Users, ChevronDown, ChevronRight, Settings, ClipboardList,
} from 'lucide-react'

const NAV_STRUCTURE = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/dashboard',
    roles: ['admin', 'manager', 'requester'],
  },
  {
    key: 'basic-setup',
    label: 'Basic Setup',
    icon: Settings,
    roles: ['admin', 'manager'],
    children: [
      { key: 'items',      label: 'Items',      icon: Package,  path: '/basic-setup/items',      roles: ['admin','manager'] },
      { key: 'categories', label: 'Categories', icon: Tag,      path: '/basic-setup/categories', roles: ['admin'] },
      { key: 'suppliers',  label: 'Suppliers',  icon: Truck,    path: '/basic-setup/suppliers',  roles: ['admin'] },
    ],
  },
  {
    key: 'transactions',
    label: 'Transactions',
    icon: ClipboardList,
    roles: ['admin', 'manager', 'requester'],
    children: [
      { key: 'requisitions', label: 'Requisitions', icon: ShoppingCart, path: '/transactions', roles: ['admin','manager','requester'] },
    ],
  },
  {
    key: 'users',
    label: 'Users',
    icon: Users,
    path: '/users',
    roles: ['admin'],
  },
]

export default function Sidebar() {
  const { activePage, activeSection, expandedSections, toggleSection, goTo } = useNavigation()
  const { user } = useAuth()

  function canSee(roles) {
    return roles.includes(user?.role)
  }

  function renderItem(item, isChild = false) {
    if (!canSee(item.roles)) return null

    const isActive   = activePage === item.key
    const isExpanded = expandedSections.has(item.key)
    const hasChildren = item.children?.length > 0
    const Icon = item.icon

    return (
      <div key={item.key}>
        <button
          style={{
            ...styles.navBtn,
            ...(isChild ? styles.childBtn : {}),
            ...(isActive ? styles.activeBtn : {}),
            ...(activeSection === item.key && !isChild ? styles.sectionActive : {}),
          }}
          onClick={() => hasChildren ? toggleSection(item.key) : goTo(item.path)}
        >
          <Icon size={isChild ? 14 : 15} style={{ flexShrink: 0, opacity: isActive ? 1 : 0.65 }} />
          <span style={styles.navLabel}>{item.label}</span>
          {hasChildren && (
            <span style={{ marginLeft: 'auto', opacity: 0.5 }}>
              {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            </span>
          )}
        </button>

        {hasChildren && isExpanded && (
          <div style={styles.childGroup}>
            {item.children.map(child => renderItem(child, true))}
          </div>
        )}
      </div>
    )
  }

  return (
    <aside style={styles.sidebar}>
      {/* Brand */}
      <div style={styles.brand}>
        <div style={styles.logoMark}>
          <svg width="18" height="18" viewBox="0 0 22 22" fill="none">
            <rect x="1" y="1" width="9" height="9" rx="2" fill="white" fillOpacity="0.9"/>
            <rect x="12" y="1" width="9" height="9" rx="2" fill="white" fillOpacity="0.5"/>
            <rect x="1" y="12" width="9" height="9" rx="2" fill="white" fillOpacity="0.5"/>
            <rect x="12" y="12" width="9" height="9" rx="2" fill="white" fillOpacity="0.7"/>
          </svg>
        </div>
        <div>
          <div style={styles.brandName}>StoreIQ</div>
          <div style={styles.brandSub}>Inventory System</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={styles.nav}>
        {NAV_STRUCTURE.map(item => renderItem(item))}
      </nav>

      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.footerDot} />
        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>v1.0.0</span>
      </div>
    </aside>
  )
}

const styles = {
  sidebar: {
    width: 'var(--sidebar-w)',
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    borderRight: '1px solid rgba(255,255,255,0.06)',
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: '11px',
    padding: '20px 18px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  logoMark: {
    width: '32px', height: '32px', borderRadius: '9px',
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  brandName: { fontSize: '15px', fontWeight: 600, color: '#fff', lineHeight: 1.2 },
  brandSub: { fontSize: '10px', color: 'rgba(255,255,255,0.35)', letterSpacing: '0.4px', marginTop: '1px' },
  nav: {
    flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: '2px',
    overflowY: 'auto',
  },
  navBtn: {
    width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
    padding: '9px 10px', borderRadius: 'var(--radius-sm)',
    border: 'none', background: 'transparent', cursor: 'pointer',
    color: 'rgba(255,255,255,0.65)', fontSize: '13px', fontWeight: 400,
    textAlign: 'left', transition: 'background 0.12s, color 0.12s',
  },
  childBtn: {
    paddingLeft: '32px', fontSize: '12.5px',
  },
  activeBtn: {
    background: 'rgba(79,70,229,0.25)',
    color: '#a5b4fc',
    fontWeight: 500,
  },
  sectionActive: {
    color: 'rgba(255,255,255,0.85)',
  },
  navLabel: { flex: 1, lineHeight: 1 },
  childGroup: {
    display: 'flex', flexDirection: 'column', gap: '1px', marginBottom: '2px',
  },
  footer: {
    padding: '14px 18px', borderTop: '1px solid rgba(255,255,255,0.06)',
    display: 'flex', alignItems: 'center', gap: '8px',
  },
  footerDot: { width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)', flexShrink: 0 },
}
