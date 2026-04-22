import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, ShieldCheck } from 'lucide-react'
import { Card, Table, Modal, Field, inputStyle, Button, PageHeader, Spinner } from '../layout/UI'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../api'

const BLANK = { full_name:'', email:'', password:'', role:'requester', department:'' }

const ROLE_STYLE = {
  admin:     { bg:'var(--role-admin-lt)',   color:'var(--role-admin)',   label:'Admin' },
  manager:   { bg:'var(--role-manager-lt)', color:'var(--role-manager)', label:'Manager' },
  requester: { bg:'var(--role-req-lt)',     color:'var(--role-req)',     label:'Requester' },
}

function RoleBadge({ role }) {
  const s = ROLE_STYLE[role] || ROLE_STYLE.requester
  return (
    <span style={{ fontSize:'11px', fontWeight:600, padding:'3px 9px', borderRadius:'99px', background:s.bg, color:s.color }}>
      {s.label}
    </span>
  )
}

function getInitials(name='') {
  return name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)
}

export default function UsersPage() {
  const { user: me } = useAuth()
  const [users,   setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(null) // null | 'create' | {user}
  const [form,    setForm]    = useState(BLANK)
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/users').then(r => setUsers(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  function openCreate() { setForm(BLANK); setError(null); setModal('create') }
  function openEdit(u)  { setForm({ full_name:u.full_name, email:u.email, password:'', role:u.role, department:u.department||'' }); setError(null); setModal(u) }

  async function handleSave() {
    setSaving(true); setError(null)
    try {
      if (modal === 'create') {
        await api.post('/users', form)
      } else {
        const payload = { full_name:form.full_name, role:form.role, department:form.department }
        await api.patch(`/users/${modal.id}`, payload)
      }
      setModal(null); load()
    } catch (e) { setError(e.response?.data?.detail || 'Failed') }
    finally { setSaving(false) }
  }

  async function handleDelete(u) {
    if (u.id === me?.id) return
    if (!window.confirm(`Delete user "${u.full_name}"?`)) return
    await api.delete(`/users/${u.id}`); load()
  }

  async function toggleActive(u) {
    await api.patch(`/users/${u.id}`, { is_active: !u.is_active })
    load()
  }

  function onChange(e) { const {name,value}=e.target; setForm(f=>({...f,[name]:value})) }

  const columns = [
    { key: 'full_name', label: 'User',
      render: u => (
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{
            width:'32px', height:'32px', borderRadius:'50%', flexShrink:0,
            background: u.role==='admin' ? 'linear-gradient(135deg,#7c3aed,#4f46e5)' : u.role==='manager' ? 'linear-gradient(135deg,#0369a1,#0284c7)' : 'linear-gradient(135deg,#059669,#065f46)',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            {u.photo_url
              ? <img src={u.photo_url} alt={u.full_name} style={{ width:'32px',height:'32px',borderRadius:'50%',objectFit:'cover' }}/>
              : <span style={{ fontSize:'11px', fontWeight:700, color:'#fff', fontFamily:'var(--font-mono)' }}>{getInitials(u.full_name)}</span>
            }
          </div>
          <div>
            <div style={{ fontWeight:500, color:'var(--ink)' }}>{u.full_name}</div>
            <div style={{ fontSize:'12px', color:'var(--ink-muted)' }}>{u.email}</div>
          </div>
        </div>
      ),
    },
    { key: 'role',       label: 'Role',       width:'110px', render: u => <RoleBadge role={u.role}/> },
    { key: 'department', label: 'Department', render: u => u.department || '—' },
    { key: 'is_active',  label: 'Status',     width:'90px',
      render: u => (
        <button onClick={() => toggleActive(u)} style={{
          fontSize:'11px', fontWeight:600, padding:'3px 9px', borderRadius:'99px', cursor:'pointer', border:'none',
          background: u.is_active ? 'var(--success-lt)' : 'var(--danger-lt)',
          color: u.is_active ? 'var(--success)' : 'var(--danger)',
        }}>
          {u.is_active ? 'Active' : 'Inactive'}
        </button>
      ),
    },
    { key: 'created_at', label: 'Joined', width:'110px',
      render: u => new Date(u.created_at).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) },
    { key: '_actions', label:'', width:'90px', align:'right',
      render: u => (
        <div style={{ display:'flex', gap:'6px', justifyContent:'flex-end' }}>
          <Button size="sm" variant="secondary" onClick={() => openEdit(u)}><Pencil size={12}/></Button>
          {u.id !== me?.id && (
            <Button size="sm" variant="danger" onClick={() => handleDelete(u)}><Trash2 size={12}/></Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle={`${users.length} registered users`}
        action={<Button onClick={openCreate}><Plus size={14}/>Add User</Button>}
      />

      {/* Role summary row */}
      <div style={{ display:'flex', gap:'10px', marginBottom:'18px' }}>
        {['admin','manager','requester'].map(role => {
          const count = users.filter(u => u.role === role).length
          const s = ROLE_STYLE[role]
          return (
            <div key={role} style={{
              display:'flex', alignItems:'center', gap:'8px',
              background:'var(--surface)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-sm)', padding:'8px 14px',
            }}>
              <ShieldCheck size={14} style={{ color:s.color }}/>
              <span style={{ fontSize:'13px', fontWeight:500 }}>{s.label}s</span>
              <span style={{ fontSize:'16px', fontWeight:700, color:'var(--ink)', marginLeft:'4px' }}>{count}</span>
            </div>
          )
        })}
      </div>

      <Card><Table columns={columns} data={users}/></Card>

      {modal && (
        <Modal title={modal==='create' ? 'Add New User' : `Edit — ${modal.full_name}`} onClose={() => setModal(null)}>
          <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            {error && <div style={{ background:'var(--danger-lt)',color:'var(--danger)',padding:'10px',borderRadius:'var(--radius-sm)',fontSize:'13px' }}>{error}</div>}

            <Field label="Full Name" required>
              <input style={inputStyle} name="full_name" value={form.full_name} onChange={onChange} placeholder="Full name"/>
            </Field>
            {modal === 'create' && (
              <Field label="Email" required>
                <input style={inputStyle} name="email" type="email" value={form.email} onChange={onChange} placeholder="user@company.com"/>
              </Field>
            )}
            {modal === 'create' && (
              <Field label="Password" required>
                <input style={inputStyle} name="password" type="password" value={form.password} onChange={onChange} placeholder="Initial password"/>
              </Field>
            )}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
              <Field label="Role">
                <select style={inputStyle} name="role" value={form.role} onChange={onChange}>
                  <option value="requester">Requester</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </Field>
              <Field label="Department">
                <input style={inputStyle} name="department" value={form.department} onChange={onChange} placeholder="e.g. Finance"/>
              </Field>
            </div>
            <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'4px' }}>
              <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save User'}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
