import { useEffect, useState } from 'react'
import { Plus, ChevronDown, ChevronUp, Check, X } from 'lucide-react'
import { Card, Table, StatusBadge, Modal, Field, inputStyle, Button, PageHeader, Spinner } from '../layout/UI'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../api'

export default function RequisitionsPage() {
  const { user, isAdmin, isManager } = useAuth()
  const [reqs,    setReqs]    = useState([])
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(null)   // 'create' | {req}
  const [expanded,setExpanded]= useState(null)
  const [lines,   setLines]   = useState([{ item_id:'', qty_requested:1, remarks:'' }])
  const [notes,   setNotes]   = useState('')
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState(null)

  async function load() {
    setLoading(true)
    const [r, i] = await Promise.all([api.get('/requisitions'), api.get('/items')])
    setReqs(r.data); setItems(i.data); setLoading(false)
  }
  useEffect(() => { load() }, [])

  function addLine()     { setLines(l => [...l, { item_id:'', qty_requested:1, remarks:'' }]) }
  function removeLine(i) { setLines(l => l.filter((_,idx)=>idx!==i)) }
  function updateLine(i, field, val) {
    setLines(l => l.map((ln,idx) => idx===i ? { ...ln, [field]: val } : ln))
  }

  async function handleCreate() {
    setSaving(true); setError(null)
    try {
      const payload = {
        notes,
        items: lines
          .filter(l => l.item_id)
          .map(l => ({ item_id: parseInt(l.item_id), qty_requested: parseInt(l.qty_requested), remarks: l.remarks })),
      }
      if (!payload.items.length) throw new Error('Add at least one item.')
      await api.post('/requisitions', payload)
      setModal(null); setLines([{ item_id:'', qty_requested:1, remarks:'' }]); setNotes('')
      load()
    } catch (e) { setError(e.response?.data?.detail || e.message || 'Failed') }
    finally { setSaving(false) }
  }

  async function updateStatus(id, status) {
    await api.patch(`/requisitions/${id}/status`, { status })
    load()
  }

  const canManage = isAdmin || isManager
  const itemName = id => items.find(i => i.id === parseInt(id))?.name || '—'

  const columns = [
    { key: 'ref_no',     label: 'Ref No.',  width: '160px',
      render: r => <span style={{ fontFamily:'var(--font-mono)', fontSize:'12px', color:'var(--accent)' }}>{r.ref_no}</span> },
    { key: 'status',     label: 'Status',   width: '110px', render: r => <StatusBadge status={r.status}/> },
    { key: 'items',      label: 'Items',    width: '70px',  align:'center',
      render: r => <span style={{ fontWeight:600, color:'var(--ink)' }}>{r.items?.length ?? 0}</span> },
    { key: 'created_at', label: 'Date',
      render: r => new Date(r.created_at).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) },
    { key: 'notes', label: 'Notes', render: r => <span style={{ color:'var(--ink-muted)', fontSize:'12px' }}>{r.notes || '—'}</span> },
    { key: '_expand', label: '', width: '40px', align:'center',
      render: r => (
        <button style={iconBtn} onClick={() => setExpanded(e => e===r.id ? null : r.id)}>
          {expanded===r.id ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
        </button>
      ),
    },
    ...(canManage ? [{
      key: '_actions', label: '', width: '110px', align:'right',
      render: r => r.status==='pending' ? (
        <div style={{ display:'flex', gap:'6px', justifyContent:'flex-end' }}>
          <Button size="sm" onClick={() => updateStatus(r.id,'approved')} style={{ background:'var(--success-lt)', color:'var(--success)', border:'none' }}>
            <Check size={12}/>Approve
          </Button>
          <Button size="sm" onClick={() => updateStatus(r.id,'rejected')} style={{ background:'var(--danger-lt)', color:'var(--danger)', border:'none' }}>
            <X size={12}/>
          </Button>
        </div>
      ) : null,
    }] : []),
  ]

  return (
    <div>
      <PageHeader
        title="Requisitions"
        subtitle={`${reqs.length} total requisitions`}
        action={<Button onClick={() => setModal('create')}><Plus size={14}/>New Requisition</Button>}
      />

      <Card style={{ padding:0, overflow:'hidden' }}>
        {loading ? <Spinner/> : (
          <div>
            {reqs.length === 0
              ? <div style={{ padding:'40px', textAlign:'center', color:'var(--ink-light)' }}>No requisitions yet.</div>
              : reqs.map((req, i) => (
                <div key={req.id} style={{ borderBottom: i < reqs.length-1 ? '1px solid var(--border)' : 'none' }}>
                  {/* Main row */}
                  <div style={{ display:'flex', alignItems:'center', gap:'0', padding:'0' }}>
                    {columns.map(col => (
                      <div key={col.key} style={{
                        padding:'12px 14px', flex: col.width ? `0 0 ${col.width}` : 1,
                        textAlign: col.align || 'left', fontSize:'13px',
                      }}>
                        {col.render ? col.render(req) : req[col.key]}
                      </div>
                    ))}
                  </div>

                  {/* Expanded line items */}
                  {expanded===req.id && req.items?.length > 0 && (
                    <div style={{ borderTop:'1px solid var(--border)', background:'var(--surface-2)', padding:'12px 20px' }}>
                      <table style={{ width:'100%', fontSize:'12px', borderCollapse:'collapse' }}>
                        <thead>
                          <tr>
                            {['Item','Qty Requested','Qty Approved','Unit Price','Remarks'].map(h => (
                              <th key={h} style={{ textAlign:'left', padding:'6px 10px', color:'var(--ink-muted)', fontWeight:600, fontSize:'11px', textTransform:'uppercase', letterSpacing:'0.3px', borderBottom:'1px solid var(--border)' }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {req.items.map(li => (
                            <tr key={li.id}>
                              <td style={tdStyle}>{itemName(li.item_id)}</td>
                              <td style={tdStyle}>{li.qty_requested}</td>
                              <td style={tdStyle}>{li.qty_approved ?? '—'}</td>
                              <td style={tdStyle}>{li.unit_price ? `৳ ${Number(li.unit_price).toLocaleString()}` : '—'}</td>
                              <td style={{ ...tdStyle, color:'var(--ink-muted)' }}>{li.remarks || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))
            }
          </div>
        )}
      </Card>

      {/* Create Modal */}
      {modal === 'create' && (
        <Modal title="New Requisition" onClose={() => setModal(null)} width="600px">
          <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            {error && <div style={errStyle}>{error}</div>}

            <Field label="Notes / Purpose">
              <textarea style={{ ...inputStyle, minHeight:'60px', resize:'vertical' }}
                value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Purpose of this requisition…"/>
            </Field>

            <div>
              <div style={{ fontSize:'12px', fontWeight:600, color:'var(--ink-muted)', textTransform:'uppercase', letterSpacing:'0.4px', marginBottom:'10px' }}>
                Line Items
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
                {lines.map((line, idx) => (
                  <div key={idx} style={{ display:'grid', gridTemplateColumns:'1fr 80px 1fr auto', gap:'8px', alignItems:'center' }}>
                    <select style={inputStyle} value={line.item_id} onChange={e=>updateLine(idx,'item_id',e.target.value)}>
                      <option value="">— Select item —</option>
                      {items.filter(i=>i.is_active).map(i=>(
                        <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>
                      ))}
                    </select>
                    <input style={{ ...inputStyle, textAlign:'center' }} type="number" min="1" value={line.qty_requested}
                      onChange={e=>updateLine(idx,'qty_requested',e.target.value)} placeholder="Qty"/>
                    <input style={inputStyle} value={line.remarks} onChange={e=>updateLine(idx,'remarks',e.target.value)} placeholder="Remarks (optional)"/>
                    <button style={{ ...iconBtn, color:'var(--danger)' }} onClick={()=>removeLine(idx)} disabled={lines.length===1}>
                      <X size={14}/>
                    </button>
                  </div>
                ))}
                <Button variant="secondary" size="sm" onClick={addLine} style={{ alignSelf:'flex-start' }}>
                  <Plus size={12}/> Add Line
                </Button>
              </div>
            </div>

            <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'4px' }}>
              <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={saving}>{saving ? 'Submitting…' : 'Submit Requisition'}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

const iconBtn = { background:'transparent', border:'none', cursor:'pointer', color:'var(--ink-muted)', display:'flex', alignItems:'center', padding:'4px', borderRadius:'4px' }
const tdStyle = { padding:'8px 10px', color:'var(--ink)', borderBottom:'1px solid var(--border)' }
const errStyle = { background:'var(--danger-lt)', color:'var(--danger)', padding:'10px', borderRadius:'var(--radius-sm)', fontSize:'13px' }
