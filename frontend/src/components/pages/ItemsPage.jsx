import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react'
import { Card, Table, StatusBadge, Modal, Field, inputStyle, Button, PageHeader, Spinner } from '../layout/UI'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../api'

const BLANK = { code:'', name:'', description:'', category_id:'', supplier_id:'', unit:'pcs', unit_price:0, stock_qty:0, reorder_level:10 }

export default function ItemsPage() {
  const { can } = useAuth()
  const [items,      setItems]      = useState([])
  const [categories, setCategories] = useState([])
  const [suppliers,  setSuppliers]  = useState([])
  const [loading,    setLoading]    = useState(true)
  const [modal,      setModal]      = useState(null) // null | 'create' | {item}
  const [form,       setForm]       = useState(BLANK)
  const [saving,     setSaving]     = useState(false)
  const [error,      setError]      = useState(null)

  async function load() {
    setLoading(true)
    const [i, c, s] = await Promise.all([
      api.get('/items'),
      api.get('/categories'),
      api.get('/suppliers'),
    ])
    setItems(i.data); setCategories(c.data); setSuppliers(s.data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function openCreate() { setForm(BLANK); setError(null); setModal('create') }
  function openEdit(item) {
    setForm({ ...item, category_id: item.category_id ?? '', supplier_id: item.supplier_id ?? '' })
    setError(null); setModal(item)
  }
  function closeModal() { setModal(null) }

  function onChange(e) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  async function handleSave() {
    setSaving(true); setError(null)
    try {
      const payload = { ...form, category_id: form.category_id || null, supplier_id: form.supplier_id || null }
      if (modal === 'create') {
        await api.post('/items', payload)
      } else {
        await api.patch(`/items/${modal.id}`, payload)
      }
      closeModal(); load()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save item')
    } finally { setSaving(false) }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.name}"?`)) return
    await api.delete(`/items/${item.id}`)
    load()
  }

  const catName = id => categories.find(c => c.id === id)?.name ?? '—'
  const supName = id => suppliers.find(s => s.id === id)?.name ?? '—'

  const columns = [
    { key: 'code',       label: 'Code',     width: '110px',
      render: r => <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--accent)' }}>{r.code}</span> },
    { key: 'name',       label: 'Name' },
    { key: 'category_id',label: 'Category', render: r => catName(r.category_id) },
    { key: 'unit',       label: 'Unit',     width: '70px' },
    { key: 'unit_price', label: 'Price',    width: '90px', align: 'right',
      render: r => `৳ ${Number(r.unit_price).toLocaleString()}` },
    { key: 'stock_qty',  label: 'Stock',    width: '80px', align: 'right',
      render: r => (
        <span style={{ color: r.stock_qty <= r.reorder_level ? 'var(--warning)' : 'var(--ink)', fontWeight: r.stock_qty <= r.reorder_level ? 600 : 400, display:'flex',alignItems:'center',gap:'4px',justifyContent:'flex-end' }}>
          {r.stock_qty <= r.reorder_level && <AlertTriangle size={12}/>}
          {r.stock_qty}
        </span>
      ),
    },
    { key: 'is_active',  label: 'Status',   width: '90px',
      render: r => <StatusBadge status={r.is_active ? 'active' : 'inactive'} /> },
    ...(can('manage_items') ? [{
      key: '_actions', label: '', width: '80px', align: 'right',
      render: r => (
        <div style={{ display:'flex', gap:'6px', justifyContent:'flex-end' }}>
          <Button size="sm" variant="secondary" onClick={() => openEdit(r)}><Pencil size={12}/></Button>
          {can('manage_items') && <Button size="sm" variant="danger" onClick={() => handleDelete(r)}><Trash2 size={12}/></Button>}
        </div>
      ),
    }] : []),
  ]

  return (
    <div>
      <PageHeader
        title="Items"
        subtitle={`${items.length} items in store`}
        action={can('manage_items') && <Button onClick={openCreate}><Plus size={14}/>Add Item</Button>}
      />

      <Card>
        {loading ? <Spinner /> : <Table columns={columns} data={items} />}
      </Card>

      {modal && (
        <Modal title={modal === 'create' ? 'Add New Item' : `Edit — ${modal.name}`} onClose={closeModal} width="560px">
          <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            {error && <div style={{ background:'var(--danger-lt)',color:'var(--danger)',padding:'10px',borderRadius:'var(--radius-sm)',fontSize:'13px' }}>{error}</div>}

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
              <Field label="Item Code" required>
                <input style={inputStyle} name="code" value={form.code} onChange={onChange} placeholder="ITM-001"/>
              </Field>
              <Field label="Unit">
                <input style={inputStyle} name="unit" value={form.unit} onChange={onChange} placeholder="pcs"/>
              </Field>
            </div>

            <Field label="Name" required>
              <input style={inputStyle} name="name" value={form.name} onChange={onChange} placeholder="Item name"/>
            </Field>

            <Field label="Description">
              <textarea style={{ ...inputStyle, minHeight:'70px', resize:'vertical' }} name="description" value={form.description} onChange={onChange} placeholder="Optional description"/>
            </Field>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
              <Field label="Category">
                <select style={inputStyle} name="category_id" value={form.category_id} onChange={onChange}>
                  <option value="">— None —</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Supplier">
                <select style={inputStyle} name="supplier_id" value={form.supplier_id} onChange={onChange}>
                  <option value="">— None —</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </Field>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'14px' }}>
              <Field label="Unit Price">
                <input style={inputStyle} type="number" name="unit_price" value={form.unit_price} onChange={onChange} min="0" step="0.01"/>
              </Field>
              <Field label="Stock Qty">
                <input style={inputStyle} type="number" name="stock_qty" value={form.stock_qty} onChange={onChange} min="0"/>
              </Field>
              <Field label="Reorder Level">
                <input style={inputStyle} type="number" name="reorder_level" value={form.reorder_level} onChange={onChange} min="0"/>
              </Field>
            </div>

            <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'6px' }}>
              <Button variant="secondary" onClick={closeModal}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save Item'}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
