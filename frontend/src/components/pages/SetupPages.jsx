import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Card, Table, Modal, Field, inputStyle, Button, PageHeader, Spinner } from '../layout/UI'
import api from '../../api'

// ── Categories ─────────────────────────────────────────────
export function CategoriesPage() {
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(false)
  const [form,    setForm]    = useState({ name:'', type:'other', description:'' })
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/categories').then(r => setItems(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  async function handleSave() {
    setSaving(true); setError(null)
    try {
      await api.post('/categories', form)
      setModal(false); setForm({ name:'', type:'other', description:'' }); load()
    } catch (e) { setError(e.response?.data?.detail || 'Failed') }
    finally { setSaving(false) }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this category?')) return
    await api.delete(`/categories/${id}`); load()
  }

  const columns = [
    { key: 'name',        label: 'Name' },
    { key: 'type',        label: 'Type', width: '110px',
      render: r => <span style={pillStyle(r.type)}>{r.type}</span> },
    { key: 'description', label: 'Description', render: r => r.description || '—' },
    { key: '_actions', label: '', width: '60px', align:'right',
      render: r => <Button size="sm" variant="danger" onClick={() => handleDelete(r.id)}><Trash2 size={12}/></Button> },
  ]

  return (
    <div>
      <PageHeader title="Categories" subtitle="Organise items by category"
        action={<Button onClick={() => setModal(true)}><Plus size={14}/>Add Category</Button>} />
      <Card>{loading ? <Spinner/> : <Table columns={columns} data={items}/>}</Card>

      {modal && (
        <Modal title="New Category" onClose={() => setModal(false)}>
          <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            {error && <div style={errStyle}>{error}</div>}
            <Field label="Name" required>
              <input style={inputStyle} value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. IT Equipment"/>
            </Field>
            <Field label="Type">
              <select style={inputStyle} value={form.type} onChange={e => setForm(f=>({...f,type:e.target.value}))}>
                {['consumable','equipment','stationery','it','other'].map(t=><option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Description">
              <textarea style={{ ...inputStyle, minHeight:'70px', resize:'vertical' }} value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))}/>
            </Field>
            <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
              <Button variant="secondary" onClick={() => setModal(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ── Suppliers ──────────────────────────────────────────────
export function SuppliersPage() {
  const BLANK = { name:'', contact:'', email:'', phone:'', address:'' }
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(false)
  const [form,    setForm]    = useState(BLANK)
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/suppliers').then(r => setItems(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  async function handleSave() {
    setSaving(true); setError(null)
    try { await api.post('/suppliers', form); setModal(false); setForm(BLANK); load() }
    catch (e) { setError(e.response?.data?.detail || 'Failed') }
    finally { setSaving(false) }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this supplier?')) return
    await api.delete(`/suppliers/${id}`); load()
  }

  const columns = [
    { key: 'name',    label: 'Supplier' },
    { key: 'contact', label: 'Contact', render: r => r.contact || '—' },
    { key: 'email',   label: 'Email',   render: r => r.email   || '—' },
    { key: 'phone',   label: 'Phone',   render: r => r.phone   || '—' },
    { key: '_actions', label:'', width:'60px', align:'right',
      render: r => <Button size="sm" variant="danger" onClick={() => handleDelete(r.id)}><Trash2 size={12}/></Button> },
  ]

  function onChange(e) { const {name,value}=e.target; setForm(f=>({...f,[name]:value})) }

  return (
    <div>
      <PageHeader title="Suppliers" subtitle="Manage your suppliers"
        action={<Button onClick={() => setModal(true)}><Plus size={14}/>Add Supplier</Button>} />
      <Card>{loading ? <Spinner/> : <Table columns={columns} data={items}/>}</Card>

      {modal && (
        <Modal title="New Supplier" onClose={() => setModal(false)}>
          <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            {error && <div style={errStyle}>{error}</div>}
            <Field label="Name" required>
              <input style={inputStyle} name="name" value={form.name} onChange={onChange} placeholder="Supplier name"/>
            </Field>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
              <Field label="Contact Person">
                <input style={inputStyle} name="contact" value={form.contact} onChange={onChange}/>
              </Field>
              <Field label="Phone">
                <input style={inputStyle} name="phone" value={form.phone} onChange={onChange}/>
              </Field>
            </div>
            <Field label="Email">
              <input style={inputStyle} name="email" type="email" value={form.email} onChange={onChange}/>
            </Field>
            <Field label="Address">
              <textarea style={{ ...inputStyle, minHeight:'70px', resize:'vertical' }} name="address" value={form.address} onChange={onChange}/>
            </Field>
            <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
              <Button variant="secondary" onClick={() => setModal(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ── helpers ───────────────────────────────────────────────
const TYPE_COLOR = { consumable:'#fef3c7|#d97706', equipment:'#e0f2fe|#0284c7', stationery:'#ede9fe|#7c3aed', it:'#d1fae5|#059669', other:'#f3f4f6|#6b7280' }
function pillStyle(type) {
  const [bg, color] = (TYPE_COLOR[type] || TYPE_COLOR.other).split('|')
  return { fontSize:'11px', fontWeight:600, padding:'2px 8px', borderRadius:'99px', background:bg, color }
}
const errStyle = { background:'var(--danger-lt)', color:'var(--danger)', padding:'10px', borderRadius:'var(--radius-sm)', fontSize:'13px' }
