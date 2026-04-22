import { useEffect, useState } from 'react'
import { Package, AlertTriangle, ClipboardList, Users, TrendingUp } from 'lucide-react'
import { StatCard, Card, Spinner } from '../layout/UI'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../api'

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div>
      {/* Welcome */}
      <div style={styles.welcome}>
        <div>
          <h1 style={styles.welcomeTitle}>{greeting()}, {user?.full_name?.split(' ')[0]} 👋</h1>
          <p style={styles.welcomeSub}>Here's what's happening with your store inventory today.</p>
        </div>
      </div>

      {loading ? <Spinner /> : (
        <>
          {/* Stat grid */}
          <div style={styles.statGrid}>
            <StatCard label="Total Items"            value={stats?.total_items}            icon={Package}       color="var(--accent)"  bg="var(--accent-lt)" />
            <StatCard label="Low Stock Alerts"       value={stats?.low_stock_items}        icon={AlertTriangle} color="var(--warning)" bg="var(--warning-lt)" />
            <StatCard label="Pending Requisitions"   value={stats?.pending_requisitions}   icon={ClipboardList} color="var(--info)"    bg="var(--info-lt)" />
            <StatCard label="Total Users"            value={stats?.total_users}            icon={Users}         color="var(--success)" bg="var(--success-lt)" />
          </div>

          {/* Summary card */}
          <Card style={{ marginTop: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <TrendingUp size={16} style={{ color: 'var(--accent)' }} />
              <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--ink)' }}>Activity Summary</span>
            </div>
            <div style={styles.summaryGrid}>
              <SummaryItem label="All Requisitions"  value={stats?.total_requisitions} />
              <SummaryItem label="Active Items"       value={stats?.total_items} />
              <SummaryItem label="Low Stock Items"    value={stats?.low_stock_items} highlight={stats?.low_stock_items > 0} />
            </div>
          </Card>

          {/* Role info card */}
          <Card style={{ marginTop: '16px', background: 'var(--accent-lt)', border: '1px solid #c7d2fe' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '50%',
                background: 'linear-gradient(135deg,#4f46e5,#7c3aed)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>
                  {user?.full_name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)}
                </span>
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--ink)' }}>{user?.full_name}</div>
                <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                  {user?.email} · {user?.department || 'No department'}
                </div>
                <div style={{ marginTop: '6px' }}>
                  <span style={{
                    fontSize: '11px', fontWeight: 600, padding: '2px 10px', borderRadius: '99px',
                    background: user?.role === 'admin' ? 'var(--role-admin-lt)' : user?.role === 'manager' ? 'var(--role-manager-lt)' : 'var(--role-req-lt)',
                    color: user?.role === 'admin' ? 'var(--role-admin)' : user?.role === 'manager' ? 'var(--role-manager)' : 'var(--role-req)',
                    textTransform: 'capitalize',
                  }}>
                    {user?.role}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}

function SummaryItem({ label, value, highlight }) {
  return (
    <div style={{
      padding: '14px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)',
      border: highlight ? '1px solid var(--warning)' : '1px solid var(--border)',
    }}>
      <div style={{ fontSize: '20px', fontWeight: 700, color: highlight ? 'var(--warning)' : 'var(--ink)' }}>{value ?? '—'}</div>
      <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '3px' }}>{label}</div>
    </div>
  )
}

const styles = {
  welcome: { marginBottom: '24px' },
  welcomeTitle: { fontSize: '22px', fontWeight: 700, color: 'var(--ink)' },
  welcomeSub: { fontSize: '13px', color: 'var(--ink-muted)', marginTop: '4px' },
  statGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: '14px',
  },
  summaryGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: '12px',
  },
}
